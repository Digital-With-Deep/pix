"""The web service: the page, its API, and the worker calls that Cloud Tasks makes.

REFUND_DESK_ROLE picks the part to run. `local` does everything in one process. On Google Cloud, `web` faces people
and sits behind Identity-Aware Proxy (IAP), and `worker` takes calls from Cloud Tasks only."""

import logging
import os
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .agent import Agent, choose_model
from .desk import Desk, fresh_requests
from .queues import CloudTasksQueue, LocalQueue
from .rules import Act
from .store import FirestoreStore, MemoryStore
from .systems import Systems

PAGE = Path(os.environ.get("REFUND_DESK_PAGE", Path(__file__).parent.parent / "web" / "dist"))


class Decision(BaseModel):
    act: Act
    reason: str = Field("", max_length=500)


class Limit(BaseModel):
    limit: float = Field(ge=0, le=10_000)


class Job(BaseModel):
    order: str


def local_agent(delay: float = 0.4, hold_seconds: float = 30) -> Agent:
    queue = LocalQueue()
    agent = Agent(Desk(MemoryStore(), Systems(delay), queue, hold_seconds), choose_model())
    queue.handlers = {"check": agent.check, "send": agent.desk.send}
    return agent


def cloud_agent() -> Agent:
    from google.adk.integrations.firestore.firestore_session_service import FirestoreSessionService
    from google.cloud import firestore

    db = firestore.AsyncClient()
    queue = CloudTasksQueue(os.environ["TASKS_PARENT"], os.environ["WORKER_URL"], os.environ["TASKS_CALLER"])
    return Agent(Desk(FirestoreStore(db), Systems(), queue), choose_model(), FirestoreSessionService(client=db))


def view(item: dict) -> dict:
    """What the page needs to know about a request."""
    finding = item.get("finding") or {}
    keep = ("order", "customer", "says", "phase", "steps", "act", "by", "note", "leaves_at", "came_back", "limit", "problem")
    return {**{k: item.get(k) for k in keep}, **{k: finding.get(k) for k in ("kind", "amount", "why", "title", "ask_label", "messages", "evidence")}}


def create_app(agent: Agent, role: str = "local") -> FastAPI:
    desk = agent.desk

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        if role != "worker" and not await desk.store.all():
            await desk.store.reset(fresh_requests())
        yield

    app = FastAPI(title="Refund desk", lifespan=lifespan)

    if role in ("local", "web"):

        def person(request: Request) -> str:
            """Who is asking. IAP sets the header and strips any that a visitor sends, so it counts only behind IAP."""
            email = request.headers.get("x-goog-authenticated-user-email", "") if role == "web" else "you"
            if not email:
                raise HTTPException(401, "Sign in first.")
            return email.removeprefix("accounts.google.com:")

        @app.middleware("http")
        async def same_site_only(request: Request, call_next):
            # A form on another site can't add this header, so it can't press buttons with someone's sign-in.
            if request.method != "GET" and request.headers.get("x-refund-desk") != "1":
                from fastapi.responses import JSONResponse

                return JSONResponse({"detail": "Missing header."}, 403)
            return await call_next(request)

        @app.get("/api/desk")
        async def read(request: Request) -> dict:
            return {
                "me": person(request), "now": time.time(), "hold_seconds": desk.hold_seconds, "model": agent.model.model,
                **await desk.store.settings(), "items": [view(i) for i in await desk.store.all()],
            }

        @app.post("/api/start")
        async def start(request: Request) -> None:
            person(request)
            await desk.start()

        @app.post("/api/pause")
        async def pause(request: Request) -> None:
            person(request)
            await desk.pause()

        @app.post("/api/limit")
        async def limit(body: Limit, request: Request) -> None:
            person(request)
            await desk.store.save_settings(limit=body.limit)

        @app.post("/api/requests/{order}/decide")
        async def decide(order: str, body: Decision, request: Request) -> None:
            await known(order)
            if not await agent.decide(order, body.act, person(request), body.reason):
                raise HTTPException(409, "Someone has already answered this one.")

        @app.post("/api/requests/{order}/stop")
        async def stop(order: str, request: Request) -> None:
            person(request)
            await known(order)
            if not await desk.stop(order):
                raise HTTPException(409, "It has already left.")

        @app.post("/api/start-over")
        async def start_over(request: Request) -> None:
            person(request)
            if any(i["phase"] in ("checking", "held", "sending") for i in await desk.store.all()):
                raise HTTPException(409, "Some requests are still being worked on.")
            await desk.store.reset(fresh_requests())

        async def known(order: str) -> None:
            try:
                await desk.store.get(order)
            except KeyError:
                raise HTTPException(404, "No such request.") from None

    if role == "worker":  # Cloud Run lets in only the Cloud Tasks account

        @app.post("/internal/check")
        async def check(job: Job, x_cloudtasks_taskretrycount: int = Header(0)) -> None:
            await agent.check(job.order, retry=x_cloudtasks_taskretrycount > 0)

        @app.post("/internal/send")
        async def send(job: Job) -> None:
            await desk.send(job.order)

    if role != "worker" and PAGE.exists():
        app.mount("/", StaticFiles(directory=PAGE, html=True))
    return app


def app_from_environment() -> FastAPI:
    logging.basicConfig(level=logging.INFO)
    role = os.environ.get("REFUND_DESK_ROLE", "local")
    return create_app(local_agent() if role == "local" else cloud_agent(), role)


def main() -> None:
    import uvicorn

    port = int(os.environ.get("PORT", 8080))
    host = os.environ.get("HOST", "127.0.0.1")
    print(f"Refund desk: http://localhost:{port}")
    uvicorn.run(app_from_environment(), host=host, port=port, log_level="warning")
