import json

import httpx
import pytest

from refund_desk.queues import CloudTasksQueue
from refund_desk.server import create_app

OURS = {"x-refund-desk": "1"}
SIGNED_IN = {"x-goog-authenticated-user-email": "accounts.google.com:sam@example.com"}


@pytest.fixture
async def agent(make_agent):
    return await make_agent()


def client(agent, role: str, headers: dict | None = None) -> httpx.AsyncClient:
    return httpx.AsyncClient(transport=httpx.ASGITransport(create_app(agent, role)), base_url="http://test", headers=headers)


async def test_the_page_can_start_read_and_answer(agent):
    async with client(agent, "local", OURS) as http:
        assert (await http.post("/api/start")).status_code == 200
        await agent.desk.queue.idle()
        desk = (await http.get("/api/desk")).json()
        assert sum(i["phase"] == "needs_you" for i in desk["items"]) == 3
        assert (await http.post("/api/requests/88210/decide", json={"act": "ask"})).status_code == 200
        assert (await http.post("/api/requests/88210/decide", json={"act": "ask"})).status_code == 409
        assert (await http.post("/api/requests/00000/stop")).status_code == 404
        assert (await http.post("/api/limit", json={"limit": -1})).status_code == 422


async def test_another_site_cant_press_buttons(agent):
    async with client(agent, "local") as http:
        assert (await http.post("/api/start")).status_code == 403


async def test_on_google_cloud_nobody_gets_in_without_a_sign_in(agent):
    async with client(agent, "web", OURS) as http:
        assert (await http.get("/api/desk")).status_code == 401
        assert (await http.post("/api/requests/88210/decide", json={"act": "refund"})).status_code == 401


async def test_an_answer_carries_the_name_of_the_person(agent):
    async with client(agent, "web", OURS | SIGNED_IN) as http:
        await http.post("/api/start")
        await agent.desk.queue.idle()
        await http.post("/api/requests/88213/decide", json={"act": "refund"})
        item = next(i for i in (await http.get("/api/desk")).json()["items"] if i["order"] == "88213")
        assert item["by"] == "sam@example.com"


async def test_the_page_and_the_worker_share_no_routes(agent):
    async with client(agent, "web", OURS | SIGNED_IN) as http:
        assert (await http.post("/internal/send", json={"order": "88201"})).status_code in (404, 405)
    async with client(agent, "worker") as http:
        assert (await http.get("/api/desk")).status_code == 404
        await agent.desk.store.save_settings(running=True)
        assert (await http.post("/internal/check", json={"order": "88201"})).status_code == 200


async def test_cloud_tasks_get_the_right_address_time_and_caller():
    sent = []

    class Client:
        async def create_task(self, parent, task):
            sent.append((parent, task))

    queue = CloudTasksQueue("projects/p/locations/l", "https://worker.example/", "tasks@p.iam.gserviceaccount.com", Client())
    await queue.add("send", "88201", at=1000.2)
    parent, task = sent[0]
    assert parent == "projects/p/locations/l/queues/refund-desk-send"
    assert task.http_request.url == "https://worker.example/internal/send"
    assert json.loads(task.http_request.body) == {"order": "88201"}
    assert task.http_request.oidc_token.audience == "https://worker.example"
    assert task.schedule_time.timestamp() >= 1000.2
