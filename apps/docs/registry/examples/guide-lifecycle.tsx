"use client";
import * as React from "react";
import { ActionHistory, ApprovalCard, ExecutionSteps, PlanView, Tabs } from "@pix-ui/react";

const now = "2026-12-14T10:20:00Z";

export default function Example() {
  const [moment, setMoment] = React.useState("Before");
  return (
    <div style={{ width: "100%", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16 }}>
      <Tabs variant="segmented" tabs={["Before", "During", "Waiting", "After"]} value={moment} onChange={setMoment} />
      {moment === "Before" && (
        <PlanView
          title="Clear the late fees"
          steps={[
            { id: "1", label: "List fees charged in November" },
            { id: "2", label: "Keep only customers who paid on time before" },
            { id: "3", label: "Waive each fee under $100", detail: "Larger fees come to you" },
          ]}
          onProceed={() => setMoment("During")}
          onEditPlan={() => {}}
          onTakeOver={() => {}}
        />
      )}
      {moment === "During" && (
        <ExecutionSteps
          meta="38s"
          steps={[
            { id: "1", label: "List fees charged in November", detail: "14 fees", status: "done" },
            { id: "2", label: "Keep only customers who paid on time before", detail: "9 left", status: "done" },
            { id: "3", label: "Waive each fee under $100: 6 of 8", status: "running" },
          ]}
        />
      )}
      {moment === "Waiting" && (
        <ApprovalCard
          title="Waive a $240.00 fee"
          agent="billing-agent"
          target="Calder Freightworks"
          reason="First late payment in four years. Over your $100 limit, so it needs you."
          risk="low"
          reversible
          onApprove={() => setMoment("After")}
          onReject={() => setMoment("After")}
        />
      )}
      {moment === "After" && (
        <ActionHistory
          now={now}
          actions={[
            { id: "a", at: "2026-12-14T10:18:00Z", agent: "billing-agent", action: "Waived a $240.00 fee", target: "INV-88213", status: "done", undoUntil: "2026-12-14T10:28:00Z" },
            { id: "b", at: "2026-12-14T10:15:00Z", agent: "billing-agent", action: "Waived 8 fees under $100", target: "batch-114", status: "done", undoUntil: "2026-12-14T10:16:00Z" },
          ]}
          onUndo={() => {}}
        />
      )}
    </div>
  );
}
