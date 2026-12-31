"""The web service: the page, its API, and the worker calls that Cloud Tasks makes.

EXPENSE_AGENT_ROLE picks the part to run. `local` does everything in one process. On Google Cloud, `web` faces people
and sits behind Identity-Aware Proxy (IAP), and `worker` takes calls from Cloud Tasks only."""

import logging
import os
import time
from contextlib import asynccontextmanager
from datetime import date
from pathlib import Path

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .agent import Agent, choose_model
from .desk import Act, Desk, fresh_expenses
from .policy import Policies, warnings
from .queues import CloudTasksQueue, LocalQueue
from .store import FirestoreStore, MemoryStore
from .systems import Systems

PAGE = Path(os.environ.get("EXPENSE_AGENT_PAGE", Path(__file__).parent.parent / "web" / "dist"))


class Answer(BaseModel):
    act: Act
    reason: str = Field("", max_length=300)


class NewExpense(BaseModel):
    merchant: str = Field(min_length=1, max_length=80)
    amount: float = Field(gt=0, le=100_000)
    people: int = Field(1, ge=1, le=500)
    nights: int | None = Field(None, ge=1, le=60)
    bought: date
    note: str = Field(min_length=1, max_length=500)
    receipt: str = Field("", max_length=4000)


class Publish(BaseModel):
    base: int
    policies: Policies


class Job(BaseModel):
    id: str


def local_agent(delay: float = 0.4, hold_seconds: float = 30) -> Agent:
    queue = LocalQueue()
    agent = Agent(Desk(MemoryStore(), Systems(delay), queue, hold_seconds), choose_model())
    queue.handlers = {"review": agent.review, "send": agent.desk.send}
    return agent


def cloud_agent() -> Agent:
    from google.adk.integrations.firestore.firestore_session_service import FirestoreSessionService
    from google.cloud import firestore

    db = firestore.AsyncClient()
    queue = CloudTasksQueue(os.environ["TASKS_PARENT"], os.environ["WORKER_URL"], os.environ["TASKS_CALLER"])
    return Agent(Desk(FirestoreStore(db), Systems(), queue), choose_model(), FirestoreSessionService(client=db))


def view(expense: dict) -> dict:
    """What the page needs to know about an expense."""
    keep = ("id", "person", "merchant", "amount", "people", "nights", "days_ago", "note", "receipt", "phase", "steps",
            "reading", "facts", "decision", "version", "messages", "act", "by", "remark", "leaves_at", "came_back")
    return {k: expense.get(k) for k in keep}


