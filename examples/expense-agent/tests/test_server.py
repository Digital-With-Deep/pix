import json
from datetime import date, timedelta

import httpx
import pytest

from expense_agent.desk import STARTING_POLICIES
from expense_agent.queues import CloudTasksQueue
from expense_agent.server import create_app

OURS = {"x-expense-agent": "1"}
EDITOR = "ana@example.com"


def signed_in(email: str) -> dict:
    return OURS | {"x-goog-authenticated-user-email": f"accounts.google.com:{email}"}


@pytest.fixture
async def agent(make_agent):
    return await make_agent()


def client(agent, role: str, headers: dict | None = None) -> httpx.AsyncClient:
    app = create_app(agent, role, frozenset([EDITOR]))
    return httpx.AsyncClient(transport=httpx.ASGITransport(app), base_url="http://test", headers=headers)


async def test_the_page_can_start_read_and_answer(agent):
    async with client(agent, "local", OURS) as http:
        assert (await http.post("/api/start")).status_code == 200
        await agent.desk.queue.idle()
        desk = (await http.get("/api/desk")).json()
        assert sum(e["phase"] == "needs_you" for e in desk["expenses"]) == 6
        assert "email" not in desk["expenses"][0]
        assert (await http.post("/api/expenses/E-2043/answer", json={"act": "ask"})).status_code == 200
        assert (await http.post("/api/expenses/E-2043/answer", json={"act": "ask"})).status_code == 409
        assert (await http.post("/api/expenses/E-9999/stop")).status_code == 404
        assert (await http.post("/api/expenses/E-2046/answer", json={"act": "pay double"})).status_code == 422


async def test_a_new_expense_is_reviewed_like_the_others(agent):
    async with client(agent, "local", OURS) as http:
        await http.post("/api/start")
        await agent.desk.queue.idle()
        sent = await http.post("/api/expenses", json={
            "merchant": "Steak Place", "amount": 200, "people": 2, "bought": str(date.today() - timedelta(days=1)),
            "note": "Dinner with a client", "receipt": "2 steaks 140.00\nWine 60.00\nTotal 200.00",
        })
        assert sent.json() == {"id": "E-2057"}
        await agent.desk.queue.idle()
        e = await agent.desk.store.get("E-2057")
        assert e["phase"] == "needs_you" and e["facts"]["per_person"] == 100 and e["days_ago"] == 1
        assert (await http.post("/api/expenses", json={"merchant": "X", "amount": -5, "bought": "2026-12-01", "note": "x"})).status_code == 422


async def test_the_policies_can_be_tried_and_published(agent):
    async with client(agent, "local", OURS) as http:
        await http.post("/api/start")
        await agent.desk.queue.idle()
        policies = json.loads(json.dumps(STARTING_POLICIES))
        policies["rules"][9]["when"][1]["value"] = 70
        assert [m["id"] for m in (await http.post("/api/policies/try", json=policies)).json()["moved"]] == ["E-2042"]
        assert (await http.post("/api/policies", json={"base": 1, "policies": policies})).status_code == 200
        assert (await http.post("/api/policies", json={"base": 1, "policies": policies})).status_code == 409
        assert [v["version"] for v in (await http.get("/api/policies")).json()] == [2, 1]
        policies["rules"][9]["when"] = []
        assert (await http.post("/api/policies", json={"base": 2, "policies": policies})).status_code == 422


async def test_another_site_cant_press_buttons(agent):
    async with client(agent, "local") as http:
        assert (await http.post("/api/start")).status_code == 403


async def test_on_google_cloud_nobody_gets_in_without_a_sign_in(agent):
    async with client(agent, "web", OURS) as http:
        assert (await http.get("/api/desk")).status_code == 401
        assert (await http.get("/api/policies")).status_code == 401
        assert (await http.post("/api/expenses/E-2043/answer", json={"act": "approve"})).status_code == 401


async def test_only_an_editor_can_change_the_policies(agent):
    async with client(agent, "web", signed_in("sam@example.com")) as http:
        assert (await http.get("/api/desk")).json()["may_edit"] is False
        assert (await http.post("/api/policies", json={"base": 1, "policies": STARTING_POLICIES})).status_code == 403
        assert (await http.post("/api/start-over")).status_code == 403
    async with client(agent, "web", signed_in(EDITOR)) as http:
        assert (await http.post("/api/policies", json={"base": 1, "policies": STARTING_POLICIES})).status_code == 200


async def test_nobody_answers_their_own_expense(agent):
    async with client(agent, "web", signed_in("Priya@example.com")) as http:
        await http.post("/api/start")
        await agent.desk.queue.idle()
        assert (await http.post("/api/expenses/E-2043/answer", json={"act": "approve"})).status_code == 403
        assert (await http.post("/api/expenses/E-2046/answer", json={"act": "approve"})).status_code == 200
        e = next(e for e in (await http.get("/api/desk")).json()["expenses"] if e["id"] == "E-2046")
        assert e["by"] == "priya@example.com"


async def test_the_page_and_the_worker_share_no_routes(agent):
    async with client(agent, "web", signed_in(EDITOR)) as http:
        assert (await http.post("/internal/send", json={"id": "E-2041"})).status_code in (404, 405)
    async with client(agent, "worker") as http:
        assert (await http.get("/api/desk")).status_code == 404
        await agent.desk.store.set_running(True)
        assert (await http.post("/internal/review", json={"id": "E-2041"})).status_code == 200


async def test_cloud_tasks_get_the_right_address_time_and_caller():
    sent = []

    class Client:
        async def create_task(self, parent, task):
            sent.append((parent, task))

    queue = CloudTasksQueue("projects/p/locations/l", "https://worker.example/", "tasks@p.iam.gserviceaccount.com", Client())
    await queue.add("send", "E-2041", at=1000.2)
    parent, task = sent[0]
    assert parent == "projects/p/locations/l/queues/expense-agent-send"
    assert task.http_request.url == "https://worker.example/internal/send"
    assert json.loads(task.http_request.body) == {"id": "E-2041"}
    assert task.http_request.oidc_token.audience == "https://worker.example"
    assert task.schedule_time.timestamp() >= 1000.2
