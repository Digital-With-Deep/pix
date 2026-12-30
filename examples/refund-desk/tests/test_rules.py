from refund_desk import sample
from refund_desk.rules import find, may_settle_alone

RIGHT = {  # what a careful reader says about each sample message
    "88201": "broken", "88204": "charged_twice", "88210": "never_arrived", "88207": "late", "88213": "charged_twice",
    "88215": "changed_mind", "88228": "never_arrived", "88216": "changed_mind", "88222": "broken", "88219": "late",
    "88225": "changed_mind", "88230": "broken",
}


def finding(order: str, problem: str | None = None):
    customer = next(r["customer"] for r in sample.REQUESTS if r["order"] == order)
    return find(problem or RIGHT[order], customer, sample.ORDERS[order], sample.COURIER[order], sample.EARLIER_REFUNDS.get(order, 0))


def alone(limit: float) -> int:
    return sum(may_settle_alone(finding(o), limit) for o in RIGHT)


def test_at_100_dollars_the_agent_settles_nine_alone():
    assert alone(100) == 9


def test_no_limit_lets_a_doubtful_refund_through():
    assert alone(1_000_000) == 10


def test_at_zero_every_refund_waits_for_a_person():
    assert not any(may_settle_alone(finding(o), 0) for o in RIGHT if finding(o).kind == "refund")


def test_the_limit_itself_is_allowed_and_a_cent_more_is_not():
    assert may_settle_alone(finding("88213"), 184)
    assert not may_settle_alone(finding("88213"), 183.99)


def test_a_wrong_reading_never_refunds_what_the_records_dont_back_up():
    for order in RIGHT:
        for problem in ("charged_twice", "broken", "late", "never_arrived", "changed_mind", "unclear"):
            f = finding(order, problem)
            if f.kind != "refund":
                continue
            o, c = sample.ORDERS[order], sample.COURIER[order]
            assert {
                "charged_twice": len(o["payments"]) > 1, "broken": o.get("damage_photo"), "late": c["status"] == "late",
                "never_arrived": c["status"] == "lost", "changed_mind": o.get("returned"),
            }[problem]
            assert f.amount in (o["total"], o["delivery_fee"])


def test_a_late_parcel_gets_the_delivery_fee_back_and_not_the_order():
    assert finding("88207").amount == sample.ORDERS["88207"]["delivery_fee"]
