"""The policies, and how they decide. No model takes part here: the same facts and policies always decide the same.

A policy set is data, so people change it on the page and nobody touches code. Each rule has an outcome and one or
more conditions about the facts below. Statements add facts in plain words, which the model reads for."""

from typing import Any, Literal

from pydantic import BaseModel, Field, model_validator

Outcome = Literal["deny", "ask", "approve"]
CATEGORIES = ("meals", "travel", "lodging", "software", "equipment", "training", "other")
SAYS = "says:"  # a fact with this in front is a statement that the model reads for

# What a condition can ask about, and the kind of value it takes.
FACTS: dict[str, Literal["choice", "money", "number", "yes_no"]] = {
    "category": "choice", "amount": "money", "per_person": "money", "per_night": "money", "last_30_days": "money",
    "days_old": "number", "receipt": "yes_no", "mismatch": "yes_no", "repeat": "yes_no",
}
SPENT = ("amount", "per_person", "per_night", "last_30_days")


class Condition(BaseModel):
    fact: str
    op: Literal["is", "is_not", "over", "up_to"]
    value: bool | float | str


class Statement(BaseModel):
    id: str = Field(pattern=r"^[a-z0-9_]{1,40}$")
    text: str = Field(min_length=3, max_length=160)


class Rule(BaseModel):
    id: str = Field(pattern=r"^[a-z0-9-]{1,40}$")
    name: str = Field(min_length=1, max_length=60)
    outcome: Outcome
    when: list[Condition] = Field(min_length=1, max_length=6)
    tell: str = Field("", max_length=200)  # what the employee reads: the reason for a no, or the question to answer


class Policies(BaseModel):
    statements: list[Statement] = Field(max_length=20)
    rules: list[Rule] = Field(max_length=60)

    @model_validator(mode="after")
    def makes_sense(self) -> "Policies":
        for what, ids in (("policies", [r.id for r in self.rules]), ("statements", [s.id for s in self.statements])):
            if len(ids) != len(set(ids)):
                raise ValueError(f"Two {what} share an id.")
        known = {SAYS + s.id for s in self.statements}
        for rule in self.rules:
            if rule.outcome == "deny" and not rule.tell.strip():
                raise ValueError(f"“{rule.name}” denies expenses, so it needs a reason for the employee.")
            for c in rule.when:
                kind = "yes_no" if c.fact in known else FACTS.get(c.fact)
                fits = {
                    "choice": c.op in ("is", "is_not") and c.value in CATEGORIES,
                    "yes_no": c.op == "is" and isinstance(c.value, bool),
                    "money": c.op in ("over", "up_to") and type(c.value) is float and 0 <= c.value <= 1_000_000,
                    "number": c.op in ("over", "up_to") and type(c.value) is float and 0 <= c.value <= 1_000_000,
                }.get(kind or "", False)
                if not fits:
                    raise ValueError(f"“{rule.name}” has a condition that isn't complete.")
        return self

    def in_use(self) -> "Policies":
        """The same policies without the statements that no rule asks about."""
        used = {c.fact for r in self.rules for c in r.when}
        return Policies(statements=[s for s in self.statements if SAYS + s.id in used], rules=self.rules)


class Decision(BaseModel):
    outcome: Outcome
    rules: list[str]  # the names of the policies that decided. Empty when none covers the expense
    why: str
    tell: str = ""
    unsure: list[str] = []  # facts that a policy needs and nobody could tell


def holds(condition: Condition, facts: dict[str, Any]) -> bool | None:
    """None when the fact can't be told."""
    value = facts.get(condition.fact)
    if value is None:
        return None
    if condition.op == "over":
        return value > condition.value
    if condition.op == "up_to":
        return value <= condition.value
    return (value == condition.value) == (condition.op == "is")


