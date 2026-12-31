"""The desk: what waits, what needs a person, and what is about to go out. Every change of state happens here."""

import asyncio
import json
import time
from pathlib import Path
from typing import Literal

from .policy import SAYS, Decision, Policies, changes, decide, money
from .queues import Queue
from .reading import facts
from .store import Store
from .systems import SAMPLE, Systems

HOLD_SECONDS = 30
Act = Literal["approve", "deny", "ask"]
STARTING_POLICIES = json.loads((Path(__file__).parent / "policies.json").read_text(encoding="utf-8"))


def new_expense(fields: dict) -> dict:
    return {**fields, "phase": "waiting", "steps": []}


def fresh_expenses() -> list[dict]:
    return [new_expense(e) for e in SAMPLE["expenses"]]


def messages(expense: dict, decision: Decision | None, reasons: dict[str, str] | None = None) -> dict[str, str]:
    """The words the employee gets for each act: a person's own reason, else the policy's, else a plain one."""
    name, what = expense["person"].split()[0], f"{money(expense['amount'])} at {expense['merchant']}"
    tell = {**({decision.outcome: decision.tell} if decision else {}), **(reasons or {})}
    return {
        "approve": f"Hi {name}, your {what} is approved. You'll get it with your next pay.",
        "deny": f"Hi {name}, we can't pay back your {what}. {tell.get('deny') or 'It falls outside our expense policies.'} "
        "If you think we got that wrong, reply here and a person will look again.",
        "ask": f"Hi {name}, a question about your {what}. {tell.get('ask') or 'Could you tell us what it was for, and who agreed to it?'}",
    }


