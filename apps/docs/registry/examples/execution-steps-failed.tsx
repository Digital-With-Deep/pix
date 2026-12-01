import { ExecutionSteps } from "@pix-ui/react";

export default function Example() {
  return (
    <ExecutionSteps
      style={{ maxWidth: 520 }}
      steps={[
        { id: "a", status: "done", label: "Export last month's ledger", detail: "4,812 rows" },
        { id: "b", status: "done", label: "Match bank lines to ledger entries" },
        { id: "c", status: "failed", label: "Post the 12 unmatched lines to suspense", detail: "the period is closed" },
        { id: "d", status: "skipped", label: "Email the reconciliation to the controller" },
      ]}
    />
  );
}
