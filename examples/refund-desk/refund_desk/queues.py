"""Work that happens later: checking a request, and sending what has waited long enough.

On your computer it runs inside the app. On Google Cloud it goes through Cloud Tasks, so a refund still leaves
on time when the web service has gone to sleep."""

import asyncio
import json
import logging
import time
from typing import Awaitable, Callable, Literal, Protocol

Kind = Literal["check", "send"]
log = logging.getLogger("refund_desk")


class Queue(Protocol):
    async def add(self, kind: Kind, order: str, at: float | None = None) -> None: ...


class LocalQueue:
    """One check at a time, and a timer for each send."""

    def __init__(self) -> None:
        self.handlers: dict[str, Callable[[str], Awaitable[None]]] = {}
        self._one_check = asyncio.Lock()
        self._tasks: set[asyncio.Task] = set()

    async def add(self, kind: Kind, order: str, at: float | None = None) -> None:
        async def later() -> None:
            await asyncio.sleep(max(0, (at or 0) - time.time()))
            try:
                if kind == "check":
                    async with self._one_check:
                        await self.handlers[kind](order)
                else:
                    await self.handlers[kind](order)
            except Exception:
                log.exception("%s failed for order %s", kind, order)

        task = asyncio.create_task(later())
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)

    async def idle(self) -> None:
        """Wait until nothing is left to do. For tests."""
        while self._tasks:
            await asyncio.gather(*self._tasks)


class CloudTasksQueue:
    """The two queues are made by deploy.sh. Cloud Tasks signs each call as `caller`, and only that account may call the worker."""

    def __init__(self, parent: str, worker_url: str, caller: str, client=None) -> None:
        from google.cloud import tasks_v2

        self._tasks = tasks_v2
        self._client = client or tasks_v2.CloudTasksAsyncClient()
        self._parent, self._worker, self._caller = parent, worker_url.rstrip("/"), caller

    async def add(self, kind: Kind, order: str, at: float | None = None) -> None:
        from google.protobuf import timestamp_pb2

        task = self._tasks.Task(
            http_request=self._tasks.HttpRequest(
                http_method=self._tasks.HttpMethod.POST,
                url=f"{self._worker}/internal/{kind}",
                headers={"Content-Type": "application/json"},
                body=json.dumps({"order": order}).encode(),
                oidc_token=self._tasks.OidcToken(service_account_email=self._caller, audience=self._worker),
            )
        )
        if at:
            # Whole seconds, rounded up, so that a refund never leaves before its time.
            task.schedule_time = timestamp_pb2.Timestamp(seconds=int(at) + 1)
        await self._client.create_task(parent=f"{self._parent}/queues/refund-desk-{kind}", task=task)
