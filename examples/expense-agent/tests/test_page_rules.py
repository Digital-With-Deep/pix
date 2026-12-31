"""The page describes policies, and its version without a server decides by them too. This holds web/src/rules.ts and
web/src/reader.ts to the Python that really decides: 300 random sets of policies, over every sample expense."""

import json
import random
import shutil
import subprocess
from pathlib import Path

import pytest

from expense_agent.desk import STARTING_POLICIES, messages
from expense_agent.policy import CATEGORIES, FACTS, SAYS, Policies, changes, decide, warnings, words
from expense_agent.reading import Answer, facts, read
from expense_agent.standin import read_like_a_word_list
from expense_agent.systems import SAMPLE

WEB = Path(__file__).parent.parent / "web"
START = Policies(**STARTING_POLICIES)


def python_reads(expense: dict, statements) -> dict:
    said = read_like_a_word_list(expense["note"], expense["receipt"] or [], [s.model_dump() for s in statements])
    return read(expense, said["category"], said["receipt_total"], [Answer(**a) for a in said["answers"]], statements)


def random_policies(pick: random.Random) -> dict:
    asks = [*FACTS, *(SAYS + s.id for s in START.statements)]

    def condition() -> dict:
        fact = pick.choice(asks)
        kind = FACTS.get(fact, "yes_no")
        if kind == "choice":
            return {"fact": fact, "op": pick.choice(["is", "is_not"]), "value": pick.choice(CATEGORIES)}
        if kind == "yes_no":
            return {"fact": fact, "op": "is", "value": pick.random() < 0.5}
        return {"fact": fact, "op": pick.choice(["over", "up_to"]), "value": pick.choice([0, 2, 14, 25, 65.5, 90, 250, 1142.4, 5000])}

    return Policies(statements=START.statements, rules=[
        {"id": f"r{i}", "name": f"Rule {i}", "outcome": (o := pick.choice(["deny", "ask", "approve"])), "tell": "" if o == "approve" else f"Because {i}.",
         "when": [condition() for _ in range(pick.randint(1, 3))]}
        for i in range(pick.randint(0, 8))
    ]).model_dump()


@pytest.mark.skipif(not (WEB / "node_modules").exists() or not shutil.which("node"), reason="run npm install in web/ first")
def test_the_page_decides_and_says_the_same():
    pick = random.Random(7)
    sets = [START.model_dump(), *(random_policies(pick) for _ in range(300))]
    known = []
    for e in SAMPLE["expenses"]:
        f = facts(e, python_reads(e, START.statements), [x for x in SAMPLE["earlier"] if x["email"] == e["email"]])
        known.append(f)
        known.append({k: v if pick.random() < 0.7 else None for k, v in f.items()})  # the same, with gaps
    expected = {
        "readings": [python_reads(e, START.statements) for e in SAMPLE["expenses"]],
        "facts": known[::2],
        "messages": [messages(e, decide(START, f)) for e, f in zip(SAMPLE["expenses"], known[::2])],
        "sets": [
            {"decisions": [decide(p, f).model_dump() for f in known], "warnings": warnings(p), "changes": changes(START, p),
             "words": [[words(p, c) for c in r.when] for r in p.rules]}
            for p in map(lambda s: Policies(**s), sets)
        ],
    }
    given = {"expenses": SAMPLE["expenses"], "earlier": SAMPLE["earlier"], "sets": sets, "known": known}
    run = subprocess.run(["node", "check-rules.mjs"], cwd=WEB, input=json.dumps(given), capture_output=True, text=True, timeout=60)
    assert run.returncode == 0, run.stderr
    got = json.loads(run.stdout)
    for part in expected:
        assert got[part] == expected[part], part
