import * as React from "react";
import { Conversation, Button, CodeEditor } from "@pix-ui/react";
import { A2UISurface, createA2UIProcessor, PIX_CATALOG_ID } from "@pix-ui/a2ui";

// An on-call agent answers in A2UI: a live dashboard, the deploy that lines up with the spike, who is affected,
// then a rollback that waits for approval. Approve it and the agent streams updateDataModel messages, so the same
// surface fills in as the rollback runs. Services, versions and numbers are made up.

const agent = "On-call agent";
const v = "1.0";
const at = (path: string) => ({ "@path": path });
const pct = (path: string) => ({ "@call": "formatString", args: { value: `\${${path}}%` } });

const history = [
  { version: v, createSurface: { surfaceId: "checkout_health", catalogId: PIX_CATALOG_ID,
    dataModel: { errors: [
      { error: "PaymentTimeout", where: "card-tokenizer client", count: 1842, first: "14:07" },
      { error: "UpstreamReset", where: "payments-gateway", count: 211, first: "14:08" },
      { error: "CartLocked", where: "cart-service", count: 36, first: "13:51" },
    ] },
    components: [
      { id: "root", component: "Column", gap: 12, children: ["metrics", "table"] },
      { id: "metrics", component: "Grid", min: 150, children: ["rate", "p95", "orders"] },
      { id: "rate", component: "MetricCard", label: "Checkout error rate", value: "4.8%", delta: "+4.4 pts in 30 min", deltaType: "up", valueTone: "danger" },
      { id: "p95", component: "MetricCard", label: "p95 latency", value: "1.9 s", delta: "+1.3 s", deltaType: "up", valueTone: "warning" },
      { id: "orders", component: "MetricCard", label: "Orders per minute", value: 212, delta: "-38%", deltaType: "down" },
      { id: "table", component: "DataTable", caption: "Top errors, last 30 minutes", searchable: false, rows: at("/errors"),
        columns: [{ key: "error", label: "Error", strong: true }, { key: "where", label: "Where" }, { key: "count", label: "Count", numeric: true }, { key: "first", label: "First seen" }] },
    ] } },
  { version: v, createSurface: { surfaceId: "deploys", catalogId: PIX_CATALOG_ID, components: [
    { id: "root", component: "ToolCall", name: "deploys.list", status: "done", duration: "140 ms",
      input: { service: "checkout-api", since: "13:30" },
      output: [{ version: "api-2026.12.04.3", at: "14:04", change: "New card-tokenizer client, 2 s timeout" }, { version: "api-2026.12.04.2", at: "11:15" }] },
  ] } },
  { version: v, createSurface: { surfaceId: "regions", catalogId: PIX_CATALOG_ID,
    dataModel: { rows: [
      { region: "eu-central", failed: 1520, share: "61%" }, { region: "eu-west", failed: 410, share: "17%" },
      { region: "us-east", failed: 96, share: "4%" }, { region: "ap-south", failed: 52, share: "2%" },
    ] },
    components: [
      { id: "root", component: "Column", gap: 12, children: ["table", "note"] },
      { id: "table", component: "DataTable", caption: "Failed checkouts by region since 14:04", searchable: false, rows: at("/rows"),
        columns: [{ key: "region", label: "Region", strong: true }, { key: "failed", label: "Failed checkouts", numeric: true }, { key: "share", label: "Share of attempts", numeric: true }] },
      { id: "note", component: "Callout", tone: "info", compact: true, title: "About 2,080 customers",
        body: "Counted once each, across all retries. Their carts are saved, so they can try again after a fix." },
    ] } },
  { version: v, createSurface: { surfaceId: "rollback", catalogId: PIX_CATALOG_ID,
    dataModel: { approval: { status: "pending" } },
    components: [
      { id: "root", component: "ApprovalCard", title: "Roll back checkout-api", agent, target: "checkout-api, production",
        summary: "Redeploy api-2026.12.04.2 to every region", risk: "high", reversible: true,
        reason: "92% of checkout errors come from the client added in api-2026.12.04.3, and they started 3 minutes after it shipped.",
        changes: [{ field: "Version", before: "api-2026.12.04.3", after: "api-2026.12.04.2" }, { field: "Card tokenizer timeout", before: "2 s", after: "8 s" }],
        evidence: ["Error dashboard, 14:00 to 14:30", "Deploy log, api-2026.12.04.3"],
        status: at("/approval/status"), approveLabel: "Roll back",
        approveAction: { event: { name: "rollback.approve", userMessage: "Approved the rollback", context: { to: "api-2026.12.04.2" } } },
        rejectAction: { event: { name: "rollback.reject", userMessage: "Hold off on the rollback", context: {} } } },
    ] } },
];

