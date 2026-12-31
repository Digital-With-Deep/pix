"""The eval set fits the samples, and scores a reading fairly."""

import json
from pathlib import Path

from expense_agent.scoring import score
from expense_agent.standin import read_like_a_word_list

CASES = json.loads((Path(__file__).parent.parent / "evals" / "reading.evalset.json").read_text(encoding="utf-8"))["eval_cases"]


def parts(case: dict) -> tuple[dict, list, dict]:
    turn = case["conversation"][0]
    text = turn["user_content"]["parts"][0]["text"]
    take = lambda tag: json.loads(text.split(f"<{tag}>")[1].split(f"</{tag}>")[0])
    return take("expense"), take("statements"), turn["intermediate_data"]["tool_uses"][0]["args"]


def standin_score(case: dict) -> float:
    expense, statements, want = parts(case)
    return score(expense, read_like_a_word_list(expense["note"], expense["receipt"] or [], statements), want)


def test_the_stand_in_reads_every_sample_and_not_the_harder_ones():
    scores = [standin_score(c) for c in CASES]
    assert scores[:16] == [1.0] * 16, [c["eval_id"] for c, s in zip(CASES, scores) if s < 1][:3]
    assert sum(s == 1 for s in scores[16:]) <= 2, "the harder ones have to tell a reader from a word list"


def test_a_yes_without_a_real_quote_isnt_right():
    expense, _, want = parts(CASES[1])
    said = [{**a, "quote": "2 bottles red wine" if a["statement"] == "alcohol" else "invented"} for a in want["answers"]]
    assert score(expense, {**want, "answers": said}, want) == 5 / 6
