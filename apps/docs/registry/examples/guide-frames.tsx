import { Card, ExecutionSteps, RateBars } from "@pix-ui/react";

export default function Example() {
  return (
    <Card title="Refund agent" style={{ width: "100%" }}>
      <div style={{ display: "grid", gap: "var(--space-6)" }}>
        <RateBars bare caption="Checks passed" rows={[{ name: "policy_followed", value: 98 }, { name: "amount_correct", value: 84 }]} />
        <ExecutionSteps bare title="Last run" steps={[{ label: "Read the ticket", status: "done" }, { label: "Issue the refund", status: "done" }]} />
      </div>
    </Card>
  );
}
