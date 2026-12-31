// The policies in the page's own words, and the same decisions that expense_agent/policy.py makes.
// The server always decides. The page uses this file to describe a policy while you write it, and the version
// without a server uses it to decide. tests/test_page_rules.py runs both on the same cases.

export type Outcome = "deny" | "ask" | "approve";
export type Op = "is" | "is_not" | "over" | "up_to";
export type Kind = "choice" | "money" | "number" | "yes_no";
export interface Condition { fact: string; op: Op; value: boolean | number | string }
export interface Statement { id: string; text: string }
export interface Rule { id: string; name: string; outcome: Outcome; when: Condition[]; tell: string }
export interface Policies { statements: Statement[]; rules: Rule[] }
export type Facts = Record<string, boolean | number | string | null | undefined>;
export interface Decision { outcome: Outcome; rules: string[]; why: string; tell: string; unsure: string[] }

export const SAYS = "says:";
export const CATEGORIES = ["meals", "travel", "lodging", "software", "equipment", "training", "other"];
export const FACTS: Record<string, Kind> = {
  category: "choice", amount: "money", per_person: "money", per_night: "money", last_30_days: "money",
  days_old: "number", receipt: "yes_no", mismatch: "yes_no", repeat: "yes_no",
};
export const kindOf = (fact: string): Kind => (fact.startsWith(SAYS) ? "yes_no" : FACTS[fact]);
const SPENT = ["amount", "per_person", "per_night", "last_30_days"];

export const money = (n: number) => `$${n.toLocaleString("en-US", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const upper = (s: string) => s[0].toUpperCase() + s.slice(1);

function holds(c: Condition, facts: Facts): boolean | null {
  const value = facts[c.fact];
  if (value === null || value === undefined) return null;
  if (c.op === "over") return (value as number) > (c.value as number);
  if (c.op === "up_to") return (value as number) <= (c.value as number);
  return (value === c.value) === (c.op === "is");
}

export function decide(p: Policies, facts: Facts): Decision {
  const fits: Record<Outcome, Rule[]> = { deny: [], ask: [], approve: [] };
  const open: { rule: Rule; facts: string[] }[] = [];
  for (const rule of p.rules) {
    const answers = rule.when.map((c) => holds(c, facts));
    if (answers.every(Boolean)) fits[rule.outcome].push(rule);
    else if (!answers.includes(false)) open.push({ rule, facts: rule.when.filter((_, i) => answers[i] === null).map((c) => c.fact) });
  }
  const by = (outcome: Outcome, rules: Rule[], why: string, unsure: string[] = []): Decision =>
    ({ outcome, rules: rules.map((r) => r.name), why, tell: rules.map((r) => r.tell.trim()).filter(Boolean).join(" "), unsure });

  if (fits.deny.length) return by("deny", fits.deny, reasons(p, fits.deny));
  const stops = open.filter((o) => o.rule.outcome !== "approve");
  if (fits.ask.length && !stops.length) return by("ask", fits.ask, reasons(p, fits.ask));
  if (stops.length || (open.length && !fits.approve.length)) {
    const left = stops.length ? stops : open;
    const unsure = [...new Set(left.flatMap((o) => o.facts))];
    const why = `The agent couldn't tell whether ${unsure.map((f) => plain(p, f)).join(", or whether ")}.`;
    return by("ask", [...fits.ask, ...left.map((o) => o.rule)], fits.ask.length ? `${reasons(p, fits.ask)} ${why}` : why, unsure);
  }
  if (fits.approve.length) return by("approve", fits.approve.slice(0, 1), reasons(p, fits.approve.slice(0, 1)));
  return { outcome: "ask", rules: [], why: "No policy covers this one.", tell: "", unsure: [] };
}

const reasons = (p: Policies, rules: Rule[]) => rules.map((r) => `${upper(sentence(p, r))}.`).join(" ");
/** All the conditions of a rule, like "the category is meals, and the cost per person is $75 or less". */
export const sentence = (p: Policies, rule: Rule) => rule.when.map((c) => words(p, c)).join(", and ");

export const NAMES: Record<string, string> = {
  amount: "the amount", per_person: "the cost per person", per_night: "the cost per night",
  last_30_days: "this person's total for 30 days", category: "the category",
};
export const YES_NO: Record<string, [string, string]> = {
  receipt: ["there is a receipt", "there is no receipt"],
  mismatch: ["the claim and the receipt disagree", "the claim matches the receipt"],
  repeat: ["it looks like an earlier expense", "it doesn't look like an earlier expense"],
};
export const textOf = (p: Policies, fact: string) => p.statements.find((s) => SAYS + s.id === fact)?.text;

export function words(p: Policies, c: Condition): string {
  if (c.fact.startsWith(SAYS)) return c.value ? textOf(p, c.fact) ?? "" : `nothing shows that ${textOf(p, c.fact) ?? ""}`;
  if (YES_NO[c.fact]) return YES_NO[c.fact][c.value ? 0 : 1];
  if (c.fact === "category") return `the category is ${c.op === "is" ? "" : "not "}${c.value}`;
  if (c.fact === "days_old") {
    const days = Math.round(c.value as number).toLocaleString("en-US");
    return c.op === "over" ? `it was bought more than ${days} days ago` : `it was bought in the last ${days} days`;
  }
  return `${NAMES[c.fact]} is ${c.op === "over" ? `over ${money(c.value as number)}` : `${money(c.value as number)} or less`}`;
}

function plain(p: Policies, fact: string): string {
  if (fact.startsWith(SAYS)) return textOf(p, fact) ?? "a policy fits";
  return YES_NO[fact] ? YES_NO[fact][0] : `${NAMES[fact] ?? "the date"} fits the policy`;
}

export const inUse = (p: Policies): Policies => {
  const used = new Set(p.rules.flatMap((r) => r.when.map((c) => c.fact)));
  return { statements: p.statements.filter((s) => used.has(SAYS + s.id)), rules: p.rules };
};

export const warnings = (p: Policies): string[] =>
  p.rules.filter((r) => r.outcome === "approve" && !r.when.some((c) => SPENT.includes(c.fact) && c.op === "up_to"))
    .map((r) => `“${r.name}” approves any amount.`);

/** What changed between two sets, in one line. Empty when nothing did. */
export function changes(old: Policies, next: Policies): string {
  const same = (a: Rule, b: Rule) => JSON.stringify([a.name, a.outcome, a.tell, sentence(old, a)]) === JSON.stringify([b.name, b.outcome, b.tell, sentence(next, b)]);
  const was = (id: string) => old.rules.find((r) => r.id === id);
  const groups: [string, Rule[]][] = [
    ["Added", next.rules.filter((r) => !was(r.id))],
    ["Changed", next.rules.filter((r) => was(r.id) && !same(was(r.id)!, r))],
    ["Removed", old.rules.filter((r) => !next.rules.some((n) => n.id === r.id))],
  ];
  return groups.filter(([, rules]) => rules.length).map(([verb, rules]) => `${verb} ${rules.map((r) => r.name).join(", ")}.`).join(" ");
}
