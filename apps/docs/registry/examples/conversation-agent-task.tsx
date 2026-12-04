import {
  Conversation, PlanView, ThinkingTrace, ToolCall, Alert, ApprovalCard, ExecutionSteps, MessageActions, PromptInput,
} from "@pix-ui/react";

// An agent works a task end to end: plan, look-ups, a claim checked against the record, an approval, then the
// write-backs. Every company, person and number here is made up.
const agent = "Payables agent";

export default function Example() {
  return (
    <Conversation
      height={640}
      label="Duplicate payment investigation"
      footer={<PromptInput placeholder="Reply to the payables agent" onSubmit={() => {}} />}
      messages={[
        { id: "1", role: "user", author: "Priya", time: "10:14",
          content: "We paid Contoso Logistics twice last week. Find out what happened and get the money back." },
        { id: "2", role: "assistant", author: agent, time: "10:14",
          content: "I'll trace both payments back to their invoices before I change anything. Here is the plan I'm running." },
        { id: "3", role: "assistant", author: agent, time: "10:14",
          content: (
            <PlanView
              title="Recover a duplicate payment"
              status="done"
              elapsed="1m 04s"
              steps={[
                { id: "a", label: "Find every Contoso payment from the last 14 days", detail: "Bank ledger, vendor 40877", status: "done" },
                { id: "b", label: "Match each payment to its invoice", detail: "AP subledger and the invoice inbox", status: "done" },
                { id: "c", label: "Check the vendor's explanation against the record", status: "done" },
                { id: "d", label: "Propose a recovery and a control so it can't repeat", status: "done" },
              ]}
            />
          ) },
        { id: "4", role: "assistant", author: agent, time: "10:15",
          content: (
            <ThinkingTrace
              status="done"
              doneLabel="Traced both payments"
              defaultOpen={false}
              steps={[
                { kind: "read", system: "SAP S/4HANA", label: "Pulled 6 payments to vendor 40877 since Nov 20", duration: "210ms" },
                { kind: "tool", label: "match_invoices", detail: "payments=[PAY-88213, PAY-88240]", duration: "380ms" },
                { kind: "thought", label: "Both payments are $12,480.00 and point at invoices with the same date and PO" },
                { kind: "read", system: "SharePoint", label: "Opened the PDF and the EDI copy of the invoice", duration: "640ms" },
                { kind: "thought", label: "The EDI copy was keyed as INV-5521-A, so the duplicate check saw two invoices" },
              ]}
            />
          ) },
        { id: "5", role: "assistant", author: agent, time: "10:15",
          content: "Found it. The same invoice came in twice, once as a PDF by email and once over EDI, and the EDI copy got a suffix:\n\n| Payment | Paid | Invoice | Amount |\n|:--|:--|:--|--:|\n| PAY-88213 | Nov 26 | INV-5521 | $12,480.00 |\n| PAY-88240 | Nov 27 | INV-5521-A | $12,480.00 |\n\nBoth cover PO 7710-22 and shipment SHP-7702. The second payment is the duplicate." },
        { id: "6", role: "user", author: "Priya", time: "10:17",
          content: "Contoso's AP team says the second payment was for a different shipment, SHP-7710." },
        { id: "7", role: "assistant", author: agent, time: "10:17",
          content: <ToolCall name="get_shipment_billing" status="done" duration="290 ms" input={{ shipment: "SHP-7710" }} output={{ invoice: "INV-5604", amount: 9310.0, paid: "2026-10-30", payment: "PAY-87655" }} /> },
        { id: "8", role: "assistant", author: agent, time: "10:18",
          content: (
            <div style={{ display: "grid", gap: 8 }}>
              <Alert tone="claim" title="Vendor's claim" body="PAY-88240 paid for shipment SHP-7710." />
              <Alert tone="truth" title="What the ledger shows" body="SHP-7710 was billed on INV-5604 for $9,310.00 and paid on Oct 30 with PAY-87655. PAY-88240 matches nothing else." />
            </div>
          ) },
        { id: "9", role: "assistant", author: agent, time: "10:18",
          content: "So the duplicate stands. I can ask Contoso for a **refund** of $12,480.00, or a **credit** against their next invoice, which is usually faster. Either way, I'd also add a duplicate check that ignores invoice-number suffixes." },
        { id: "10", role: "user", author: "Priya", time: "10:20",
          content: "Ask for the refund, and add the check." },
        { id: "11", role: "assistant", author: agent, time: "10:20",
          content: (
            <ApprovalCard
              title="Request a refund from Contoso Logistics"
              action="vendor.request_refund"
              agent={agent}
              target="Vendor 40877"
              risk="medium"
              reversible={false}
              reason="PAY-88240 duplicates PAY-88213 for INV-5521. The vendor's explanation does not match the ledger."
              changes={[
                { field: "Refund requested", before: "None", after: "$12,480.00" },
                { field: "Duplicate check", before: "Exact invoice number", after: "Number without suffix, vendor, amount, date ±3 days" },
              ]}
              evidence={["PAY-88213", "PAY-88240", "INV-5604"]}
              status="approved"
              decidedBy="Priya"
              decidedAt="10:21"
            />
          ) },
        { id: "12", role: "system", content: "Priya approved the refund request at 10:21" },
        { id: "13", role: "assistant", author: agent, time: "10:22",
          content: (
            <ExecutionSteps
              meta="38s"
              steps={[
                { id: "s1", label: "Email the refund request to Contoso AP", detail: "sent with both remittances attached", status: "done" },
                { id: "s2", label: "Flag PAY-88240 in the ledger", detail: "status: recovery pending", status: "done" },
                { id: "s3", label: "Turn on the suffix-aware duplicate check", detail: "live for all vendors", status: "done" },
                { id: "s4", label: "Re-check the last 90 days with the new rule", detail: "no other duplicates", status: "done" },
              ]}
            />
          ) },
        { id: "14", role: "assistant", author: agent, time: "10:22",
          content: "Done. Contoso has the refund request for **$12,480.00**, and I'll tell you when the money lands. The new check would have stopped this payment, and it found no other duplicates in the last 90 days.",
          actions: <MessageActions text="Refund of $12,480.00 requested from Contoso Logistics; suffix-aware duplicate check is live." onFeedback={() => {}} onBranch={() => {}} /> },
      ]}
    />
  );
}
