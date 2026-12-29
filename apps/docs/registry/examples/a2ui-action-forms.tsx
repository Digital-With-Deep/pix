"use client";
import * as React from "react";
import { Conversation, Button, CodeEditor } from "@pix-ui/react";
import { A2UISurface, createA2UIProcessor, PIX_CATALOG_ID } from "@pix-ui/a2ui";

// An assistant that speaks A2UI writes an email and an event as ActionForm components. What the person sends goes back
// as an action message with their values and edits, and the "agent" answers with the outcome. Nothing real is sent.
const v = "1.0";
const at = (path: string) => ({ "@path": path });
const agent = "Assistant";
const set = (surfaceId: string, path: string, value: unknown) => ({ version: v, updateDataModel: { surfaceId, path, value } });

const messages = [
  { version: v, createSurface: { surfaceId: "note", catalogId: PIX_CATALOG_ID, dataModel: { status: "ready" }, components: [
    { id: "root", component: "ActionForm", kind: "email", title: "Tell Theo the visit moved", status: at("/status"), message: at("/message"),
      fields: [
        { name: "to", label: "To", type: "emails", value: ["theo@fernhill.example"], required: true },
        { name: "subject", label: "Subject", value: "Site visit is now Friday at 10", required: true },
        { name: "body", label: "Message", type: "textarea", required: true, value: "Hi Theo,\n\nThe crane is booked until Thursday evening, so let's walk the site on Friday at 10. Hard hats are at the gate.\n\nMaya" },
      ],
      submitAction: { event: { name: "email.send", userMessage: "Send it" } }, undoAction: { event: { name: "email.undo" } }, dismissAction: { event: { name: "email.dismiss" } } },
  ] } },
  { version: v, createSurface: { surfaceId: "visit", catalogId: PIX_CATALOG_ID, dataModel: { status: "ready" }, components: [
    { id: "root", component: "ActionForm", kind: "event", title: "Block the site visit", status: at("/status"), message: at("/message"),
      busy: [{ date: "2027-01-08", title: "Standup", start: "09:30", end: "09:45" }, { date: "2027-01-08", title: "Payroll call", start: "11:00", end: "11:30" }],
      fields: [
        { name: "title", label: "Title", value: "Site visit with Theo", required: true },
        { name: "date", label: "Day", type: "date", value: "2027-01-08", required: true },
        { name: "start", label: "Starts", type: "time", value: "10:00", required: true, half: true },
        { name: "end", label: "Ends", type: "time", value: "11:15", required: true, half: true },
      ],
      submitAction: { event: { name: "event.add", userMessage: "Add it" } }, undoAction: { event: { name: "event.undo" } }, dismissAction: { event: { name: "event.dismiss" } } },
  ] } },
];

type Action = { action: { name: string; surfaceId: string; context: { values?: Record<string, unknown> } } };

function Thread() {
  const [processor] = React.useState(() => { const p = createA2UIProcessor({ catalogIds: [PIX_CATALOG_ID] }); p.process(messages as never); return p; });
  const [last, setLast] = React.useState<string | null>(null);
  const onAction = (message: Action) => {
    setLast(JSON.stringify(message, null, 2));
    const { name, surfaceId, context } = message.action;
    // Where your agent would do the work. Here it waits a moment and reports the outcome.
    const answer = name === "email.send" ? ["done", `To ${(context.values?.to as string[]).join(", ")}`] : name === "event.add" ? ["done", "Friday, January 8"] : name.endsWith(".undo") ? ["ready", ""] : null;
    if (answer) setTimeout(() => processor.process([set(surfaceId, "/status", answer[0]), set(surfaceId, "/message", answer[1])] as never), 900);
  };
  const surface = (id: string) => <A2UISurface processor={processor} surfaceId={id} onAction={onAction as never} />;
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Conversation height={680} label="Moving the site visit" messages={[
        { id: "q", role: "user", author: "Maya", time: "3:15 PM", content: "Move the site visit to Friday at 10 and tell Theo." },
        { id: "a", role: "assistant", author: agent, time: "3:15 PM", content: "Here is the note, and the time on your calendar. The visit runs 15 minutes into the payroll call." },
        { id: "note", role: "assistant", author: agent, content: surface("note") },
        { id: "visit", role: "assistant", author: agent, content: surface("visit") },
      ]} />
      {last && <CodeEditor readOnly language="json" title="Last action sent to the agent" value={last} maxHeight={260} />}
    </div>
  );
}

export default function Example() {
  const [run, setRun] = React.useState(0);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Thread key={run} />
      <div><Button variant="secondary" size="sm" onClick={() => setRun(run + 1)}>Start over</Button></div>
    </div>
  );
}