def create_app(agent: Agent, role: str = "local", editors: frozenset[str] = frozenset()) -> FastAPI:
    desk = agent.desk

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        if role != "worker":
            await desk.open()
        yield

    app = FastAPI(title="Expense agent", lifespan=lifespan)

    if role in ("local", "web"):

        def person(request: Request) -> str:
            """Who is asking. IAP sets the header and strips any that a visitor sends, so it counts only behind IAP."""
            email = request.headers.get("x-goog-authenticated-user-email", "") if role == "web" else "you"
            if not email:
                raise HTTPException(401, "Sign in first.")
            return email.removeprefix("accounts.google.com:").lower()

        def may_edit(who: str) -> bool:
            return role == "local" or who in editors

        def editor(who: str = Depends(person)) -> str:
            if not may_edit(who):
                raise HTTPException(403, "Only a policy editor can change the policies.")
            return who

        @app.middleware("http")
        async def same_site_only(request: Request, call_next):
            # A form on another site can't add this header, so it can't press buttons with someone's sign-in.
            if request.method != "GET" and request.headers.get("x-expense-agent") != "1":
                return JSONResponse({"detail": "Missing header."}, 403)
            return await call_next(request)

        async def known(id: str) -> dict:
            try:
                return await desk.store.get(id)
            except KeyError:
                raise HTTPException(404, "No such expense.") from None

        @app.get("/api/desk")
        async def read(who: str = Depends(person)) -> dict:
            version, _ = await desk.current()
            return {
                "me": who, "may_edit": may_edit(who), "now": time.time(), "hold_seconds": desk.hold_seconds, "model": agent.model.model,
                "running": await desk.store.running(), "version": version, "expenses": [view(e) for e in await desk.store.all()],
            }

        @app.post("/api/start")
        async def start(who: str = Depends(person)) -> None:
            await desk.start()

        @app.post("/api/pause")
        async def pause(who: str = Depends(person)) -> None:
            await desk.pause()

        @app.post("/api/expenses")
        async def submit(body: NewExpense, who: str = Depends(person)) -> dict:
            email = who if "@" in who else "you@example.com"
            lines = [line.strip() for line in body.receipt.splitlines() if line.strip()]
            return {"id": await desk.submit({
                "person": email.split("@")[0].replace(".", " ").title(), "email": email, "merchant": body.merchant.strip(),
                "amount": round(body.amount, 2), "people": body.people, "nights": body.nights,
                "days_ago": max(0, (date.today() - body.bought).days), "note": body.note.strip(), "receipt": lines or None,
            })}

        @app.post("/api/expenses/{id}/answer")
        async def answer(id: str, body: Answer, who: str = Depends(person)) -> None:
            if (await known(id))["email"].lower() == who:
                raise HTTPException(403, "Someone else has to answer your own expense.")
            if not await agent.answer(id, body.act, who, body.reason.strip()):
                raise HTTPException(409, "Someone has already answered this one.")

        @app.post("/api/expenses/{id}/stop")
        async def stop(id: str, who: str = Depends(person)) -> None:
            await known(id)
            if not await desk.stop(id):
                raise HTTPException(409, "It has already gone out.")

        @app.post("/api/expenses/{id}/look-again")
        async def look_again(id: str, who: str = Depends(person)) -> None:
            await known(id)
            if not await desk.look_again(id):
                raise HTTPException(409, "Only a denied expense can come back.")

        @app.post("/api/start-over")
        async def start_over(who: str = Depends(editor)) -> None:
            if any(e["phase"] in ("reviewing", "held", "sending") for e in await desk.store.all()):
                raise HTTPException(409, "Some expenses are still being worked on.")
            await desk.store.reset(fresh_expenses())

        @app.get("/api/policies")
        async def policies(who: str = Depends(person)) -> list[dict]:
            return await desk.store.versions()

        @app.post("/api/policies/try")
        async def try_out(body: Policies, who: str = Depends(person)) -> dict:
            return {**await desk.try_out(body), "warnings": warnings(body)}

        @app.post("/api/policies")
        async def publish(body: Publish, who: str = Depends(editor)) -> None:
            if not await desk.publish(body.base, body.policies, who):
                raise HTTPException(409, "Someone else changed the policies while you were editing.")

    if role == "worker":  # Cloud Run lets in only the Cloud Tasks account

        @app.post("/internal/review")
        async def review(job: Job, x_cloudtasks_taskretrycount: int = Header(0)) -> None:
            await agent.review(job.id, retry=x_cloudtasks_taskretrycount > 0)

        @app.post("/internal/send")
        async def send(job: Job) -> None:
            await desk.send(job.id)

    if role != "worker" and PAGE.exists():
        app.mount("/", StaticFiles(directory=PAGE, html=True))
    return app


def app_from_environment() -> FastAPI:
    logging.basicConfig(level=logging.INFO)
    role = os.environ.get("EXPENSE_AGENT_ROLE", "local")
    editors = frozenset(os.environ.get("EXPENSE_AGENT_EDITORS", "").lower().split())
    return create_app(local_agent() if role == "local" else cloud_agent(), role, editors)


def main() -> None:
    import uvicorn

    port = int(os.environ.get("PORT", 8080))
    host = os.environ.get("HOST", "127.0.0.1")
    print(f"Expense agent: http://localhost:{port}")
    uvicorn.run(app_from_environment(), host=host, port=port, log_level="warning")
