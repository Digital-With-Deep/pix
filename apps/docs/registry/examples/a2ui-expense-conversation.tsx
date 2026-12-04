import * as React from "react";
import { Conversation, Button, CodeEditor } from "@pix-ui/react";
import { A2UISurface, createA2UIProcessor, PIX_CATALOG_ID } from "@pix-ui/a2ui";

// An expenses agent answers in A2UI: it finds the receipt, sends a form, checks policy and asks before it submits.
// Each agent turn is a surface built from the JSON messages below. Approve or reject the last card: the action
// message goes back to the "agent", which answers with more A2UI. Every name and amount is made up.

const agent = "Expenses agent";
const v = "1.0";
const at = (path: string) => ({ "@path": path });
const required = (path: string) => ({ "@call": "required", args: { value: at(path) } });

const projects = [
  ["FAB-204", "Fabrikam renewal"], ["FAB-211", "Fabrikam data migration"], ["CON-118", "Contoso onboarding"],
  ["CON-120", "Contoso support retainer"], ["NWD-031", "Northwind pricing study"], ["NWD-044", "Northwind field audit"],
  ["ADV-007", "Adventure Works pilot"], ["ADV-009", "Adventure Works rollout"], ["WWI-302", "Wide World Importers RFP"],
  ["TSP-015", "Tailspin Toys analytics"], ["INT-001", "Internal: sales kickoff"], ["INT-004", "Internal: hiring"],
].map(([value, name]) => ({ value, label: `${value} ${name}` }));

// Everything the agent has sent before the reader arrives, oldest first.
const history = [
  { version: v, createSurface: { surfaceId: "receipt_search", catalogId: PIX_CATALOG_ID, components: [
    { id: "root", component: "ToolCall", name: "receipts.find", status: "done", duration: "620 ms",
      input: { merchant: "Harbor Grill", on: "2026-12-01" }, output: { found: 1, source: "email receipt", total: 186.4, guests: 3 } },
  ] } },
  { version: v, createSurface: { surfaceId: "expense_form", catalogId: PIX_CATALOG_ID,
    dataModel: { form: { merchant: "Harbor Grill", amount: "186.40", date: "2026-12-01", category: ["meals_clients"], project: ["FAB-204"],
      attendees: "Me, plus 3 guests from Fabrikam", billable: true }, submitted: true },
    components: [
      { id: "root", component: "Card", child: "body" },
      { id: "body", component: "Column", gap: 12, children: ["title", "row1", "row2", "project", "attendees", "billable", "submit"] },
      { id: "title", component: "Text", variant: "heading", text: "New expense" },
      { id: "row1", component: "Row", gap: 12, children: ["merchant", "amount"] },
      { id: "merchant", component: "TextField", label: "Merchant", value: at("/form/merchant"),
        "@checks": [{ condition: required("/form/merchant"), message: "Enter the merchant" }] },
      { id: "amount", component: "TextField", label: "Amount (USD)", variant: "number", value: at("/form/amount"),
        "@checks": [{ condition: required("/form/amount"), message: "Enter the amount" }] },
      { id: "row2", component: "Row", gap: 12, children: ["date", "category"] },
      { id: "date", component: "DateTimeInput", label: "Date", enableDate: true, max: "2026-12-04", value: at("/form/date") },
      { id: "category", component: "ChoicePicker", label: "Category", displayStyle: "dropdown", value: at("/form/category"),
        options: [{ value: "meals_clients", label: "Meals with clients" }, { value: "meals_team", label: "Team meals" },
          { value: "travel", label: "Travel" }, { value: "software", label: "Software" }] },
      { id: "project", component: "ChoicePicker", label: "Project", filterable: true, options: projects, value: at("/form/project"),
        "@checks": [{ condition: required("/form/project"), message: "Pick a project" }] },
      { id: "attendees", component: "TextField", label: "Who attended", variant: "longText", value: at("/form/attendees") },
      { id: "billable", component: "CheckBox", label: "Bill this to the client", value: at("/form/billable") },
      { id: "submit", component: "Button", label: "Submit expense", disabled: at("/submitted"),
        action: { event: { name: "expense.submit", userMessage: "Submitted the expense",
          context: { amount: at("/form/amount"), project: at("/form/project"), category: at("/form/category") } } } },
    ] } },
  { version: v, createSurface: { surfaceId: "policy_check", catalogId: PIX_CATALOG_ID, components: [
    { id: "root", component: "Column", gap: 12, children: ["tool", "metrics", "note"] },
    { id: "tool", component: "ToolCall", name: "policy.check_expense", status: "done", duration: "180 ms",
      input: { category: "meals_clients", amount: 186.4, people: 4 }, output: { limit_per_person: 50, internal_guests_count: false, over_by: 36.4 } },
    { id: "metrics", component: "Grid", min: 150, children: ["spent", "limit", "over"] },
    { id: "spent", component: "MetricCard", label: "Spent", value: { "@call": "formatCurrency", args: { value: 186.4, currency: "USD" } } },
    { id: "limit", component: "MetricCard", label: "Policy limit", value: { "@call": "formatCurrency", args: { value: 150, currency: "USD" } }, hint: "3 guests at $50" },
    { id: "over", component: "MetricCard", label: "Over by", value: { "@call": "formatCurrency", args: { value: 36.4, currency: "USD" } }, valueTone: "warning" },
    { id: "note", component: "Callout", tone: "warn", compact: true, title: "Needs an exception",
      body: "Client meals are capped at $50 per guest. You don't count as a guest." },
  ] } },
  { version: v, createSurface: { surfaceId: "submit_report", catalogId: PIX_CATALOG_ID,
    dataModel: { report: { id: "ER-1184", approver: "Maya Patel" }, approval: { status: "pending" } },
    components: [
      { id: "root", component: "ApprovalCard", title: "Submit with an exception request", agent,
        summary: "Send report ER-1184 to Maya Patel with your note", target: at("/report/id"), risk: "low", reversible: true,
        reason: "The dinner is $36.40 over the client meals limit. Maya approves exceptions for the Fabrikam account.",
        changes: [
          { field: "Report", before: "Draft", after: "Submitted to Maya Patel" },
          { field: "Exception note", before: "", after: "Renewal dinner ran long; agreed scope for 2027." },
        ],
        evidence: ["Receipt, Harbor Grill, Dec 1", "Policy 4.2 Client meals"],
        status: at("/approval/status"),
        approveLabel: "Submit report",
        approveAction: { event: { name: "report.submit", userMessage: "Approved. Submit it.", context: { report: at("/report/id") } } },
        rejectAction: { event: { name: "report.hold", userMessage: "Don't submit it yet.", context: { report: at("/report/id") } } } },
    ] } },
];

