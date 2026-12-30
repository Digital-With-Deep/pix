import json

from refund_desk.record import RECORDING, record


async def test_the_recording_matches_the_agent():
    assert json.loads(RECORDING.read_text()) == await record(), "run: uv run python -m refund_desk.record"
