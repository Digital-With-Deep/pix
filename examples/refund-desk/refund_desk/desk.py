"""The desk: what waits, what needs a person, and what is about to leave. Every change of state happens here."""

import asyncio
import time

from . import sample
from .queues import Queue
from .rules import Act, Finding, Problem, find, may_settle_alone
from .store import Store
from .systems import Systems

HOLD_SECONDS = 30


def fresh_requests() -> list[dict]:
    return [{**r, "place": i, "phase": "waiting", "steps": []} for i, r in enumerate(sample.REQUESTS)]


class Desk:
    def __init__(self, store: Store, systems: Systems, queue: Queue, hold_seconds: float = HOLD_SECONDS):
        self.store, self.systems, self.queue, self.hold_seconds = store, systems, queue, hold_seconds

    # --- the agent's side ---

    async def start(self) -> None:
        await self.store.save_settings(running=True)
        for item in await self.store.all():
            if item["phase"] == "waiting":
                await self.queue.add("check", item["order"])

    async def pause(self) -> None:
        await self.store.save_settings(running=False)

    async def claim(self, order: str, retry: bool = False) -> dict | None:
        """Take a request to check. None when the desk is paused or something else has it. `retry` takes back
        a check that stopped halfway."""
        if not (await self.store.settings())["running"]:
            return None
        ready = ("waiting", "checking") if retry else ("waiting",)
        return await self.store.update(order, lambda d: {"phase": "checking", "steps": []} if d["phase"] in ready else None)

    async def note_step(self, order: str, label: str, detail: str) -> None:
        await self.store.add_step(order, {"label": label, "detail": detail})

    async def assess(self, order: str, problem: Problem) -> tuple[Finding, bool]:
        """Read the records again and apply the rules. Returns the finding and whether the agent may act on it alone."""
        item = await self.store.get(order)
        finding = find(
            problem, item["customer"], await self.systems.order(order),
            await self.systems.courier(order), await self.systems.earlier_refunds(order),
        )
        limit = (await self.store.settings())["limit"]
        await self.store.update(order, lambda d: {"problem": problem, "finding": finding.as_dict(), "limit": limit})
        return finding, may_settle_alone(finding, limit)

    async def settle(self, order: str, act: Act) -> None:
        await self._hold(order, act, "checking", "agent")

    async def bring_to_person(self, order: str, came_back: str | None = None) -> None:
        await self.store.update(
            order, lambda d: {"phase": "needs_you", "came_back": came_back} if d["phase"] in ("checking", "sending") else None
        )

    # --- the person's side ---

    async def decide(self, order: str, act: Act, person: str, reason: str = "") -> bool:
        """False when the request no longer waits for a person, or when this act isn't one of its choices."""
        return await self._hold(order, act, "needs_you", person, reason)

    async def stop(self, order: str) -> bool:
        def change(d: dict) -> dict | None:
            if d["phase"] != "held":
                return None
            what = "refund" if d["act"] == "refund" else "message"
            return {"phase": "needs_you", "came_back": f"You stopped this {what}. Nothing was sent."}

        return await self.store.update(order, change) is not None

    # --- both ---

    async def _hold(self, order: str, act: Act, from_phase: str, by: str, reason: str = "") -> bool:
        leaves_at = time.time() + self.hold_seconds

        def change(d: dict) -> dict | None:
            if d["phase"] != from_phase or act not in d["finding"]["messages"]:
                return None
            note = d["finding"]["why"] if by == "agent" else ""
            if act == "ask":
                note = d["finding"]["ask_done"]
            elif reason:
                note = f"Your reason: {reason}"
            return {"phase": "held", "act": act, "by": by, "note": note, "leaves_at": leaves_at, "came_back": None}

        if await self.store.update(order, change) is None:
            return False
        await self.queue.add("send", order, at=leaves_at)
        return True

    async def send(self, order: str) -> None:
        """Let go of what has waited long enough. Safe to run twice: Cloud Tasks may call more than once."""
        item = await self.store.get(order)
        if item["phase"] == "held" and 0 < (early := item["leaves_at"] - time.time()) <= 2:
            await asyncio.sleep(early)  # clocks differ a little
        resumed = False

        def claim(d: dict) -> dict | None:
            nonlocal resumed
            resumed = d["phase"] == "sending"  # an earlier try stopped halfway
            due = d["phase"] == "held" and d["leaves_at"] <= time.time()
            return {"phase": "sending"} if resumed or due else None

        item = await self.store.update(order, claim)
        if item is None:
            return  # stopped, sent already, or held again with a later time and a task of its own

        note = ""
        if item["act"] == "refund":
            sent, note = await self._refund(order, item["finding"]["amount"], look_first=resumed)
            if not sent:
                await self.bring_to_person(order, note)
                return
        # Replies would go to your mail system here. The sample sends none.
        await self.store.update(order, lambda d: {"phase": "done", "note": " ".join(filter(None, [d["note"], note]))})

    async def _refund(self, order: str, amount: float, look_first: bool) -> tuple[bool, str]:
        """When the payment provider goes quiet, look before trying again, so that nobody is paid twice."""
        went_out = "The payment provider didn't answer, so the desk checked: it had gone out."
        if look_first and await self.systems.refund_exists(order):
            return True, went_out
        for first in (True, False):
            if await self.systems.send_refund(order, amount):
                return True, "" if first else "The first try got no answer. The desk checked that nothing had gone out, then sent it once."
            if await self.systems.refund_exists(order):
                return True, went_out
        return False, "The payment provider isn't answering. The desk checked, and nothing has gone out."
