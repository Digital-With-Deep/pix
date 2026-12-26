import { Badge, Button, Card, ConfidenceBadge, ExecutionSteps, InlineCitation } from "@pix-ui/react";

export default function Example() {
  return (
    <Card style={{ width: "100%", maxWidth: 560 }} padding="lg">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
        <h3 style={{ margin: 0, font: "600 20px/1.3 var(--font-sans)", color: "var(--fg1)" }}>Hold the Northwind payment?</h3>
        <Badge tone="warning" dot>Waiting on you</Badge>
      </div>
      <p style={{ margin: "8px 0 12px", fontSize: 14, lineHeight: 1.6, color: "var(--fg2)" }}>
        The invoice is $1,284.00 over its order
        <InlineCitation index={1} title="Order PO-5521" snippet="Total $8,696.00, approved November 28." type="Order" />. Freight was billed twice.
      </p>
      <ConfidenceBadge state="confident" scope="checked against the order and the receipt" />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "20px 0 24px" }}>
        <Button>Hold payment</Button>
        <Button variant="outline">Ask the vendor</Button>
        <Button variant="ghost">Release anyway</Button>
      </div>
      <ExecutionSteps
        bare
        title="How it got here"
        meta="14s"
        steps={[
          { id: "read", label: "Read the invoice", detail: "4 lines", status: "done" },
          { id: "order", label: "Compare with the order", detail: "freight is on it twice", status: "done" },
          { id: "receipt", label: "Look for a second delivery", detail: "none found", status: "done" },
        ]}
      />
    </Card>
  );
}
