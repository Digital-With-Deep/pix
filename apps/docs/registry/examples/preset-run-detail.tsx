import * as React from "react";
import { ApprovalCard, Badge, Button, Card, CopyButton, ExecutionTrace, InvariantPanel, Page, Rating, SourcePanel, Tabs } from "@pix-ui/react";

// One run, start to finish: the question, the answer, every step and what is waiting.
// Approving here changes the run's status. Replace the steps and sources with your trace.
export default function RunDetail() {
  const [status, setStatus] = React.useState<"pending" | "approved" | "rejected">("pending");
  const [tab, setTab] = React.useState("steps");
  const [vote, setVote] = React.useState(0);
  const label = { pending: "Waiting for you", approved: "Finished", rejected: "Stopped" }[status];
  return (
    <div style={{ minHeight: 900, background: "var(--bg, #fff)" }}>
      <Page breadcrumb={[{ label: "Runs", href: "#runs" }, { label: "run_8841" }]} title="Refund for a damaged lamp" secondary={<span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><code style={{ font: "500 13px var(--font-mono)" }}>run_8841</code><CopyButton size="sm" text="run_8841" label="Copy the run ID" /></span>}
        meta={<><Badge dot tone={status === "pending" ? "warning" : status === "approved" ? "success" : "neutral"}>{label}</Badge><Badge tone="outline">Support, version 13</Badge><Badge tone="outline">14 s</Badge><Badge tone="outline">$0.038</Badge></>} actions={<Button variant="outline" onClick={() => {}}>Run it again</Button>}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 20 }}>
          <div style={{ flex: "3 1 460px", minWidth: 0, display: "grid", gap: 16 }}>
            <Card>
              <div style={{ display: "grid", gap: 16, fontSize: 15, lineHeight: 1.6, color: "var(--fg1, #18181b)" }}>
                <div><div style={{ fontSize: 13, fontWeight: 600, color: "var(--fg2, #52525b)" }}>Customer</div>The lamp in order 7741 came with a cracked base. Can I get my money back?</div>
                <div><div style={{ fontSize: 13, fontWeight: 600, color: "var(--fg2, #52525b)" }}>Agent</div>I’m sorry about that. The photo shows the crack, and damaged items are covered for 30 days. I’ve asked a colleague to approve the full $84.00.</div>
              </div>
            </Card>
            <ApprovalCard title="Refund $84.00" agent="support" target="ord_7741" reason="Arrived damaged. The photo matches the item." risk="medium" reversible={false} status={status} decidedBy={status === "pending" ? undefined : "Dana Ortiz"} decidedAt={status === "pending" ? undefined : "just now"} changes={[{ field: "Refund", before: "$0.00", after: "$84.00" }]} evidence={["Photo of the base", "Returns policy, section 2"]} onApprove={() => setStatus("approved")} onReject={() => setStatus("rejected")} />
            <Tabs value={tab} onChange={setTab} tabs={[{ value: "steps", label: "Steps", count: 4 }, { value: "checks", label: "Checks", count: 3 }]} />
            {tab === "steps" ? <ExecutionTrace title="Steps" duration="14 s" tokens="3,912 tokens" cost="$0.038" steps={[
              { name: "orders.lookup", args: { order: "7741" }, duration: "210ms", result: '{ "item": "Desk lamp", "paid": "$84.00", "delivered": "Dec 19" }' },
              { name: "image.inspect", args: { file: "base.jpg" }, duration: "1.9s", result: '{ "damage": "crack in base", "matches_item": true }' },
              { name: "policy.search", args: { query: "damaged on arrival" }, duration: "340ms", result: "Section 2: full refund within 30 days, with a photo." },
              { name: "refunds.propose", args: { order: "7741", amount: "84.00" }, duration: "95ms", result: "Held for approval." },
            ]} /> : <InvariantPanel title="Checks on this run" scope="run_8841" note={false} invariants={[{ name: "amount_matches_order", state: "pass", catches: "A refund that isn't what the customer paid." }, { name: "policy_was_cited", state: "pass", catches: "A decision with no rule behind it." }, { name: "person_approved", state: status === "approved" ? "pass" : "not_applicable", catches: "Money sent without a person's yes." }]} />}
          </div>
          <aside aria-label="Evidence and feedback" style={{ flex: "1 1 280px", minWidth: 0, display: "grid", gap: 16 }}>
            <SourcePanel sources={[{ id: "1", title: "Order 7741", type: "ORDER", state: "verified", snippet: "Desk lamp, $84.00, delivered Dec 19" }, { id: "2", title: "Returns policy", type: "POLICY", state: "verified", snippet: "Damaged items are refunded in full within 30 days." }]} />
            <Card title="Was this a good answer?"><Rating label="Was this a good answer?" descriptions={["Wrong", "Mostly wrong", "Needed changes", "Good", "Ready to send"]} value={vote} onChange={setVote} /></Card>
          </aside>
        </div>
      </Page>
    </div>
  );
}
