// One policy: a name, what it does, and its conditions. No code, only choices.
import { useState } from "react";
import { Button, Dialog, Select, TextField } from "@pix-ui/react";
import { CATEGORIES, kindOf, NAMES, SAYS, sentence, textOf, upper, YES_NO, type Condition, type Outcome, type Policies, type Rule } from "./rules.ts";

const OWN = "own"; // a statement in the editor's own words
const ABOUT = [
  ...["category", "amount", "per_person", "per_night", "last_30_days"].map((fact) => ({ value: fact, label: upper(NAMES[fact]), group: "Cost" })),
  { value: "days_old", label: "How long ago it was bought", group: "Cost" },
  { value: "receipt", label: "Whether there is a receipt", group: "Checks" },
  { value: "mismatch", label: "Whether the claim matches the receipt", group: "Checks" },
  { value: "repeat", label: "Whether it was sent before", group: "Checks" },
  { value: OWN, label: "Something in the receipt or the note", description: "In your own words. The agent reads for it.", group: "Read by the agent" },
];

/** A condition as the form holds it. Numbers stay text while someone types. */
interface Row { fact: string; op: Condition["op"]; value: string; text: string }
const START: Record<string, Omit<Row, "fact">> = {
  choice: { op: "is", value: "meals", text: "" }, money: { op: "over", value: "100", text: "" },
  number: { op: "over", value: "60", text: "" }, yes_no: { op: "is", value: "yes", text: "" },
};
const toRow = (p: Policies, c: Condition): Row =>
  ({ fact: c.fact.startsWith(SAYS) ? OWN : c.fact, op: c.op, value: typeof c.value === "boolean" ? (c.value ? "yes" : "no") : String(c.value), text: textOf(p, c.fact) ?? "" });

interface Props { rule: Rule; isNew: boolean; policies: Policies; onSave: (next: Policies) => void; onClose: () => void }

export function RuleEditor({ rule, isNew, policies, onSave, onClose }: Props) {
  const [name, setName] = useState(rule.name);
  const [outcome, setOutcome] = useState<Outcome>(rule.outcome);
  const [tell, setTell] = useState(rule.tell);
  const [rows, setRows] = useState(() => rule.when.map((c) => toRow(policies, c)));
  const [tried, setTried] = useState(false);
  const change = (i: number, fields: Partial<Row>) => setRows((all) => all.map((r, n) => (n === i ? { ...r, ...fields } : r)));

  const wrong = (r: Row) =>
    r.fact === OWN ? (r.text.trim().length < 3 ? "Say what the agent should look for." : "")
    : ["money", "number"].includes(kindOf(r.fact)) && !(r.value.trim() !== "" && Number(r.value) >= 0) ? "Enter a number." : "";
  const problems = { name: !name.trim() && "Give it a name.", tell: outcome === "deny" && !tell.trim() && "The employee needs a reason.", rows: rows.some(wrong) };
  const bad = Boolean(problems.name || problems.tell || problems.rows);

  /** The whole set with this policy in it. New statements get an id from their words. */
  function build(): Policies {
    const statements = [...policies.statements];
    const taken = (id: string) => statements.some((s) => s.id === id);
    const free = (base: string, used: (id: string) => boolean) => { let id = base; for (let n = 2; used(id); n++) id = `${base}${n}`; return id; };
    const when = rows.map((r): Condition => {
      if (r.fact !== OWN) {
        const kind = kindOf(r.fact);
        return { fact: r.fact, op: r.op, value: kind === "yes_no" ? r.value === "yes" : kind === "choice" ? r.value : Number(r.value) };
      }
      // It ends up inside a sentence: "A client was there." becomes "a client was there".
      const text = r.text.trim().replace(/[.?!]+$/, "").replace(/^(A|An|The|It|There|Someone|Something) /, (word) => word.toLowerCase());
      let known = statements.find((s) => s.text.toLowerCase() === text.toLowerCase());
      if (!known) {
        known = { id: free(text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30) || "statement", taken), text };
        statements.push(known);
      }
      return { fact: SAYS + known.id, op: "is", value: r.value === "yes" };
    });
    const id = rule.id || free(name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "policy", (x) => policies.rules.some((r) => r.id === x));
    const next: Rule = { id, name: name.trim(), outcome, tell: outcome === "approve" ? "" : tell.trim(), when };
    return { statements, rules: isNew ? [...policies.rules, next] : policies.rules.map((r) => (r.id === rule.id ? next : r)) };
  }
  const built = bad ? undefined : build();
  const now = built?.rules.find((r) => (rule.id ? r.id === rule.id : r === built.rules.at(-1)));

  return (
    <Dialog
      open onOpenChange={(open) => { if (!open) onClose(); }} size="md"
      title={isNew ? "A new policy" : `Change ${rule.name}`}
      description="It joins your draft. Nothing changes for anyone until you put the draft in use."
      footer={<>
        {!isNew && <Button variant="ghost" onClick={() => onSave({ ...policies, rules: policies.rules.filter((r) => r.id !== rule.id) })}>Remove it</Button>}
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="filled" onClick={() => { setTried(true); if (built) onSave(built); }}>Add to the draft</Button>
      </>}
    >
      <div className="stack tight">
        <TextField label="Name" value={name} onChange={setName} maxLength={60} showCount={false} error={tried && problems.name} />
        <div>
          <h4>What it does</h4>
          <Select aria-label="What it does" value={outcome} onChange={(v) => setOutcome(v as Outcome)}
            options={[{ value: "deny", label: "Deny" }, { value: "ask", label: "Ask a person" }, { value: "approve", label: "Approve" }]} />
        </div>
        <fieldset>
          <legend>When all of these are true</legend>
          {rows.map((r, i) => <RowFields key={i} row={r} n={i + 1} error={tried ? wrong(r) : ""} onChange={(fields) => change(i, fields)} onRemove={rows.length > 1 ? () => setRows((all) => all.filter((_, n) => n !== i)) : undefined} />)}
          {rows.length < 6 && <Button variant="outline" size="sm" onClick={() => setRows((all) => [...all, { fact: "amount", ...START.money }])}>Add a condition</Button>}
        </fieldset>
        {outcome !== "approve" && (
          <TextField label={outcome === "deny" ? "What the employee reads" : "What to ask the employee"} value={tell} onChange={setTell} maxLength={200} showCount={false} error={tried && problems.tell}
            placeholder={outcome === "deny" ? "We don't pay back gift cards." : "Was a client with you?"} hint={outcome === "ask" ? "You decide whether to send it." : undefined} />
        )}
        {built && now && <p aria-live="polite"><b>{{ deny: "Deny", ask: "Ask a person", approve: "Approve" }[outcome]} when</b> {sentence(built, now)}.</p>}
      </div>
    </Dialog>
  );
}

