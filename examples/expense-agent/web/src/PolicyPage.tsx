// The policies in plain words. Changes collect in a draft, which shows what it would decide before anyone puts it in use.
import { useEffect, useRef, useState } from "react";
import { Alert, Button, Card } from "@pix-ui/react";
import type { Backend, Trial, Version } from "./api.ts";
import { RuleEditor } from "./RuleEditor.tsx";
import { changes, money, sentence, upper, type Outcome, type Policies, type Rule } from "./rules.ts";
import { count, WOULD } from "./words.ts";

const SECTIONS: { outcome: Outcome; title: string; about: string; add: string }[] = [
  { outcome: "deny", title: "Deny when", about: "The employee reads the reason, and can ask for another look.", add: "Add a reason to deny" },
  { outcome: "ask", title: "Ask a person when", about: "It waits for you, with the receipt beside it.", add: "Add a reason to ask" },
  { outcome: "approve", title: "Approve when", about: "Only when nothing above fits.", add: "Add something to approve" },
];

interface Props {
  backend: Backend; versions: Version[]; mayEdit: boolean;
  /** How many expenses there are to try a draft on, in words. */
  read: string;
  draft?: Policies; setDraft: (draft?: Policies) => void; onPublished: () => void;
}

export function PolicyPage({ backend, versions, mayEdit, read, draft, setDraft, onPublished }: Props) {
  const current = versions[0];
  const shown = draft ?? current.policies;
  const what = draft ? changes(current.policies, draft) : "";
  const [editing, setEditing] = useState<{ rule: Rule; isNew: boolean }>();
  const [trial, setTrial] = useState<Trial>();
  const [problem, setProblem] = useState("");
  const [said, setSaid] = useState("");
  const status = useRef<HTMLDivElement>(null);

  // `read` is here so that the answer stays right while the agent reads more expenses.
  useEffect(() => {
    if (!draft) return setTrial(undefined);
    let on = true;
    backend.tryOut(draft).then((t) => { if (on) { setTrial(t); setProblem(""); } }, (e: Error) => { if (on) setProblem(e.message || "The draft couldn't be tried."); });
    return () => { on = false; };
  }, [backend, draft, read]);

  function change(next: Policies) {
    setSaid("");
    setDraft(changes(current.policies, next) ? next : undefined);
    setEditing(undefined);
    // The dialog gives the focus back to its button first. Then the draft gets it, which brings it into view on a phone.
    setTimeout(() => status.current?.focus());
  }
  async function publish() {
    try {
      if (await backend.publish(current.version, draft!)) { setSaid(`Version ${current.version + 1} is in use.`); onPublished(); }
      else setProblem("Someone else changed the policies while you were editing. Reload the page to see theirs.");
    } catch (e) { setProblem((e as Error).message || "That didn't go through. Try it again."); }
    status.current?.focus();
  }

  const main = (
    <div className="stack wide">
      {SECTIONS.map(({ outcome, title, about, add }) => (
        <section key={outcome} aria-labelledby={`when-${outcome}`}>
          <h2 id={`when-${outcome}`}>{title}</h2>
          <p>{about}</p>
          <ul className="list">
            {shown.rules.filter((r) => r.outcome === outcome).map((rule) => {
              const was = current.policies.rules.find((r) => r.id === rule.id);
              const fresh = draft && (!was || changes({ ...current.policies, rules: [was] }, { ...draft, rules: [rule] }));
              return (
                <li key={rule.id}>
                  <div><b>{rule.name}</b>{fresh && <span className="new">{was ? "Changed" : "New"}</span>}<p>{upper(sentence(shown, rule))}.</p></div>
                  {mayEdit && <div className="end"><Button variant="outline" size="sm" onClick={() => setEditing({ rule, isNew: false })}>Change<span className="hidden"> {rule.name}</span></Button></div>}
                </li>
              );
            })}
          </ul>
          {mayEdit && <Button variant="outline" size="sm" onClick={() => setEditing({ rule: { id: "", name: "", outcome, tell: "", when: [{ fact: "amount", op: outcome === "approve" ? "up_to" : "over", value: 100 }] }, isNew: true })}>{add}</Button>}
        </section>
      ))}
      <p>What none of these cover goes to a person. So does an expense when the agent can't tell something that a policy needs.</p>
    </div>
  );

  const aside = (
    <div className="stack beside">
      <div className="stack draft" ref={status} tabIndex={-1}>
        {problem && <Alert tone="fault" title={problem} />}
        {said && !draft && <Alert tone="truth" title={said}>It counts for every expense that the agent reviews from now on.</Alert>}
        {draft && (
          <Card headingLevel={2} title="Your changes aren't in use yet" description={what}
            footer={<div className="row flush"><Button variant="filled" onClick={() => void publish()}>{`Put version ${current.version + 1} in use`}</Button><Button variant="ghost" onClick={() => setDraft(undefined)}>Drop them</Button></div>}>
            <div className="stack tight" aria-live="polite">{trial && <WouldChange trial={trial} read={read} />}</div>
          </Card>
        )}
        {!mayEdit && <Alert tone="neutral" title="You can read the policies, but not change them">Ask a policy editor when one needs a change.</Alert>}
      </div>
      <Card headingLevel={2} title="Versions">
        <ul className="list first">
          {versions.map((v) => (
            <li key={v.version}>
              <div><b>Version {v.version}</b>{v === current && <span className="new on">In use</span>}<p>{v.what}</p><p className="quiet">By {v.by}, {new Date(v.at * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p></div>
              {mayEdit && v !== current && <div className="end"><Button variant="ghost" size="sm" onClick={() => change(v.policies)}>{`Go back to version ${v.version}`}</Button></div>}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );

  return (
    <>
      <div className="policies">{main}{aside}</div>
      {editing && <RuleEditor {...editing} policies={shown} onSave={change} onClose={() => setEditing(undefined)} />}
    </>
  );
}

function WouldChange({ trial, read }: { trial: Trial; read: string }) {
  if (!trial.read) return <p>Start the agent first, and this shows which of its decisions would come out differently.</p>;
  return (
    <>
      <p><b>{trial.moved.length ? `${trial.moved.length} of the ${read} it has read would come out differently.` : `The ${read} it has read would come out the same.`}</b></p>
      {trial.moved.length > 0 && (
        <ul className="list first">
          {trial.moved.map((m) => (
            <li key={m.id}><div><b>{m.person}</b>, {m.merchant}<p>{WOULD[m.before]} <span aria-hidden="true">→</span><span className="hidden">, then</span> <b>{WOULD[m.after]}</b></p></div><span className="num">{money(m.amount)}</span></li>
          ))}
        </ul>
      )}
      {trial.unread.length > 0 && <p>{count(trial.unread.length, "expense")} can't be told, because the agent hasn't read them for this. It does so from the next one on.</p>}
      {trial.warnings.map((w) => <p key={w} className="warn">{w} Add a limit to be safe.</p>)}
    </>
  );
}