class Desk:
    def __init__(self, store: Store, systems: Systems, queue: Queue, hold_seconds: float = HOLD_SECONDS):
        self.store, self.systems, self.queue, self.hold_seconds = store, systems, queue, hold_seconds

    # --- the policies ---

    async def open(self) -> None:
        """Put the starting policies and the sample in place, the first time."""
        if not await self.store.versions():
            await self.publish(0, Policies(**STARTING_POLICIES), "the sample")
            await self.store.reset(fresh_expenses())

    async def current(self) -> tuple[int, Policies]:
        latest = (await self.store.versions())[0]
        return latest["version"], Policies(**latest["policies"])

    async def publish(self, base: int, policies: Policies, person: str) -> bool:
        """Put new policies in use. False when someone else has changed them since `base`."""
        versions = await self.store.versions()
        if (versions[0]["version"] if versions else 0) != base:
            return False
        policies = policies.in_use()
        what = changes(Policies(**versions[0]["policies"]), policies) if versions else "The starting policies."
        return await self.store.publish(
            {"version": base + 1, "policies": policies.model_dump(), "by": person, "at": time.time(), "what": what or "No change."}
        )

    async def try_out(self, policies: Policies) -> dict:
        """What new policies would decide about the expenses that the agent has read already."""
        _, now = await self.current()
        moved, unread, read = [], [], 0
        for e in await self.store.all():
            if not e.get("facts"):
                continue
            read += 1
            # What was read for other words doesn't answer a statement that has been reworded since.
            said = {SAYS + id: s["text"] for id, s in e["reading"]["says"].items()}
            asks = {SAYS + s.id: s.text for s in policies.statements}
            known = {f: v for f, v in e["facts"].items() if f not in said or asks.get(f, said[f]) == said[f]}
            before, after = decide(now, e["facts"]), decide(policies, known)
            if any(f not in known for f in after.unsure):
                unread.append(e["id"])  # a new statement, so only another reading can tell
            elif after.outcome != before.outcome:
                moved.append({"id": e["id"], "person": e["person"], "merchant": e["merchant"], "amount": e["amount"],
                              "before": before.outcome, "after": after.outcome, "why": after.why})
        return {"read": read, "moved": moved, "unread": unread}

    # --- the agent's side ---

    async def start(self) -> None:
        await self.store.set_running(True)
        for e in await self.store.all():
            if e["phase"] == "waiting":
                await self.queue.add("review", e["id"])

    async def pause(self) -> None:
        await self.store.set_running(False)

    async def submit(self, fields: dict) -> str:
        for _ in range(20):
            taken = [int(e["id"][2:]) for e in await self.store.all()]
            expense = new_expense({"id": f"E-{max(taken, default=2040) + 1}", **fields})
            if await self.store.add(expense):
                if await self.store.running():
                    await self.queue.add("review", expense["id"])
                return expense["id"]
        raise RuntimeError("No free number for this expense.")

    async def claim(self, id: str, retry: bool = False) -> dict | None:
        """Take an expense to review. None when the agent is paused or something else has it. `retry` takes back
        a review that stopped halfway."""
        if not await self.store.running():
            return None
        ready = ("waiting", "reviewing") if retry else ("waiting",)
        return await self.store.update(id, lambda d: {"phase": "reviewing", "steps": []} if d["phase"] in ready else None)

    async def step(self, id: str, label: str, detail: str) -> None:
        await self.store.update(id, lambda d: {"steps": [*d["steps"], {"label": label, "detail": detail}]})

    async def assess(self, id: str, reading: dict) -> Decision:
        """Add what the company knows, then let the policies decide."""
        expense = await self.store.get(id)
        await self.step(id, "Read the receipt and the note", reading["category"] or "couldn't tell what it was")
        earlier = await self.systems.earlier_expenses(expense["email"])
        await self.step(id, "Look at earlier expenses", f"{len(earlier)} on file" if earlier else "none on file")
        known = facts(expense, reading, earlier)
        version, policies = await self.current()
        decision = decide(policies, known)
        await self.step(id, "Apply the policies", ", ".join(decision.rules) or "none covers it")
        await self.store.update(id, lambda d: {
            "reading": reading, "facts": known, "decision": decision.model_dump(), "version": version,
            "messages": messages(expense, decision),
        })
        return decision

    async def settle(self, id: str, act: Act) -> None:
        await self._hold(id, act, "reviewing", "agent")

    async def bring_to_person(self, id: str, came_back: str | None = None) -> None:
        def change(d: dict) -> dict | None:
            if d["phase"] not in ("reviewing", "sending"):
                return None
            return {"phase": "needs_you", "came_back": came_back, "messages": d.get("messages") or messages(d, None)}

        await self.store.update(id, change)

    async def bring_to_person_if_stuck(self, id: str) -> None:
        if (await self.store.get(id))["phase"] == "reviewing":
            await self.bring_to_person(id, "The agent couldn't finish this one, so it's yours.")

    # --- the person's side ---

    async def answer(self, id: str, act: Act, person: str, reason: str = "") -> bool:
        """False when the expense no longer waits for a person."""
        return await self._hold(id, act, "needs_you", person, reason)

    async def stop(self, id: str) -> bool:
        words = {"approve": "this payment", "deny": "this no", "ask": "this question"}
        return await self.store.update(id, lambda d: {
            "phase": "needs_you", "came_back": f"You stopped {words[d['act']]}. Nothing went out.",
        } if d["phase"] == "held" else None) is not None

    async def look_again(self, id: str) -> bool:
        """Bring back a no, for example when the employee writes that it was wrong."""
        return await self.store.update(id, lambda d: {
            "phase": "needs_you", "came_back": "It was denied, and you brought it back to look again.",
        } if d["phase"] == "done" and d["act"] == "deny" else None) is not None

    # --- both ---

    async def _hold(self, id: str, act: Act, from_phase: str, by: str, reason: str = "") -> bool:
        leaves_at = time.time() + self.hold_seconds

        def change(d: dict) -> dict | None:
            if d["phase"] != from_phase:
                return None
            fields = {"phase": "held", "act": act, "by": by, "remark": "", "leaves_at": leaves_at, "came_back": None}
            if reason:
                fields |= {"remark": f"Your reason: {reason}", "messages": {**d["messages"], act: messages(d, None, {act: reason})[act]}}
            return fields

        if await self.store.update(id, change) is None:
            return False
        await self.queue.add("send", id, at=leaves_at)
        return True

    async def send(self, id: str) -> None:
        """Let go of what has waited long enough. Safe to run twice: Cloud Tasks may call more than once."""
        expense = await self.store.get(id)
        if expense["phase"] == "held" and 0 < (early := expense["leaves_at"] - time.time()) <= 2:
            await asyncio.sleep(early)  # clocks differ a little
        resumed = False

        def claim(d: dict) -> dict | None:
            nonlocal resumed
            resumed = d["phase"] == "sending"  # an earlier try stopped halfway
            due = d["phase"] == "held" and d["leaves_at"] <= time.time()
            return {"phase": "sending"} if resumed or due else None

        expense = await self.store.update(id, claim)
        if expense is None:
            return  # stopped, sent already, or held again with a later time and a task of its own

        remark = ""
        if expense["act"] == "approve":
            sent, remark = await self._pay(expense, look_first=resumed)
            if not sent:
                await self.bring_to_person(id, remark)
                return
        await self.systems.tell(expense["email"], expense["messages"][expense["act"]])
        await self.store.update(id, lambda d: {"phase": "done", "remark": " ".join(filter(None, [d["remark"], remark]))})

    async def _pay(self, expense: dict, look_first: bool) -> tuple[bool, str]:
        """When payroll goes quiet, look before trying again, so that nobody is paid twice."""
        id, went_in = expense["id"], "Payroll didn't answer, so the agent checked: it had gone in."
        if look_first and await self.systems.is_in_pay(id):
            return True, went_in
        for first in (True, False):
            if await self.systems.add_to_pay(id, expense["email"], expense["amount"]):
                return True, "" if first else "Payroll gave no answer at first. The agent checked that nothing had gone in, then sent it once."
            if await self.systems.is_in_pay(id):
                return True, went_in
        return False, "Payroll isn't answering. The agent checked, and nothing has gone in."
