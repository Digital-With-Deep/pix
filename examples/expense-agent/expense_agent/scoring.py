"""How `adk eval` scores a reading: the share of the answers that are right. A yes has to come with a real quote."""

import json

from google.adk.evaluation.eval_case import get_all_tool_calls
from google.adk.evaluation.eval_metrics import EvalStatus
from google.adk.evaluation.evaluator import EvaluationResult, PerInvocationResult

from .reading import shown

BAR = 1.0  # a case passes when every answer is right


def score(expense: dict, got: dict, want: dict) -> float:
    given = {a["statement"]: a for a in got.get("answers", [])}
    right = [got.get("category") == want["category"], got.get("receipt_total") == want["receipt_total"]]
    for a in want["answers"]:
        g = given.get(a["statement"], {})
        right.append(g.get("holds") == a["holds"] and (a["holds"] != "yes" or shown(g.get("quote", ""), expense)))
    return sum(right) / len(right)


def reading(eval_metric, actual, expected, scenario=None) -> EvaluationResult:
    results = []
    for a, e in zip(actual, expected):
        message = a.user_content.parts[0].text
        expense = json.loads(message.split("<expense>")[1].split("</expense>")[0])
        calls = get_all_tool_calls(a.intermediate_data)
        value = score(expense, dict(calls[0].args), dict(get_all_tool_calls(e.intermediate_data)[0].args)) if calls else 0.0
        status = EvalStatus.PASSED if value >= BAR else EvalStatus.FAILED
        results.append(PerInvocationResult(actual_invocation=a, expected_invocation=e, score=value, eval_status=status))
    overall = sum(r.score for r in results) / len(results)
    return EvaluationResult(overall_score=overall, overall_eval_status=EvalStatus.PASSED if overall >= BAR else EvalStatus.FAILED, per_invocation_results=results)
