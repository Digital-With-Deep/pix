"""The store's own systems. These read the sample data. Replace each body with a call to yours."""

import asyncio

from . import sample


class Systems:
    def __init__(self, delay: float = 0.4):
        self.delay = delay  # so that a person can follow the sample
        self._refunds: set[str] = set()
        self._went_quiet = False

    async def order(self, order: str) -> dict:
        await asyncio.sleep(self.delay)
        return sample.ORDERS[order]

    async def courier(self, order: str) -> dict:
        await asyncio.sleep(self.delay)
        return sample.COURIER[order]

    async def earlier_refunds(self, order: str) -> int:
        await asyncio.sleep(self.delay)
        return sample.EARLIER_REFUNDS.get(order, 0)

    async def send_refund(self, order: str, amount: float) -> bool:
        """True when the payment provider confirms. False means no answer, which is not the same as no refund."""
        await asyncio.sleep(self.delay)
        if order == "88228" and not self._went_quiet:
            self._went_quiet = True
            return False
        self._refunds.add(order)
        return True

    async def refund_exists(self, order: str) -> bool:
        await asyncio.sleep(self.delay)
        return order in self._refunds
