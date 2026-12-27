import { ExecutionSteps } from "@pix-ui/react";

export default function Example() {
  return (
    <ExecutionSteps
      style={{ width: "100%" }}
      title="Matching 52 invoices"
      meta="1m 12s"
      steps={[
        { id: "read", label: "Read the batch", detail: "52 invoices", status: "done" },
        { id: "orders", label: "Find each purchase order", detail: "50 found, 2 missing", status: "done" },
        { id: "prices", label: "Compare prices and quantities", status: "running" },
        { id: "ask", label: "Ask you about anything over $500" },
      ]}
    />
  );
}
