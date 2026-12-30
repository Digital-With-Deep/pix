"""Record what the agent finds in each sample request, for the version of the page that runs without a server.

    uv run python -m refund_desk.record
"""

import asyncio
import json
from pathlib import Path

from .agent import Agent
from .desk import Desk, fresh_requests
from .queues import LocalQueue
from .standin import StandIn
from .store import MemoryStore
from .systems import Systems

RECORDING = Path(__file__).parent.parent / "web" / "src" / "recording.json"


async def record() -> list[dict]:
    queue = LocalQueue()
    agent = Agent(Desk(MemoryStore(), Systems(delay=0), queue, hold_seconds=0), StandIn())
    queue.handlers = {"check": agent.check, "send": agent.desk.send}
    await agent.desk.store.reset(fresh_requests())
    await agent.desk.start()
    await queue.idle()
    return [
        {**{k: i[k] for k in ("order", "customer", "says", "steps", "problem", "finding")}, "sent_note": i.get("note", "")}
        for i in await agent.desk.store.all()
    ]


if __name__ == "__main__":
    RECORDING.write_text(json.dumps(asyncio.run(record()), indent=2) + "\n")
    print(f"Wrote {RECORDING}")
