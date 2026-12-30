"""Every desk test runs on the in-memory store, and on Firestore too when its emulator is up:

    gcloud emulators firestore start --host-port=127.0.0.1:8080
    FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 uv run pytest
"""

import os

import pytest

from expense_agent.agent import Agent
from expense_agent.desk import Desk, fresh_expenses
from expense_agent.queues import LocalQueue
from expense_agent.standin import StandIn
from expense_agent.store import FirestoreStore, MemoryStore
from expense_agent.systems import Systems

needs_emulator = pytest.mark.skipif(not os.environ.get("FIRESTORE_EMULATOR_HOST"), reason="the Firestore emulator isn't running")


@pytest.fixture(params=["memory", pytest.param("firestore", marks=needs_emulator)])
async def make_agent(request):
    async def make(model=None, systems=None, hold_seconds=0.05) -> Agent:
        sessions, store = None, MemoryStore()
        if request.param == "firestore":
            from google.adk.integrations.firestore.firestore_session_service import FirestoreSessionService
            from google.cloud import firestore

            db = firestore.AsyncClient(project="demo-expense-agent")
            async for doc in db.collection("expense_policies").stream():
                await doc.reference.delete()
            sessions, store = FirestoreSessionService(client=db), FirestoreStore(db)
        queue = LocalQueue()
        agent = Agent(Desk(store, systems or Systems(delay=0), queue, hold_seconds), model or StandIn(), sessions)
        queue.handlers = {"review": agent.review, "send": agent.desk.send}
        await agent.desk.open()
        await store.reset(fresh_expenses())
        return agent

    return make
