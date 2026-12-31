"""Where the desk keeps its requests: in memory on your computer, in Firestore on Google Cloud."""

import asyncio
import copy
import random
from typing import Any, Callable, Protocol

Change = Callable[[dict], dict | None]
SETTINGS = {"running": False, "limit": 100}
TRIES = 12


class Store(Protocol):
    async def all(self) -> list[dict]: ...
    async def get(self, order: str) -> dict: ...
    async def update(self, order: str, change: Change) -> dict | None:
        """Read, change and write in one step. `change` returns the new fields, or None to leave the request as it is."""
        ...
    async def add_step(self, order: str, step: dict) -> None:
        """Add one step without reading first, so that tools running side by side don't wait for each other."""
        ...
    async def settings(self) -> dict: ...
    async def save_settings(self, **fields: Any) -> None: ...
    async def reset(self, requests: list[dict]) -> None: ...


class MemoryStore:
    def __init__(self) -> None:
        self._docs: dict[str, dict] = {}
        self._settings = dict(SETTINGS)
        self._lock = asyncio.Lock()

    async def all(self) -> list[dict]:
        return copy.deepcopy(sorted(self._docs.values(), key=lambda d: d["place"]))

    async def get(self, order: str) -> dict:
        return copy.deepcopy(self._docs[order])

    async def update(self, order: str, change: Change) -> dict | None:
        async with self._lock:
            fields = change(copy.deepcopy(self._docs[order]))
            if fields is None:
                return None
            self._docs[order].update(copy.deepcopy(fields))
            return copy.deepcopy(self._docs[order])

    async def add_step(self, order: str, step: dict) -> None:
        self._docs[order]["steps"].append(dict(step))

    async def settings(self) -> dict:
        return dict(self._settings)

    async def save_settings(self, **fields: Any) -> None:
        self._settings.update(fields)

    async def reset(self, requests: list[dict]) -> None:
        self._docs = {r["order"]: copy.deepcopy(r) for r in requests}
        self._settings = {**self._settings, "running": False}


class FirestoreStore:
    def __init__(self, client: Any = None) -> None:
        from google.cloud import firestore

        self._firestore = firestore
        self._db = client or firestore.AsyncClient()
        self._requests = self._db.collection("refund_requests")
        self._settings_ref = self._db.collection("refund_desk").document("settings")

    async def all(self) -> list[dict]:
        return [d.to_dict() async for d in self._requests.order_by("place").stream()]

    async def get(self, order: str) -> dict:
        doc = await self._requests.document(order).get()
        if not doc.exists:
            raise KeyError(order)
        return doc.to_dict()

    async def update(self, order: str, change: Change) -> dict | None:
        from google.api_core.exceptions import FailedPrecondition

        # Write only if nobody else has since the read, and read again when they have. There is no lock to wait for,
        # so the second of two people who answer at once learns right away that it's too late.
        ref = self._requests.document(order)
        for attempt in range(TRIES):
            doc = await ref.get()
            if not doc.exists:
                raise KeyError(order)
            current = doc.to_dict()
            fields = change(copy.deepcopy(current))
            if fields is None:
                return None
            try:
                await ref.update(fields, option=self._db.write_option(last_update_time=doc.update_time))
                return {**current, **fields}
            except FailedPrecondition:
                await asyncio.sleep(random.uniform(0, 0.02 * 2 ** min(attempt, 5)))
        raise RuntimeError(f"Too many changes at once to {order}")

    async def add_step(self, order: str, step: dict) -> None:
        await self._requests.document(order).update({"steps": self._firestore.ArrayUnion([step])})

    async def settings(self) -> dict:
        doc = await self._settings_ref.get()
        return {**SETTINGS, **(doc.to_dict() or {})}

    async def save_settings(self, **fields: Any) -> None:
        await self._settings_ref.set(fields, merge=True)

    async def reset(self, requests: list[dict]) -> None:
        batch = self._db.batch()
        async for doc in self._requests.stream():
            batch.delete(doc.reference)
        for r in requests:
            batch.set(self._requests.document(r["order"]), r)
        batch.set(self._settings_ref, {"running": False}, merge=True)
        await batch.commit()
