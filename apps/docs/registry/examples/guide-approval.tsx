import { ApprovalCard } from "@pix-ui/react";

export default function Example() {
  return (
    <ApprovalCard
      style={{ width: "100%" }}
      title="Refund a duplicate charge"
      agent="support-agent"
      target="Order 88213"
      reason="The same card was charged twice, 40 seconds apart."
      risk="medium"
      reversible={false}
      changes={[{ field: "Refund", before: "$0.00", after: "$184.00" }]}
      approveLabel="Refund $184.00"
      onApprove={() => {}}
      onReject={() => {}}
    />
  );
}
