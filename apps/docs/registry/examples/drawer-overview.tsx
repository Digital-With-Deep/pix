import { Badge, Button, Divider, Drawer, ExecutionSteps } from "@pix-ui/react";

export default function Example() {
  return (
    <Drawer title="Match invoices for November" description="run-4821, started by Dana Whitfield"
      trigger={<Button variant="outline">Open run-4821</Button>}
      header={<div style={{ display: "flex", gap: 6, marginTop: 10 }}><Badge tone="warning" dot>Waiting for approval</Badge><Badge>38 seconds</Badge></div>}
      footer={<><Button variant="outline">Reject</Button><Button>Approve the change</Button></>}>
      <ExecutionSteps title="What it did" steps={[
        { id: "a", status: "done", label: "Read the invoices", detail: "3 files" },
        { id: "b", status: "done", label: "Compare them with the orders", detail: "1 mismatch" },
        { id: "c", status: "running", label: "Ask before correcting PO-7741" },
      ]} />
      <Divider style={{ margin: "20px 0" }} />
      <p style={{ margin: 0 }}>The order says $4,200 and the invoice says $4,020. The agent wants to change the invoice to match the order.</p>
    </Drawer>
  );
}
