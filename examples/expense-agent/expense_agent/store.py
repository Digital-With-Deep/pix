"""Where the expenses and the policies live: in memory on your computer, in Firestore on Google Cloud."""

import asyncio
import copy
import random
from typing import Any, Callable, Protocol

Change = Callable[[dict], dict | None]
TRIES = 12


class Store(Protocol):
    async def all(self) -> list[dict]: ...
    async def get(self, id: str) -> dict: ...
    async def add(self, expense: dict) -> bool:
        """False when that id is taken."""
        ...
    async def update(self, id: str, change: Change) -> dict | None:
        """Read, change and write in one step. `change` returns the new fields, or None to leave the expense as it is."""
        ...
    async def running(self) -> bool: ...
    async def set_running(self, running: bool) -> None: ...
    async def versions(self) -> list[dict]:
        """Every set of policies there has been, the one in use first. A version never changes."""
        ...
    async def publish(self, version: dict) -> bool:
        """Put the next version in use. False when someone else has published that number already."""
        ...
    async def reset(self, expenses: list[dict]) -> None:
        """Start the expenses over. The policies stay."""
        ...


class MemoryStore:
    def __init__(self) -> None:
        self._docs: dict[str, dict] = {}
        self._versions: list[dict] = []
        self._running = False
        self._lock = asyncio.Lock()

    async def all(self) -> list[dict]:
        return copy.deepcopy(sorted(self._docs.values(), key=lambda d: d["id"]))

    async def get(self, id: str) -> dict:
        return copy.deepcopy(self._docs[id])

    async def add(self, expense: dict) -> bool:
        if expense["id"] in self._docs:
            return False
        self._docs[expense["id"]] = copy.deepcopy(expense)
        return True

    async def update(self, id: str, change: Change) -> dict | None:
        async with self._lock:
            fields = change(copy.deepcopy(self._docs[id]))
            if fields is None:
                return None
            self._docs[id].update(copy.deepcopy(fields))
            return copy.deepcopy(self._docs[id])

    async def running(self) -> bool:
        return self._running

    async def set_running(self, running: bool) -> None:
        self._running = running

    async def versions(self) -> list[dict]:
        return copy.deepcopy(self._versions[::-1])

    async def publish(self, version: dict) -> bool:
        if version["version"] != len(self._versions) + 1:
            return False
        self._versions.append(copy.deepcopy(version))
        return True

    async def reset(self, expenses: list[dict]) -> None:
        self._docs = {e["id"]: copy.deepcopy(e) for e in expenses}
        self._running = False


class FirestoreStore:
    def __init__(self, client: Any = None) -> None:
        from google.cloud import firestore

        self._firestore = firestore
        self._db = client or firestore.AsyncClient()
        self._expenses = self._db.collection("expenses")
        self._policies = self._db.collection("expense_policies")
        self._settings = self._db.collection("expense_agent").document("settings")

    async def all(self) -> list[dict]:
        return [d.to_dict() async for d in self._expenses.order_by("id").stream()]

    async def get(self, id: str) -> dict:
        doc = await self._expenses.document(id).get()
        if not doc.exists:
            raise KeyError(id)
        return doc.to_dict()

    async def add(self, expense: dict) -> bool:
        return await self._create(self._expenses.document(expense["id"]), expense)

    async def update(self, id: str, change: Change) -> dict | None:
        from google.api_core.exceptions import FailedPrecondition

        # Write only if nobody else has since the read, and read again when they have. There is no lock to wait for,
        # so the second of two people who answer at once learns right away that it's too late.
        ref = self._expenses.document(id)
        for attempt in range(TRIES):
            doc = await ref.get()
            if not doc.exists:
                raise KeyError(id)
            current = doc.to_dict()
            fields = change(copy.deepcopy(current))
            if fields is None:
                return None
            try:
                await ref.update(fields, option=self._db.write_option(last_update_time=doc.update_time))
                return {**current, **fields}
            except FailedPrecondition:
                await asyncio.sleep(random.uniform(0, 0.02 * 2 ** min(attempt, 5)))
        raise RuntimeError(f"Too many changes at once to {id}")

    async def running(self) -> bool:
        return ((await self._settings.get()).to_dict() or {}).get("running", False)

    async def set_running(self, running: bool) -> None:
        await self._settings.set({"running": running}, merge=True)

    async def versions(self) -> list[dict]:
        newest_first = self._policies.order_by("version", direction=self._firestore.Query.DESCENDING)
        return [d.to_dict() async for d in newest_first.stream()]

    async def publish(self, version: dict) -> bool:
        # The number is the document's name, so only one of two people publishing at once gets it.
        return await self._create(self._policies.document(f"v{version['version']:05}"), version)

    async def _create(self, ref: Any, data: dict) -> bool:
        from google.api_core.exceptions import AlreadyExists

        try:
            await ref.create(data)
            return True
        except AlreadyExists:
            return False

    async def reset(self, expenses: list[dict]) -> None:
        batch = self._db.batch()
        async for doc in self._expenses.stream():
            batch.delete(doc.reference)
        for e in expenses:
            batch.set(self._expenses.document(e["id"]), e)
        batch.set(self._settings, {"running": False}, merge=True)
        await batch.commit()
