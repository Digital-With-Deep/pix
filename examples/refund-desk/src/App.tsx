import { useEffect, useRef } from "react";
import { Button, Card, Disclosure, ExecutionSteps, Page, Slider, Split } from "@pix-ui/react";
import { firstName, money } from "./agent.ts";
import { REQUESTS } from "./data.ts";
import { Case } from "./Case.tsx";
import { HOLD_SECONDS, settledAlone, useDesk, type Item } from "./useDesk.ts";

/** Open cases shown at once. The rest wait as rows. */
const OPEN_CASES = 4;
const STEPS = ["Read the order and its payments", "Ask the courier", "Count earlier refunds"];
const RULES = [
  "Refund when the store's records back up the customer.",
  "Offer store credit once the 30 days to return are over.",
  "Bring you anything the records don't settle, and anyone with three refunds in 60 days.",
  `Hold every refund and reply for ${HOLD_SECONDS} seconds, so you can stop it.`,
  "When the payment provider doesn't answer, look before trying again.",
];

const sum = (items: Item[]) => money(items.reduce((total, i) => total + i.request.amount, 0));
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function App() {
  const desk = useDesk();
  const { items, running, limit, now } = desk;
  const cases = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const by = (...phases: Item["phase"][]) => items.filter((i) => phases.includes(i.phase));
  const waiting = by("waiting"), needs = by("needs_you"), leaving = by("held", "sending"), checking = by("checking")[0];
  const handled = by("held", "sending", "done");
  const refunded = by("done").filter((i) => i.act === "refund");
  const started = waiting.length < items.length;
  const finished = !waiting.length && !checking && !needs.length;

  const title = !started ? `${count(items.length, "refund request")} waiting`
    : needs.length ? `${count(needs.length, "refund")} ${needs.length === 1 ? "needs" : "need"} you`
    : finished ? `All ${items.length} requests are answered` : "Nothing needs you yet";
  const summary = !started ? "The agent settles what the store's records back up, and brings you the rest."
    : [`${handled.length} of ${items.length} answered`, refunded.length && `${sum(refunded)} refunded`,
      leaving.length && `${leaving.length} about to go out`, waiting.length && `${waiting.length} not checked yet`].filter(Boolean).join(", ") + ".";

  // A decided card leaves the page, so the keyboard needs somewhere to go: the next one, or the top.
  const decided = useRef(false);
  useEffect(() => {
    if (!decided.current) return;
    decided.current = false;
    (cases.current ?? top.current)?.focus();
  });

  const main = (
    <div className="stack">
      {needs.length > 0 && (
        <section className="stack">
          <h2 ref={cases} tabIndex={-1}>Needs you</h2>
          {needs.slice(0, OPEN_CASES).map((item) => (
            <Case key={item.request.order} item={item} limit={limit}
              onDecide={(act, reason) => { if (desk.decide(item.request.order, act, reason)) decided.current = true; }} />
          ))}
          {needs.length > OPEN_CASES && (
            <ul className="list" aria-label="Next in line">
              {needs.slice(OPEN_CASES).map(({ request: r }) => <li key={r.order}><div><b>{r.customer}</b><p>“{r.says}”</p></div><span className="num">{money(r.amount)}</span></li>)}
            </ul>
          )}
        </section>
      )}

      {handled.length > 0 && (
        <section>
          <h2>Answered</h2>
          <ul className="list">{handled.map((item) => <Handled key={item.request.order} item={item} now={now} onStop={() => desk.stop(item.request.order)} />)}</ul>
        </section>
      )}

      {waiting.length > 0 && (
        <section>
          <h2>{started ? "Not checked yet" : "Requests"}</h2>
          <ul className="list">
            {waiting.map(({ request: r }) => (
              <li key={r.order}><div><b>{r.customer}</b> <code>{r.order}</code><p>“{r.says}”</p></div><span className="num">{money(r.amount)}</span></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );

  const alone = settledAlone(limit);
  const aside = (
    <div className="stack">
      <ExecutionSteps
        label="What the agent does with each request"
        title={checking ? `Checking ${checking.request.customer}, order ${checking.request.order}` : waiting.length ? "What it does with each request" : "Every request is checked"}
        steps={STEPS.map((label) => {
          const step = desk.steps.find((s) => s.label === label);
          return { id: label, label, detail: step?.detail, status: step?.detail || (!waiting.length && !checking) ? "done" as const : step ? "running" as const : "pending" as const };
        })}
      />
      <Card headingLevel={2} title="How far it may go alone">
        <Slider label="Refunds up to" min={0} max={200} step={10} value={limit} onChange={desk.setLimit} formatValue={(v) => `$${v}`} />
        <p aria-live="polite"><b>{`At $${limit}, it settles ${alone} of these ${REQUESTS.length} alone and brings you ${REQUESTS.length - alone}.`}</b></p>
        <p>{started && waiting.length > 0 ? "A change counts for requests it hasn't checked yet. " : ""}Doubtful ones come to you at any limit.</p>
        <Disclosure variant="plain" title="The rules it follows"><ul className="rules">{RULES.map((rule) => <li key={rule}>{rule}</li>)}</ul></Disclosure>
      </Card>
      <p className="quiet">Sample data. No real money moves, and nothing leaves your browser.</p>
    </div>
  );

  return (
    <div ref={top} tabIndex={-1} className="desk">
      <Page
        title={<span role="status">{title}</span>}
        secondary={summary}
        maxWidth={1120}
        padding={20}
        actions={
          finished && !leaving.length ? <Button variant="outline" onClick={desk.startOver}>Start over</Button>
          : running ? <Button variant="outline" onClick={() => desk.setRunning(false)}>Pause checking</Button>
          : waiting.length ? <Button variant={needs.length ? "outline" : "filled"} onClick={() => desk.setRunning(true)}>{started ? "Resume checking" : "Start the agent"}</Button>
          : undefined
        }
      >
        <Split side={320} gap={24} main={main} aside={aside} />
      </Page>
    </div>
  );
}

const DONE = { refund: "Refunded", reply: "Replied", ask: "Waiting for an answer", decline: "Not refunded" };
const LEAVING = { refund: "Refund", reply: "Reply", ask: "Message", decline: "Reply" };

function Handled({ item, now, onStop }: { item: Item; now: number; onStop: () => void }) {
  const { request: r, phase, act = "refund", by, note, leavesAt = 0 } = item;
  const left = Math.max(0, Math.ceil((leavesAt - now) / 1000));
  return (
    <li>
      <div>
        <b>{r.customer}</b> <code>{r.order}</code>
        <p>
          {phase === "done" ? <span className={act === "refund" ? "sent" : undefined}>{DONE[act]}</span>
            : phase === "sending" ? "Sending the refund" : `${LEAVING[act]} leaves in ${left} s`}
          {by === "you" ? ", by you. " : ". "}{note}
        </p>
      </div>
      <div className="end">
        {act === "refund" && <span className="num">{money(r.amount)}</span>}
        {phase === "held" && <Button variant="outline" size="sm" onClick={onStop}>{`Stop ${firstName(r)}'s ${act === "refund" ? "refund" : "message"}`}</Button>}
      </div>
    </li>
  );
}