function RowFields({ row: r, n, error, onChange, onRemove }: { row: Row; n: number; error: string; onChange: (fields: Partial<Row>) => void; onRemove?: () => void }) {
  const kind = r.fact === OWN ? "yes_no" : kindOf(r.fact);
  const [yes, no] = r.fact === OWN ? ["This is true", "Nothing shows it"] : (YES_NO[r.fact] ?? ["", ""]).map((s) => s && upper(s));
  return (
    <div className="condition">
      <Select aria-label={`Condition ${n}: what it looks at`} options={ABOUT} value={r.fact} onChange={(fact) => onChange({ fact, ...START[fact === OWN ? "yes_no" : kindOf(fact)] })} />
      {r.fact === OWN && <TextField aria-label={`Condition ${n}: what the agent looks for`} placeholder="a client was there" value={r.text} maxLength={160} showCount={false} onChange={(text) => onChange({ text })} error={error} hint="Write it as a statement that is true or not." />}
      <div className="pair">
        {kind === "yes_no"
          ? <Select aria-label={`Condition ${n}: the answer`} options={[{ value: "yes", label: yes }, { value: "no", label: no }]} value={r.value} onChange={(value) => onChange({ value })} />
          : kind === "choice"
            ? <><Select aria-label={`Condition ${n}: is or isn't`} options={[{ value: "is", label: "is" }, { value: "is_not", label: "is not" }]} value={r.op} onChange={(op) => onChange({ op: op as Row["op"] })} />
                <Select aria-label={`Condition ${n}: the category`} options={CATEGORIES.map((c) => ({ value: c, label: c }))} value={r.value} onChange={(value) => onChange({ value })} /></>
            : <><Select aria-label={`Condition ${n}: more or less`} options={[{ value: "over", label: "is over" }, { value: "up_to", label: "is at most" }]} value={r.op} onChange={(op) => onChange({ op: op as Row["op"] })} />
                <TextField aria-label={`Condition ${n}: ${kind === "money" ? "dollars" : "days"}`} type="number" min={0} step={kind === "money" ? "any" : 1} value={r.value} onChange={(value) => onChange({ value })} error={error} hint={kind === "money" ? "Dollars" : "Days"} /></>}
      </div>
      {onRemove && <div><Button variant="ghost" size="sm" onClick={onRemove}>{`Remove condition ${n}`}</Button></div>}
    </div>
  );
}
