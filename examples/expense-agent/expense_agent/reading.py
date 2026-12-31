"""From what the model read to facts that a policy can use. The model's word isn't enough:
a "yes" counts only with a quote that is really there, and a total only when the receipt shows that number."""

import re
from typing import Any, Literal

from pydantic import BaseModel, Field

from .policy import CATEGORIES, SAYS, Statement

Category = Literal["meals", "travel", "lodging", "software", "equipment", "training", "other"]
REPEAT_DAYS = 3


class Answer(BaseModel):
    statement: str = Field(description="The id of the statement.")
    holds: Literal["yes", "no", "cant_tell"]
    quote: str = Field("", description="For a yes: the exact words from the note or the receipt that show it.")


def flat(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def shown(quote: str, expense: dict) -> bool:
    lines = [expense["note"], *(expense["receipt"] or [])]
    return bool(flat(quote)) and flat(quote) in flat(" ".join(lines))


def numbers(expense: dict) -> set[float]:
    found = re.findall(r"\d[\d,]*(?:\.\d+)?", " ".join(expense["receipt"] or []))
    return {float(n.replace(",", "")) for n in found}


def read(expense: dict, category: str, receipt_total: float | None, answers: list[Answer], statements: list[Statement]) -> dict:
    """What the model said, with everything it can't back up left out."""
    given = {a.statement: a for a in answers}
    says: dict[str, dict] = {}
    for s in statements:
        a = given.get(s.id)
        holds = {"yes": True, "no": False}.get(a.holds) if a else None
        if holds and not shown(a.quote, expense):
            holds = None
        says[s.id] = {"text": s.text, "holds": holds, "quote": a.quote.strip() if a and holds else ""}
    total = float(receipt_total) if receipt_total is not None and float(receipt_total) in numbers(expense) else None
    return {"category": category if category in CATEGORIES else None, "receipt_total": total, "says": says}


def facts(expense: dict, reading: dict, earlier: list[dict]) -> dict[str, Any]:
    """Everything a condition can ask about. None means that nobody can tell."""
    amount = expense["amount"]
    total = reading["receipt_total"]
    return {
        "category": reading["category"],
        "amount": amount,
        "per_person": round(amount / max(expense["people"], 1), 2),
        "per_night": round(amount / expense["nights"], 2) if expense["nights"] else None,
        "last_30_days": round(amount + sum(e["amount"] for e in earlier if e["days_ago"] <= 30), 2),
        "days_old": expense["days_ago"],
        "receipt": expense["receipt"] is not None,
        "mismatch": False if expense["receipt"] is None else None if total is None else abs(total - amount) >= 0.01,
        "repeat": any(same(expense, e) for e in earlier),
        **{SAYS + id: s["holds"] for id, s in reading["says"].items()},
    }


def same(a: dict, b: dict) -> bool:
    return flat(a["merchant"]) == flat(b["merchant"]) and a["amount"] == b["amount"] and abs(a["days_ago"] - b["days_ago"]) <= REPEAT_DAYS
