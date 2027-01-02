"""The policies decide, with no model near them."""

import pytest
from pydantic import ValidationError

from expense_agent.desk import STARTING_POLICIES
from expense_agent.policy import Policies, changes, decide, warnings

START = Policies(**STARTING_POLICIES)
PLAIN = {  # an ordinary lunch
    "category": "meals", "amount": 40.0, "per_person": 40.0, "per_night": None, "last_30_days": 40.0, "days_old": 2,
    "receipt": True, "mismatch": False, "repeat": False,
    "says:alcohol": False, "says:client": False, "says:gift_card": False, "says:personal": False,
}


def outcome(**facts) -> str:
    return decide(START, {**PLAIN, **{k.replace("says_", "says:"): v for k, v in facts.items()}}).outcome


def one(outcome="approve", tell="", **when) -> dict:
    return {"id": "x", "name": "X", "outcome": outcome, "tell": tell, "when": [{"fact": "amount", "op": "up_to", "value": 10, **when}]}


def test_an_ordinary_lunch_is_approved():
    assert outcome() == "approve"


def test_a_limit_itself_is_allowed_and_a_cent_more_is_not():
    assert outcome(amount=75, per_person=75) == "approve"
    assert outcome(amount=75.01, per_person=75.01) == "ask"


def test_a_no_wins_over_a_question_and_a_question_over_a_yes():
    assert outcome(says_gift_card=True, repeat=True) == "deny"
    assert outcome(repeat=True) == "ask"


def test_what_no_policy_covers_goes_to_a_person():
    d = decide(START, {**PLAIN, "category": "equipment", "amount": 300, "per_person": 300})
    assert (d.outcome, d.rules) == ("ask", [])
    assert decide(Policies(statements=[], rules=[]), PLAIN).outcome == "ask"


def test_what_the_agent_cant_tell_goes_to_a_person_when_a_policy_needs_it():
    d = decide(START, {**PLAIN, "says:alcohol": None})
    assert d.outcome == "ask" and d.unsure == ["says:alcohol"] and "couldn't tell whether the receipt shows alcohol" in d.why
    assert outcome(says_gift_card=None) == "ask", "never denied on a guess"
    assert outcome(says_client=None) == "approve", "with no alcohol, nobody needs to know about the client"


def test_a_missing_fact_never_approves():
    for fact in PLAIN:
        d = decide(START, {k: v for k, v in PLAIN.items() if k != fact})
        assert d.outcome == "ask" or fact in ("per_night", "last_30_days", "says:client"), fact


@pytest.mark.parametrize("rule", [
    one(outcome="deny"),  # no reason for the employee
    one(fact="nonsense"),
    one(fact="says:unknown", op="is", value=True),
    one(value=True),
    one(value=-1),
    one(value="50"),
    one(op="is"),
    one(fact="category", op="is", value="yachts"),
    one(fact="receipt", op="over", value=1),
    {**one(), "when": []},  # it would fit every expense
    {**one(), "name": ""},
])
def test_a_policy_that_isnt_complete_is_refused(rule):
    with pytest.raises(ValidationError):
        Policies(statements=[], rules=[rule])


def test_two_policies_cant_share_an_id():
    with pytest.raises(ValidationError):
        Policies(statements=[], rules=[one(), one()])


def test_a_yes_with_no_limit_gives_a_warning():
    assert warnings(START) == []
    p = Policies(statements=[], rules=[one(fact="category", op="is", value="travel")])
    assert warnings(p) == ["“X” approves any amount."]


def test_the_history_says_what_changed():
    data = START.model_dump()
    data["rules"][9]["when"][1]["value"] = 60
    del data["rules"][0]
    assert changes(START, Policies(**data)) == "Changed Meals. Removed Gift cards."
    assert changes(START, START) == ""