def decide(policies: Policies, facts: dict[str, Any]) -> Decision:
    """Deny is stronger than ask, and ask is stronger than approve. What no policy covers goes to a person,
    and so does anything where a policy needs a fact that can't be told."""
    fits: dict[str, list[Rule]] = {"deny": [], "ask": [], "approve": []}
    open_rules: list[tuple[Rule, list[str]]] = []
    for rule in policies.rules:
        answers = [holds(c, facts) for c in rule.when]
        if all(answers):
            fits[rule.outcome].append(rule)
        elif False not in answers:
            open_rules.append((rule, [c.fact for c, a in zip(rule.when, answers) if a is None]))

    def by(outcome: Outcome, rules: list[Rule], why: str) -> Decision:
        tell = " ".join(r.tell.strip() for r in rules if r.tell.strip())
        return Decision(outcome=outcome, rules=[r.name for r in rules], why=why, tell=tell)

    if fits["deny"]:
        return by("deny", fits["deny"], reasons(policies, fits["deny"]))
    stops = [(r, f) for r, f in open_rules if r.outcome != "approve"]
    if fits["ask"] and not stops:
        return by("ask", fits["ask"], reasons(policies, fits["ask"]))
    if stops or (open_rules and not fits["approve"]):
        rules = [r for r, _ in stops or open_rules]
        unsure = list(dict.fromkeys(f for _, fs in stops or open_rules for f in fs))
        why = "The agent couldn't tell whether " + ", or whether ".join(plain(policies, f) for f in unsure) + "."
        if fits["ask"]:
            why = reasons(policies, fits["ask"]) + " " + why
        return by("ask", fits["ask"] + rules, why).model_copy(update={"unsure": unsure})
    if fits["approve"]:
        return by("approve", fits["approve"][:1], reasons(policies, fits["approve"][:1]))
    return Decision(outcome="ask", rules=[], why="No policy covers this one.")


def reasons(policies: Policies, rules: list[Rule]) -> str:
    return " ".join(sentence(", and ".join(words(policies, c) for c in r.when)) for r in rules)


def sentence(text: str) -> str:
    return text[0].upper() + text[1:] + "."


def money(amount: float) -> str:
    return f"${amount:,.0f}" if amount == int(amount) else f"${amount:,.2f}"


NAMES = {
    "amount": "the amount", "per_person": "the cost per person", "per_night": "the cost per night",
    "last_30_days": "this person's total for 30 days", "category": "the category",
}
YES_NO = {
    "receipt": ("there is a receipt", "there is no receipt"),
    "mismatch": ("the claim and the receipt disagree", "the claim matches the receipt"),
    "repeat": ("it looks like an earlier expense", "it doesn't look like an earlier expense"),
}


def words(policies: Policies, c: Condition) -> str:
    """A condition in words, like "the cost per person is $75 or less"."""
    if c.fact.startswith(SAYS):
        text = next((s.text for s in policies.statements if SAYS + s.id == c.fact), "")
        return text if c.value else f"nothing shows that {text}"
    if c.fact in YES_NO:
        return YES_NO[c.fact][0 if c.value else 1]
    if c.fact == "category":
        return f"the category is {'' if c.op == 'is' else 'not '}{c.value}"
    if c.fact == "days_old":
        return f"it was bought more than {c.value:,.0f} days ago" if c.op == "over" else f"it was bought in the last {c.value:,.0f} days"
    return f"{NAMES[c.fact]} is over {money(c.value)}" if c.op == "over" else f"{NAMES[c.fact]} is {money(c.value)} or less"


def plain(policies: Policies, fact: str) -> str:
    """What the agent couldn't tell, after the word "whether"."""
    if fact.startswith(SAYS):
        return next((s.text for s in policies.statements if SAYS + s.id == fact), "a policy fits")
    return YES_NO[fact][0] if fact in YES_NO else f"{NAMES.get(fact, 'the date')} fits the policy"


def warnings(policies: Policies) -> list[str]:
    """Policies that are allowed but could surprise."""
    out = []
    for r in policies.rules:
        if r.outcome == "approve" and not any(c.fact in SPENT and c.op == "up_to" for c in r.when):
            out.append(f"“{r.name}” approves any amount.")
    return out


def changes(old: Policies, new: Policies) -> str:
    """What changed between two sets, in one line for the history."""
    before, after = {r.id: r for r in old.rules}, {r.id: r for r in new.rules}
    groups = (
        ("Added", [r.name for i, r in after.items() if i not in before]),
        ("Changed", [r.name for i, r in after.items() if i in before and (r, texts(new, r)) != (before[i], texts(old, before[i]))]),
        ("Removed", [r.name for i, r in before.items() if i not in after]),
    )
    return " ".join(f"{verb} {', '.join(names)}." for verb, names in groups if names)


def texts(policies: Policies, rule: Rule) -> list[str]:
    return [words(policies, c) for c in rule.when]
