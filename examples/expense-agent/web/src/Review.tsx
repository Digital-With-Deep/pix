// One expense that needs a person: why it came, the receipt, and three answers.
import { useState } from "react";
import { Button, Card, Disclosure, Textarea } from "@pix-ui/react";
import type { Act, Expense } from "./api.ts";
import { money } from "./rules.ts";
import { firstName, when } from "./words.ts";

const LABEL: Record<Act, string> = { ask: "If you ask", approve: "If you approve", deny: "If you deny" };

export function Review({ expense: e, onAnswer }: { expense: Expense; onAnswer: (act: Act, reason?: string) => void }) {
  const [denying, setDenying] = useState(false);
  const [reason, setReason] = useState("");
  const name = firstName(e);
  const policies = e.decision?.rules ?? [];
  const quotes = Object.values(e.reading?.says ?? {}).filter((s) => s.holds).map((s) => s.quote);

  return (
    <Card headingLevel={3} title={`${e.person}, ${money(e.amount)} at ${e.merchant}`} description={<><code>{e.id}</code>, bought {when(e.days_ago)}{e.people > 1 && `, for ${e.people} people`}{e.nights && `, ${e.nights} nights`}</>}>
      <div className="sides">
        <div className="stack tight">
          <div>
            <h4>Why it came to you</h4>
            <p className="strong">{e.came_back ?? (policies.length ? policies.join(", ") : "No policy covers it")}</p>
            {policies.length > 0 && <p>{e.decision?.why}</p>}
            {!policies.length && !e.came_back && <p>If you expect more like this, a policy can answer them for you.</p>}
          </div>
          <div>
            <h4>{name} says</h4>
            <p>“{e.note}”</p>
          </div>
        </div>
        <div>
          <h4>The receipt</h4>
          {e.receipt
            ? <ul className="receipt">{e.receipt.map((line, i) => <li key={i}>{quotes.includes(line) ? <mark>{line}</mark> : line}</li>)}</ul>
            : <p>None was sent.</p>}
        </div>
      </div>

      {denying ? (
        <form className="stack tight" onSubmit={(event) => { event.preventDefault(); onAnswer("deny", reason.trim()); }}>
          <Textarea autoFocus label={`Why not? ${name} will read this`} hint="Leave it empty to say that it falls outside the policies." value={reason} onChange={setReason} rows={2} maxLength={300} />
          <div className="row">
            <Button type="submit" variant="destructive">{`Deny ${money(e.amount)}`}</Button>
            <Button variant="ghost" onClick={() => setDenying(false)}>Back</Button>
          </div>
        </form>
      ) : (
        <div className="row">
          <Button variant="filled" onClick={() => onAnswer("ask")}>{`Ask ${name}`}</Button>
          <Button variant="outline" onClick={() => onAnswer("approve")}>{`Approve ${money(e.amount)}`}</Button>
          <Button variant="ghost" onClick={() => setDenying(true)}>Deny</Button>
        </div>
      )}

      <Disclosure variant="plain" title={`What ${name} will read`}>
        <dl className="words">
          {(["ask", "approve", "deny"] as const).map((act) => <div key={act}><dt>{LABEL[act]}</dt><dd>{e.messages?.[act]}</dd></div>)}
        </dl>
      </Disclosure>
      {e.facts && <Disclosure variant="plain" title="What the agent found"><Found expense={e} /></Disclosure>}
    </Card>
  );
}

function Found({ expense: e }: { expense: Expense }) {
  const { facts, reading } = e;
  if (!facts || !reading) return null;
  const spent = (fact: string) => money(facts[fact] as number);
  return (
    <dl className="words">
      <div><dt>Category</dt><dd>{reading.category ?? "It couldn't tell"}</dd></div>
      {e.people > 1 && <div><dt>Cost per person</dt><dd>{spent("per_person")}</dd></div>}
      {e.nights && <div><dt>Cost per night</dt><dd>{spent("per_night")}</dd></div>}
      {e.receipt && <div><dt>Total on the receipt</dt><dd>{reading.receipt_total === null ? "It couldn't tell" : money(reading.receipt_total)}</dd></div>}
      <div><dt>{firstName(e)}'s total for 30 days</dt><dd>{spent("last_30_days")}</dd></div>
      {Object.entries(reading.says).map(([id, s]) => (
        <div key={id}><dt>Is it true that {s.text}?</dt><dd>{s.holds ? <>Yes: “{s.quote}”</> : s.holds === false ? "Nothing shows it" : "It couldn't tell"}</dd></div>
      ))}
      <div><dt>Decided with</dt><dd>Version {e.version} of the policies</dd></div>
    </dl>
  );
}
