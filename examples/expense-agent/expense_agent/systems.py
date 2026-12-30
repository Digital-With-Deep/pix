"""The company's own systems. These use the sample data. Replace each body with a call to yours."""

import asyncio
import json
from pathlib import Path

SAMPLE = json.loads((Path(__file__).parent / "sample.json").read_text(encoding="utf-8"))


class Systems:
    def __init__(self, delay: float = 0.4):
        self.delay = delay  # so that a person can follow the sample
        self._paid: set[str] = set()
        self._went_quiet = False

    async def earlier_expenses(self, email: str) -> list[dict]:
        """What this person sent before, with the merchant, the amount and how many days ago they bought it."""
        await asyncio.sleep(self.delay)
        return [e for e in SAMPLE["earlier"] if e["email"] == email]

    async def add_to_pay(self, id: str, email: str, amount: float) -> bool:
        """True when payroll confirms. False means no answer, which is not the same as not added."""
        await asyncio.sleep(self.delay)
        if id == "E-2044" and not self._went_quiet:
            self._went_quiet = True
            return False
        self._paid.add(id)
        return True

    async def is_in_pay(self, id: str) -> bool:
        await asyncio.sleep(self.delay)
        return id in self._paid

    async def tell(self, email: str, message: str) -> None:
        """Send the employee a message. The sample sends none."""
