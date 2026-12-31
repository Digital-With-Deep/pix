import { useEffect, useRef, useState } from "react";
import { Alert, Button, Card, Page, Tabs } from "@pix-ui/react";
import type { Backend, Version } from "./api.ts";
import { Expenses, headline } from "./Expenses.tsx";
import { PolicyPage } from "./PolicyPage.tsx";
import type { Policies } from "./rules.ts";
import { SubmitDialog } from "./SubmitDialog.tsx";
import { useDesk } from "./useDesk.ts";
import { count } from "./words.ts";

export function App({ backend }: { backend: Backend }) {
  const actions = useDesk(backend);
  const { desk, lost, note } = actions;
  const [tab, setTab] = useState("expenses");
  const [submitting, setSubmitting] = useState(false);
  const [versions, setVersions] = useState<Version[]>();
  const [draft, setDraft] = useState<Policies>(); // kept here, so that a look at the expenses doesn't lose it
  const top = useRef<HTMLDivElement>(null);

  // The policies change rarely, so they are read when their number changes.
  const inUse = desk?.version;
  useEffect(() => { if (inUse) void backend.versions().then(setVersions, () => undefined); }, [backend, inUse]);

  if (!desk || !versions)
    return <div className="desk"><Page title={lost ? "The expense agent isn't answering" : "Opening the expense agent"} secondary={lost ? "Nothing went out. This page keeps trying." : ""} maxWidth={1120} padding={20}><Card loading>{null}</Card></Page></div>;

  const { title, summary, ask } = headline(desk);
  const needs = desk.expenses.filter((e) => e.phase === "needs_you").length;
  const work = desk.expenses.some((e) => e.phase === "waiting" || e.phase === "reviewing");
  const leaving = desk.expenses.some((e) => e.phase === "held" || e.phase === "sending");
  const main = !work && !needs && !leaving ? <Button variant="outline" onClick={() => void actions.startOver()}>Start over</Button>
    : !work ? null
    : desk.running ? <Button variant="outline" onClick={() => void actions.pause()}>Pause reviewing</Button>
    : <Button variant={needs ? "outline" : "filled"} onClick={() => void actions.start()}>{ask}</Button>;

  return (
    <div ref={top} tabIndex={-1} className="desk">
      <Page
        title={tab === "expenses" ? <span role="status">{title}</span> : "Expense policies"}
        secondary={tab === "expenses" ? summary : "The agent reads every expense against these. You can change them any time."}
        maxWidth={1120}
        padding={20}
        actions={tab === "expenses" ? <><Button variant="outline" onClick={() => setSubmitting(true)}>Submit an expense</Button>{main}</> : undefined}
        below={<Tabs value={tab} onChange={setTab} tabs={[{ value: "expenses", label: "Expenses", ...(needs && { count: needs }) }, { value: "policies", label: "Policies", dot: Boolean(draft) }]} />}
      >
        {lost && <Alert tone="fault" title="The agent isn't answering">What you see may be out of date. This page keeps trying.</Alert>}
        {note && <Alert tone="neutral" title={note} />}
        {tab === "expenses"
          ? <Expenses desk={desk} policies={versions[0].policies} actions={actions} top={top} onPolicies={() => setTab("policies")} />
          : <PolicyPage backend={backend} versions={versions} mayEdit={desk.may_edit} read={count(desk.expenses.filter((e) => e.facts).length, "expense")}
              draft={draft} setDraft={setDraft} onPublished={() => { setDraft(undefined); void actions.refresh(); }} />}
      </Page>
      <SubmitDialog open={submitting} onClose={() => setSubmitting(false)} running={desk.running} backend={backend} onSent={() => void actions.refresh()} />
    </div>
  );
}
