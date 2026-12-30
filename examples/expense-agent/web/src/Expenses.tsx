import { useEffect, useRef, useState, type RefObject } from "react";
import { Button, Card, ExecutionSteps, Split } from "@pix-ui/react";
import type { DeskState, Expense } from "./api.ts";
import { Review } from "./Review.tsx";
import { money, type Policies } from "./rules.ts";
import type { useDesk } from "./useDesk.ts";
import { count, DECIDED, firstName, sum } from "./words.ts";

const STEPS = ["Read the receipt and the note", "Look at earlier expenses", "Apply the policies"];
const READER: Record<string, string> = {
  page: "This preview runs in the page, and a keyword stand-in reads the receipts instead of Gemini.",
  "stand-in": "A keyword stand-in reads the receipts. The README says how to use Gemini.",
};

/** The title, the line under it, and the word on the main button. */
export function headline({ expenses }: DeskState) {
  const by = (...phases: Expense["phase"][]) => expenses.filter((e) => phases.includes(e.phase));
  const waiting = by("waiting"), needs = by("needs_you"), leaving = by("held", "sending"), done = by("done");
  const started = waiting.length < expenses.length;
  const alone = [...leaving, ...done].filter((e) => e.by === "agent").length;
  const paid = done.filter((e) => e.act === "approve");
  const title = !started ? `${count(expenses.length, "expense")} waiting`
    : needs.length ? `${count(needs.length, "expense")} ${needs.length === 1 ? "needs" : "need"} you`
    : waiting.length || by("reviewing").length ? "Nothing needs you yet" : `All ${expenses.length} expenses are decided`;
  const summary = !started ? "The agent approves and denies by your policies, and brings you the ones that need a person."
    : [`The agent decided ${alone} of ${expenses.length} alone`, paid.length && `${sum(paid)} is on its way to pay`,
      leaving.length && `${leaving.length} about to go out`, waiting.length && `${waiting.length} not reviewed yet`].filter(Boolean).join(", ") + ".";
  return { title, summary, ask: started ? "Resume reviewing" : "Start the agent" };
}

interface Props { desk: DeskState; policies: Policies; actions: ReturnType<typeof useDesk>; top: RefObject<HTMLDivElement>; onPolicies: () => void }

export function Expenses({ desk, policies, actions, top, onPolicies }: Props) {
  const { expenses, now, me, model } = desk;
  const by = (...phases: Expense["phase"][]) => expenses.filter((e) => phases.includes(e.phase));
  const waiting = by("waiting"), needs = by("needs_you"), decided = by("held", "sending", "done"), reviewing = by("reviewing")[0];
  const [picked, setPicked] = useState("");
  const open = needs.find((e) => e.id === picked) ?? needs[0];

  // An answered card leaves the page, so the keyboard needs somewhere to go: the next one, or the top.
  const card = useRef<HTMLHeadingElement>(null);
  const [moves, setMoves] = useState(0);
  useEffect(() => { if (moves) (card.current ?? top.current)?.focus(); }, [moves, top]);

  const main = (
    <div className="stack">
      {open && (
        <section className="stack">
          <h2 ref={card} tabIndex={-1}>Needs you</h2>
          <Review key={open.id} expense={open} onAnswer={(act, reason) => void actions.answer(open.id, act, reason).then((counted) => { if (counted) setMoves((n) => n + 1); })} />
          {needs.length > 1 && (
            <ul className="list" aria-label="Also waiting for you">
              {needs.filter((e) => e !== open).map((e) => (
                <li key={e.id}>
                  <div><b>{e.person}</b> <code>{e.id}</code><p>{e.came_back ? "It came back to you." : e.decision?.rules.join(", ") || "No policy covers it"}</p></div>
                  <div className="end"><span className="num">{money(e.amount)}</span><Button variant="outline" size="sm" onClick={() => { setPicked(e.id); setMoves((n) => n + 1); }}>{`Open ${firstName(e)}'s`}</Button></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {decided.length > 0 && (
        <section>
          <h2>Decided</h2>
          <ul className="list">
            {decided.map((e) => <Decided key={e.id} expense={e} now={now} me={me} onStop={() => void actions.stop(e.id)} onLookAgain={() => { setPicked(e.id); void actions.lookAgain(e.id).then((counted) => { if (counted) setMoves((n) => n + 1); }); }} />)}
          </ul>
        </section>
      )}

      {waiting.length > 0 && (
        <section>
          <h2>Not reviewed yet</h2>
          <ul className="list">
            {waiting.map((e) => <li key={e.id}><div><b>{e.person}</b> <code>{e.id}</code><p>{e.merchant}. “{e.note}”</p></div><span className="num">{money(e.amount)}</span></li>)}
          </ul>
        </section>
      )}
    </div>
  );

  const of = (outcome: string) => policies.rules.filter((r) => r.outcome === outcome).length;
  const aside = (
    <div className="stack">
      <ExecutionSteps
        label="What the agent does with each expense"
        title={reviewing ? `Reviewing ${reviewing.person}, ${reviewing.id}` : waiting.length ? "What it does with each expense" : "Every expense is reviewed"}
        steps={STEPS.map((label) => {
          const detail = reviewing?.steps.find((s) => s.label === label)?.detail;
          return { id: label, label, detail, status: detail || (!waiting.length && !reviewing) ? "done" as const : reviewing ? "running" as const : "pending" as const };
        })}
      />
      <Card headingLevel={2} title="The policies it follows">
        <div className="stack tight">
          <ul className="rules">
            <li>{of("deny")} that deny</li>
            <li>{of("ask")} that ask a person</li>
            <li>{of("approve")} that approve</li>
          </ul>
          <p>What none of them covers comes to you.</p>
          <div><Button variant="outline" size="sm" onClick={onPolicies}>See and change them</Button></div>
        </div>
      </Card>
      <p className="quiet">Sample data, and no real money moves. {READER[model] ?? <>The receipts are read by <code>{model}</code>.</>}</p>
    </div>
  );
  return <Split side={320} gap={24} main={main} aside={aside} />;
}

const LEAVES = { approve: "Payment goes out", deny: "The no goes out", ask: "The question goes out" };
const STOP = { approve: "payment", deny: "no", ask: "question" };

function Decided({ expense: e, now, me, onStop, onLookAgain }: { expense: Expense; now: number; me: string; onStop: () => void; onLookAgain: () => void }) {
  const act = e.act ?? "ask";
  const left = Math.max(0, Math.ceil((e.leaves_at ?? 0) - now));
  const who = e.by === "agent" ? `by “${e.decision?.rules.join("”, “")}”` : `by ${e.by === me ? "you" : e.by}`;
  return (
    <li>
      <div>
        <b>{e.person}</b> <code>{e.id}</code>
        <p><span className={act === "approve" ? "yes" : "said"}>{DECIDED[act]}</span> {who}. {e.merchant}. {e.remark}</p>
      </div>
      <div className="end">
        <span className="num">{money(e.amount)}</span>
        {e.phase === "held" && <><span className="quiet">{LEAVES[act]} in {left} s</span><Button variant="outline" size="sm" onClick={onStop}>{`Stop ${firstName(e)}'s ${STOP[act]}`}</Button></>}
        {e.phase === "done" && act === "deny" && <Button variant="ghost" size="sm" onClick={onLookAgain}>{`Look at ${firstName(e)}'s again`}</Button>}
      </div>
    </li>
  );
}
