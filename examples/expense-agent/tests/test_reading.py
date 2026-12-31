"""What the model says counts only when the note or the receipt backs it up."""

from expense_agent.policy import Statement
from expense_agent.reading import Answer, facts, read
from expense_agent.systems import SAMPLE

DINNER = next(e for e in SAMPLE["expenses"] if e["id"] == "E-2043")
BEER = [Statement(id="alcohol", text="the receipt shows alcohol")]


def says(holds: str, quote: str = ""):
    return read(DINNER, "meals", 325, [Answer(statement="alcohol", holds=holds, quote=quote)], BEER)["says"]["alcohol"]["holds"]


def test_a_yes_needs_a_quote_that_is_really_there():
    assert says("yes", "6 draft beers 48.00") is True
    assert says("yes", "6  DRAFT beers") is True, "spaces and capitals don't matter"
    assert says("yes", "a bottle of champagne") is None
    assert says("yes") is None


def test_no_and_cant_tell_stay_what_they_are():
    assert says("no") is False
    assert says("cant_tell") is None


def test_a_statement_that_the_model_skipped_cant_be_told():
    assert read(DINNER, "meals", 325, [], BEER)["says"]["alcohol"]["holds"] is None


def test_a_total_that_the_receipt_doesnt_show_is_left_out():
    assert read(DINNER, "meals", 325, [], [])["receipt_total"] == 325
    assert read(DINNER, "meals", 300, [], [])["receipt_total"] is None


def test_a_category_that_doesnt_exist_cant_be_told():
    assert read(DINNER, "approved", 325, [], [])["category"] is None


def test_the_facts_come_from_the_claim_and_the_company_not_from_the_model():
    f = facts(DINNER, read(DINNER, "meals", 325, [], []), [{"merchant": "the copper pot", "amount": 325, "days_ago": 7}, {"merchant": "X", "amount": 50, "days_ago": 40}])
    assert (f["amount"], f["per_person"], f["last_30_days"], f["repeat"], f["mismatch"]) == (325, 65, 650, True, False)