// What the agent sends back for each action.
const replies: Record<string, { messages: object[]; turns: Turn[] }> = {
  "report.submit": {
    messages: [
      { version: v, updateDataModel: { surfaceId: "submit_report", path: "/approval/status", value: "approved" } },
      { version: v, createSurface: { surfaceId: "report_status", catalogId: PIX_CATALOG_ID,
        dataModel: { lines: [{ item: "Harbor Grill, client dinner", project: "FAB-204", amount: "$186.40", flag: "Exception" }] },
        components: [
          { id: "root", component: "Column", gap: 12, children: ["head", "table"] },
          { id: "head", component: "Row", gap: 8, align: "center", children: ["name", "badge"] },
          { id: "name", component: "Text", variant: "label", text: "ER-1184" },
          { id: "badge", component: "Badge", text: "Waiting on Maya", tone: "warning", dot: true },
          { id: "table", component: "DataTable", searchable: false, rows: at("/lines"),
            columns: [{ key: "item", label: "Item" }, { key: "project", label: "Project" }, { key: "amount", label: "Amount", numeric: true }, { key: "flag", label: "Flag" }] },
        ] } },
    ],
    turns: [
      { role: "system", content: "Report ER-1184 sent to Maya Patel" },
      { role: "assistant", surface: "report_status" },
      { role: "assistant", content: "Submitted. Maya usually decides within a day, and I'll tell you when she does. If she declines the exception, I'll split the $36.40 off as personal so the rest still gets paid." },
    ],
  },
  "report.hold": {
    messages: [{ version: v, updateDataModel: { surfaceId: "submit_report", path: "/approval/status", value: "rejected" } }],
    turns: [{ role: "assistant", content: "Okay, I've kept ER-1184 as a draft. Should I split the $36.40 off as personal instead, so it needs no exception?" }],
  },
};

type Turn = { role: "user" | "assistant" | "system"; content?: string; surface?: string; time?: string };

const opening: Turn[] = [
  { role: "user", time: "17:20", content: "File my client dinner from Tuesday, Harbor Grill with the Fabrikam team." },
  { role: "assistant", time: "17:20", surface: "receipt_search" },
  { role: "assistant", time: "17:20", content: "I found the receipt in your inbox and filled in the form from it. Pick the project and submit." },
  { role: "assistant", time: "17:20", surface: "expense_form" },
  { role: "user", time: "17:22", content: "Submitted the expense" },
  { role: "assistant", time: "17:22", surface: "policy_check" },
  { role: "assistant", time: "17:22", content: "It's **$36.40 over** the client meals limit. You can split the overage off as personal, or ask Maya Patel for an exception." },
  { role: "user", time: "17:24", content: "Ask Maya. The renewal dinner ran long because we agreed the 2027 scope." },
  { role: "assistant", time: "17:24", content: "I've added that as your note. Here's what I'll send." },
  { role: "assistant", time: "17:24", surface: "submit_report" },
];

function useConversation() {
  const [processor] = React.useState(() => {
    const p = createA2UIProcessor({ catalogIds: [PIX_CATALOG_ID] });
    p.process(history as never);
    return p;
  });
  const [turns, setTurns] = React.useState(opening);
  const [lastAction, setLastAction] = React.useState<string | null>(null);
  const onAction = (message: { action: { name: string; userMessage?: string } }) => {
    setLastAction(JSON.stringify(message, null, 2));
    const reply = replies[message.action.name];
    if (!reply) return;
    processor.process(reply.messages as never);
    const said: Turn[] = message.action.userMessage ? [{ role: "user", content: message.action.userMessage }] : [];
    setTurns((t) => [...t, ...said, ...reply.turns]);
  };
  return { processor, turns, lastAction, onAction };
}

function Thread() {
  const { processor, turns, lastAction, onAction } = useConversation();
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Conversation
        height={640}
        label="Expense conversation"
        messages={turns.map((t, i) => ({
          id: String(i), role: t.role, time: t.time,
          author: t.role === "user" ? "Alex" : t.role === "assistant" ? agent : undefined,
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
