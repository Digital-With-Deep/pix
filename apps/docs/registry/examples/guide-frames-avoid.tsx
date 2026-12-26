import { Card, ExecutionSteps, RateBars } from "@pix-ui/react";

export default function Example() {
  return (
    <Card title="Refund agent" style={{ width: "100%" }}>
      <div style={{ display: "grid", gap: 12 }}>
        <Card padding="sm">
          <RateBars caption="Checks passed" rows={[{ name: "policy_followed", value: 98 }, { name: "amount_correct", value: 84 }]} />
        </Card>
        <Card padding="sm">
          <ExecutionSteps title="Last run" steps={[{ label: "Read the ticket", status: "done" }, { label: "Issue the refund", status: "done" }]} />
        </Card>
      </div>
    </Card>
  );
}
