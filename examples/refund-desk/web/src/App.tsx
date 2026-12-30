import { useEffect, useRef, useState } from "react";
import { Alert, Button, Card, Disclosure, ExecutionSteps, Page, Slider, Split } from "@pix-ui/react";
import { Case } from "./Case.tsx";
import type { Backend, Item } from "./desk.ts";
import { useDesk } from "./useDesk.ts";
import { count, firstName, money, sum } from "./words.ts";

/** Open cases shown at once. The rest wait as rows. */
const OPEN_CASES = 4;
const STEPS = ["Read the order and its payments", "Ask the courier", "Count earlier refunds"];
const rules = (hold: number) => [
  "Refund when the store's records back up the customer.",
  "Offer store credit once the 30 days to return are over.",
  "Bring you anything the records don't settle, and anyone with three refunds in 60 days.",
  `Hold every refund and reply for ${hold} seconds, so you can stop it.`,
  "When the payment provider doesn't answer, look before trying again.",
];
const READER: Record<string, string> = {
  recording: "This page plays back a recording of the agent.",
  "stand-in": "A keyword stand-in reads the messages. The README says how to use Gemini.",
};

export function App({ backend }: { backend: Backend }) {
  const { desk, lost, note, decide, setLimit, start, pause, startOver, stop } = useDesk(backend);
  const cases = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const { items = [], running = false, limit = 100, now = 0, hold_seconds = 30, model = "" } = desk ?? {};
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
  const [answers, setAnswers] = useState(0);
  useEffect(() => {
    if (answers) (cases.current ?? top.current)?.focus();
  }, [answers]);

  const main = (
    <div className="stack">
      {needs.length > 0 && (
        <section className="stack">
          <h2 ref={cases} tabIndex={-1}>Needs you</h2>
          {needs.slice(0, OPEN_CASES).map((item) => (
            <Case key={item.order} item={item}
              onDecide={(act, reason) => void decide(item.order, act, reason).then((counted) => { if (counted) setAnswers((n) => n + 1); })} />
          ))}
          {needs.length > OPEN_CASES && (
            <ul className="list" aria-label="Next in line">
              {needs.slice(OPEN_CASES).map((r) => <li key={r.order}><div><b>{r.customer}</b><p>“{r.says}”</p></div><span className="num">{money(r.amount ?? 0)}</span></li>)}
            </ul>
          )}
        </section>
      )}

      {handled.length > 0 && (
        <section>
          <h2>Answered</h2>
          <ul className="list">{handled.map((item) => <Handled key={item.order} item={item} now={now} me={desk?.me} onStop={() => void stop(item.order)} />)}</ul>
        </section>
      )}

      {waiting.length > 0 && (
        <section>
          <h2>{started ? "Not checked yet" : "Requests"}</h2>
          <ul className="list">
            {waiting.map((r) => <li key={r.order}><div><b>{r.customer}</b> <code>{r.order}</code><p>“{r.says}”</p></div></li>)}
          </ul>
        </section>
      )}
    </div>
  );

  const checked = items.filter((i) => i.kind);
  const alone = checked.filter((i) => i.kind === "reply" || (i.kind === "refund" && i.amount! <= limit)).length;
  const aside = (
    <div className="stack">
      <ExecutionSteps
        label="What the agent does with each request"
        title={checking ? `Checking ${checking.customer}, order ${checking.order}` : waiting.length ? "What it does with each request" : "Every request is checked"}
        steps={STEPS.map((label) => {
          const detail = checking?.steps.find((s) => s.label === label)?.detail;
          return { id: label, label, detail, status: detail || (!waiting.length && !checking) ? "done" as const : checking ? "running" as const : "pending" as const };
        })}
      />
      <Card headingLevel={2} title="How far it may go alone">
        <div className="limit">
          <Slider label="Refunds up to" min={0} max={200} step={10} value={limit} onChange={setLimit} formatValue={(v) => `$${v}`} />
          {checked.length > 0 && <p aria-live="polite"><b>{`At $${limit}, it settles ${alone} of the ${checked.length} checked so far without you.`}</b></p>}
          <p>{waiting.length > 0 ? "A change counts for requests it hasn't checked yet. " : ""}Doubtful ones come to you at any limit.</p>
          <Disclosure variant="plain" title="The rules it follows"><ul className="rules">{rules(hold_seconds).map((rule) => <li key={rule}>{rule}</li>)}</ul></Disclosure>
        </div>
      </Card>
      <p className="quiet">Sample data, and no real money moves. {READER[model] ?? <>The messages are read by <code>{model}</code>.</>}</p>
    </div>
  );

  if (!desk)
    return <div className="desk"><Page title={lost ? "The refund desk isn't answering" : "Opening the refund desk"} secondary={lost ? "Nothing was sent. This page keeps trying." : ""} maxWidth={1120} padding={20}><Card loading>{null}</Card></Page></div>;

  return (
    <div ref={top} tabIndex={-1} className="desk">
      <Page
        title={<span role="status">{title}</span>}
        secondary={summary}
        maxWidth={1120}
        padding={20}
        actions={
          finished && !leaving.length ? <Button variant="outline" onClick={() => void startOver()}>Start over</Button>
          : running && (waiting.length || checking) ? <Button variant="outline" onClick={() => void pause()}>Pause checking</Button>
          : waiting.length ? <Button variant={needs.length ? "outline" : "filled"} onClick={() => void start()}>{started ? "Resume checking" : "Start the agent"}</Button>
          : undefined
        }
      >
        {lost && <Alert tone="fault" title="The desk isn't answering">What you see may be out of date. This page keeps trying.</Alert>}
        {note && <Alert tone="neutral" title={note} />}
        <Split side={320} gap={24} main={main} aside={aside} />
      </Page>
    </div>
  );
}

const DONE = { refund: "Refunded", reply: "Replied", ask: "Waiting for an answer", decline: "Not refunded" };
const LEAVING = { refund: "Refund", reply: "Reply", ask: "Message", decline: "Reply" };

function Handled({ item, now, me, onStop }: { item: Item; now: number; me?: string; onStop: () => void }) {
  const { phase, by, note, leaves_at } = item;
  const act = item.act ?? "refund";
  const left = Math.max(0, Math.ceil((leaves_at ?? 0) - now));
  return (
    <li>
      <div>
        <b>{item.customer}</b> <code>{item.order}</code>
        <p>
          {phase === "done" ? <span className={act === "refund" ? "sent" : undefined}>{DONE[act]}</span>
            : phase === "sending" ? "Sending the refund" : `${LEAVING[act]} leaves in ${left} s`}
          {by === "agent" ? ". " : `, by ${by === me ? "you" : by}. `}{note}
        </p>
      </div>
      <div className="end">
        {act === "refund" && <span className="num">{money(item.amount ?? 0)}</span>}
        {phase === "held" && <Button variant="outline" size="sm" onClick={onStop}>{`Stop ${firstName(item)}'s ${act === "refund" ? "refund" : "message"}`}</Button>}
      </div>
    </li>
  );
}
