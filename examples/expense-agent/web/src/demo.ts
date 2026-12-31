// The page without a server, for a quick look: `npm run build:demo` uses this one.
// The real agent, with ADK, Gemini and the stores, is in expense_agent/. This follows expense_agent/desk.py.
import starting from "../../expense_agent/policies.json";
import sample from "../../expense_agent/sample.json";
import type { Act, Backend, Expense, Version } from "./api.ts";
import { factsOf, read, type Earlier } from "./reader.ts";
import { changes, decide, inUse, money, SAYS, warnings, type Decision, type Facts, type Policies } from "./rules.ts";

const STEP_MS = 350;
const HOLD_SECONDS = 30;
const now = () => Date.now() / 1000;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function messages(e: Expense, decision?: Decision, reasons: Partial<Record<Act, string>> = {}): Record<Act, string> {
  const name = e.person.split(" ")[0], what = `${money(e.amount)} at ${e.merchant}`;
  const tell: Partial<Record<Act, string>> = { ...(decision && { [decision.outcome]: decision.tell }), ...reasons };
  return {
    approve: `Hi ${name}, your ${what} is approved. You'll get it with your next pay.`,
    deny: `Hi ${name}, we can't pay back your ${what}. ${tell.deny || "It falls outside our expense policies."} If you think we got that wrong, reply here and a person will look again.`,
    ask: `Hi ${name}, a question about your ${what}. ${tell.ask || "Could you tell us what it was for, and who agreed to it?"}`,
  };
}

export function tryOut(policies: Policies, current: Policies, expenses: Expense[]) {
  const reviewed = expenses.filter((e) => e.facts);
  const moved = [], unread = [];
  for (const e of reviewed) {
    const known: Facts = Object.fromEntries(Object.entries(e.facts!).filter(([fact]) => {
      const said = e.reading!.says[fact.slice(SAYS.length)]?.text;
      const asks = policies.statements.find((s) => SAYS + s.id === fact)?.text;
      return !fact.startsWith(SAYS) || asks === undefined || asks === said;
    }));
    const before = decide(current, e.facts!), after = decide(policies, known);
    if (after.unsure.some((f) => !(f in known))) unread.push(e.id);
    else if (after.outcome !== before.outcome)
      moved.push({ id: e.id, person: e.person, merchant: e.merchant, amount: e.amount, before: before.outcome, after: after.outcome, why: after.why });
  }
  return { read: reviewed.length, moved, unread, warnings: warnings(policies) };
}

export function demo(): Backend {
  type Kept = Expense & { email: string };
  const fresh = (): Kept[] => sample.expenses.map((e) => ({ ...e, phase: "waiting" as const, steps: [] }));
  let expenses = fresh();
  let running = false;
  let busy = Promise.resolve();
  let quiet = true; // payroll gives no answer the first time, like in expense_agent/systems.py
  const versions: Version[] = [{ version: 1, policies: starting as Policies, by: "the sample", at: now(), what: "The starting policies." }];
  const current = () => versions[0];
  const find = (id: string) => expenses.find((e) => e.id === id)!;

  function hold(e: Kept, act: Act, by: string, reason = "") {
    Object.assign(e, { phase: "held", act, by, remark: reason && `Your reason: ${reason}`, leaves_at: now() + HOLD_SECONDS, came_back: null });
    if (reason) e.messages = { ...e.messages!, [act]: messages(e, undefined, { [act]: reason })[act] };
    const leaves = e.leaves_at;
    setTimeout(() => {
      if (e.phase !== "held" || e.leaves_at !== leaves) return;
      e.phase = "done";
      if (e.id === "E-2044" && act === "approve" && quiet) {
        quiet = false;
        e.remark = "Payroll gave no answer at first. The agent checked that nothing had gone in, then sent it once.";
      }
    }, HOLD_SECONDS * 1000);
  }

  async function work() {
    for (let e = expenses.find((x) => x.phase === "waiting"); running && e; e = expenses.find((x) => x.phase === "waiting")) {
      const step = async (label: string, detail: string) => { await wait(STEP_MS); e!.steps = [...e!.steps, { label, detail }]; };
      Object.assign(e, { phase: "reviewing", steps: [] });
      const { version, policies } = current();
      const reading = read(e, policies.statements);
      await step("Read the receipt and the note", reading.category ?? "couldn't tell what it was");
      const earlier = (sample.earlier as (Earlier & { email: string })[]).filter((x) => x.email === e!.email);
      await step("Look at earlier expenses", earlier.length ? `${earlier.length} on file` : "none on file");
      const facts = factsOf(e, reading, earlier);
      const decision = decide(policies, facts);
      await step("Apply the policies", decision.rules.join(", ") || "none covers it");
      Object.assign(e, { reading, facts, decision, version, messages: messages(e, decision) });
      if (decision.outcome === "ask") e.phase = "needs_you";
      else hold(e, decision.outcome, "agent");
    }
  }
  const go = () => { busy = busy.then(work); };

  return {
    async read() {
      return { me: "you", may_edit: true, now: now(), hold_seconds: HOLD_SECONDS, model: "page", running, version: current().version, expenses: expenses.map((e) => ({ ...e })) };
    },
    async start() { running = true; go(); },
    async pause() { running = false; },
    async submit(n) {
      const id = `E-${Math.max(...expenses.map((e) => Number(e.id.slice(2)))) + 1}`;
      const days = Math.max(0, Math.floor((Date.now() - new Date(`${n.bought}T00:00`).getTime()) / 86_400_000));
      const lines = n.receipt.split("\n").map((l) => l.trim()).filter(Boolean);
      expenses = [...expenses, { id, person: "You", email: "you@example.com", merchant: n.merchant, amount: n.amount, people: n.people, nights: n.nights, days_ago: days, note: n.note, receipt: lines.length ? lines : null, phase: "waiting", steps: [] }];
      if (running) go();
      return { id };
    },
    async answer(id, act, reason) {
      const e = find(id);
      if (e.phase !== "needs_you") return false;
      hold(e, act, "you", reason);
      return true;
    },
    async stop(id) {
      const e = find(id);
      if (e.phase !== "held") return false;
      Object.assign(e, { phase: "needs_you", came_back: `You stopped ${{ approve: "this payment", deny: "this no", ask: "this question" }[e.act!]}. Nothing went out.` });
      return true;
    },
    async lookAgain(id) {
      const e = find(id);
      if (e.phase !== "done" || e.act !== "deny") return false;
      Object.assign(e, { phase: "needs_you", came_back: "It was denied, and you brought it back to look again." });
      return true;
    },
    async startOver() { running = false; quiet = true; expenses = fresh(); return true; },
    async versions() { return structuredClone(versions); },
    async tryOut(policies) { return tryOut(policies, current().policies, expenses); },
    async publish(base, policies) {
      if (base !== current().version) return false;
      const next = inUse(policies);
      versions.unshift({ version: base + 1, policies: next, by: "you", at: now(), what: changes(current().policies, next) || "No change." });
      return true;
    },
  };
}
