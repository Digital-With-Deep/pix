"""The store's rules. No model takes part here: the same problem and records always give the same finding."""

from dataclasses import asdict, dataclass
from typing import Literal

Problem = Literal["charged_twice", "broken", "late", "never_arrived", "changed_mind", "unclear"]
Act = Literal["refund", "reply", "ask", "decline"]

RETURN_DAYS = 30
MANY_REFUNDS = 3


@dataclass(frozen=True)
class Finding:
    kind: Literal["refund", "reply", "doubt"]
    amount: float
    why: str
    messages: dict[str, str]  # the words the customer gets for each act a person can pick
    title: str = ""  # doubts only
    ask_label: str = ""
    ask_done: str = ""
    evidence: tuple[str, ...] = ()

    def as_dict(self) -> dict:
        return {**asdict(self), "evidence": list(self.evidence)}


def money(amount: float) -> str:
    return f"${amount:.2f}"


def find(problem: Problem, customer: str, order: dict, courier: dict, earlier_refunds: int) -> Finding:
    """What the records say about a request. Amounts come from the order, never from the customer or the model."""
    name = customer.split()[0]
    amount = order["delivery_fee"] if problem == "late" else order["total"]
    messages = {
        "refund": f"Hi {name}, we have refunded {money(amount)} to your card. Your bank may take a few days to show it.",
        "decline": f"Hi {name}, we can't refund this order. If you think we got that wrong, reply here and a person will look again.",
    }

    def reply(why: str, message: str) -> Finding:
        return Finding("reply", amount, why, {**messages, "reply": message})

    def doubt(title: str, why: str, label: str, done: str, message: str) -> Finding:
        return Finding("doubt", amount, why, {**messages, "ask": message}, title, label, done)

    if on := order.get("refunded_on"):
        return reply(f"Already refunded on {on}.", f"Hi {name}, we refunded {money(amount)} on {on}. Banks can take up to 10 days to show it.")

    days = courier.get("days_ago", 0)
    if problem == "changed_mind" and days > RETURN_DAYS:
        return reply(
            f"Delivered {days} days ago, and returns close after {RETURN_DAYS}. Offered store credit.",
            f"Hi {name}, returns close after {RETURN_DAYS} days, so we can't refund this one. "
            f"We can give you {money(amount)} in store credit if you send it back.",
        )

    if problem == "never_arrived" and courier["status"] == "delivered":
        photo = courier.get("door_photo")
        return doubt(
            f"{name} says it never arrived, but the courier says it did",
            f"Marked as delivered, with a photo at the door ({photo})." if photo else "Marked as delivered, with no photo.",
            "Ask the courier to check",
            "The courier has 2 working days to answer.",
            f"Hi {name}, the courier marked your parcel as delivered. We have asked them to check where they left it, "
            "and will write again within 2 working days.",
        )

    if earlier_refunds >= MANY_REFUNDS:
        photo = " No photo of the damage yet." if problem == "broken" and not order.get("damage_photo") else ""
        return doubt(
            f"This would be refund number {earlier_refunds + 1} for {name} in 60 days",
            f"{earlier_refunds} refunds in 60 days.{photo}",
            f"Ask {name} for a photo",
            f"Waiting for a photo from {name}.",
            f"Hi {name}, sorry about that. Could you send us a photo of the item? We can sort out the refund as soon as we have it.",
        )

    fact = {
        "charged_twice": len(order["payments"]) > 1 and "The payment records show two charges for one order.",
        "broken": order.get("damage_photo") and "The customer sent a photo of the damage.",
        "late": courier["status"] == "late" and "The courier confirms that it was late. This refunds the delivery fee.",
        "never_arrived": courier["status"] == "lost" and "The courier lists the parcel as lost.",
        "changed_mind": order.get("returned") and f"Returned within {RETURN_DAYS} days, and it is back in the warehouse.",
    }.get(problem)
    if fact:
        return Finding("refund", amount, fact, messages, evidence=tuple(order["payments"]))

    return doubt(
        f"Nothing on file backs up what {name} says",
        "The order looks normal.",
        f"Ask {name} for details",
        f"Waiting for an answer from {name}.",
        f"Hi {name}, could you tell us a bit more about what went wrong?",
    )


def may_settle_alone(finding: Finding, limit: float) -> bool:
    return finding.kind == "reply" or (finding.kind == "refund" and finding.amount <= limit)
