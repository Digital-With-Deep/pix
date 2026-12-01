import { ExecutionSteps } from "@pix-ui/react";

export default function Example() {
  return (
    <ExecutionSteps
      style={{ maxWidth: 560 }}
      steps={[
        { id: "1", status: "done", label: "Pull open invoices from the ERP", detail: "214 found" },
        { id: "2", status: "done", label: "Match each invoice to its purchase order" },
        { id: "3", status: "done", label: "Flag price differences over 2%", detail: "9 invoices" },
        { id: "4", status: "done", label: "Check the 9 flagged invoices against the supplier contracts" },
        { id: "5", status: "done", label: "Ask Payables to confirm the two largest (nothing sent)", detail: "approved by Priya" },
        { id: "6", status: "done", label: "Mark the 7 within tolerance as cleared" },
        { id: "7", status: "done", label: "Draft credit requests for the other 2" },
        { id: "8", status: "done", label: "Attach the contract clause to each draft" },
        { id: "9", status: "done", label: "Get the drafts approved", detail: "yes, send today" },
        { id: "10", status: "running", label: "Send the 2 credit requests", detail: "checking the supplier contacts first" },
        { id: "11", status: "pending", label: "Log each request in the audit trail" },
      ]}
    />
  );
}