type Turn = { role: "user" | "assistant" | "system"; content?: string; surface?: string; time?: string };

const opening: Turn[] = [
  { role: "user", time: "14:31", content: "Checkout errors are spiking. What's going on?" },
  { role: "assistant", time: "14:31", content: "Here's checkout for the last 30 minutes." },
  { role: "assistant", time: "14:31", surface: "checkout_health" },
  { role: "assistant", time: "14:32", surface: "deploys" },
  { role: "assistant", time: "14:32", content: "The spike started at 14:07, three minutes after `api-2026.12.04.3` shipped. Most errors are `PaymentTimeout` from its new card-tokenizer client, which gives up after 2 seconds." },
  { role: "user", time: "14:33", content: "Who's affected?" },
  { role: "assistant", time: "14:33", surface: "regions" },
  { role: "assistant", time: "14:33", content: "Mostly Europe. Those regions reach the tokenizer in another data centre, so their calls take longer than 2 seconds." },
  { role: "user", time: "14:34", content: "Roll it back." },
  { role: "assistant", time: "14:34", surface: "rollback" },
];

// The rollback's progress surface, then the data updates the agent streams while it runs.
const progressSurface = { version: v, createSurface: { surfaceId: "rollback_progress", catalogId: PIX_CATALOG_ID,
  dataModel: { step: "running", done: 0, rate: 4.8 },
  components: [
    { id: "root", component: "Column", gap: 12, children: ["tool", "metrics"] },
    { id: "tool", component: "ToolCall", name: "deploy.rollback", status: at("/step"), input: { service: "checkout-api", to: "api-2026.12.04.2" } },
    { id: "metrics", component: "Grid", min: 150, children: ["regions", "rate"] },
    { id: "regions", component: "MetricCard", label: "Regions rolled back", value: { "@call": "formatString", args: { value: "${/done} of 4" } } },
    { id: "rate", component: "MetricCard", label: "Checkout error rate", value: pct("/rate") },
  ] } };
const update = (path: string, value: unknown) => ({ version: v, updateDataModel: { surfaceId: "rollback_progress", path, value } });
const stream = [
  [update("/done", 1), update("/rate", 3.9)], [update("/done", 2), update("/rate", 2.1)],
  [update("/done", 3), update("/rate", 1.2)], [update("/done", 4), update("/rate", 0.4), update("/step", "done")],
];

function Thread() {
  const [processor] = React.useState(() => {
    const p = createA2UIProcessor({ catalogIds: [PIX_CATALOG_ID] });
    p.process(history as never);
    return p;
  });
  const [turns, setTurns] = React.useState(opening);
  const [lastAction, setLastAction] = React.useState<string | null>(null);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const onAction = (message: { action: { name: string; userMessage?: string } }) => {
    setLastAction(JSON.stringify(message, null, 2));
    const said: Turn[] = message.action.userMessage ? [{ role: "user", content: message.action.userMessage }] : [];
    if (message.action.name === "rollback.reject") {
      setTurns((t) => [...t, ...said, { role: "assistant", content: "Okay, I won't roll back. Should I raise the tokenizer timeout to 8 seconds instead? It's a config change, so it ships in about a minute." }]);
      return;
    }
    processor.process(progressSurface as never);
    setTurns((t) => [...t, ...said, { role: "system", content: "Rollback started" }, { role: "assistant", surface: "rollback_progress" }]);
    stream.forEach((batch, i) => {
      timers.current.push(setTimeout(() => {
        processor.process(batch as never);
        if (i === stream.length - 1) {
          setTurns((t) => [...t, { role: "assistant", content: "Rolled back in every region, and the error rate is down to **0.4%**, where it was this morning. I opened incident INC-3127 with the timeline above. The tokenizer client needs a longer timeout before it ships again." }]);
        }
      }, 900 * (i + 1)));
    });
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Conversation
        height={640}
        label="Incident conversation"
        messages={turns.map((t, i) => ({
          id: String(i), role: t.role, time: t.time,
          author: t.role === "user" ? "Ravi" : t.role === "assistant" ? agent : undefined,
          content: t.surface ? <A2UISurface processor={processor} surfaceId={t.surface} onAction={onAction as never} /> : t.content,
        }))}
      />
      {lastAction && <CodeEditor readOnly language="json" title="Last action sent to the agent" value={lastAction} maxHeight={220} />}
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
