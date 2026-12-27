"use client";
import * as React from "react";
import { Alert, Button, Card, DataTable, EmptyState, Tabs } from "@pix-ui/react";

const columns = [
  { key: "vendor", label: "Vendor", strong: true },
  { key: "invoice", label: "Invoice", render: (r: { invoice: string }) => <span style={{ fontFamily: "var(--font-mono)", whiteSpace: "nowrap" }}>{r.invoice}</span> },
  { key: "amount", label: "Over by", align: "right" as const },
];
const rows = [
  { vendor: "Northwind Supply", invoice: "INV-20877", amount: "$1,284.00" },
  { vendor: "Calder Freightworks", invoice: "INV-20931", amount: "$96.50" },
  { vendor: "The Oakline Packaging and Returnable Pallet Company of New England", invoice: "INV-20944", amount: "$12,040.00" },
];

export default function Example() {
  const [state, setState] = React.useState("First use");
  return (
    <div style={{ width: "100%", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16, minHeight: 320, alignContent: "start" }}>
      <div style={{ overflowX: "auto" }}>
        <Tabs variant="segmented" size="sm" tabs={["First use", "Loading", "Partial", "Failed", "Full", "All clear"]} value={state} onChange={setState} />
      </div>
      {state === "First use" && <EmptyState icon="plug" tone="accent" title="No invoices to check yet" body="Connect your inbox and the agent starts with the last 30 days." actions={<Button>Connect inbox</Button>} />}
      {state === "Loading" && <DataTable loading skeletonRows={3} columns={columns} rows={[]} />}
      {state === "Partial" && (
        <>
          <Alert tone="fault" icon="warn" title="Showing 2 of 3 mailboxes" body="ap-eu has not answered since 09:40. These rows are complete for the other two." actions={<Button size="sm" variant="outline">Try ap-eu again</Button>} />
          <DataTable searchable={false} rowCount={false} columns={columns} rows={rows.slice(0, 2)} />
        </>
      )}
      {state === "Failed" && <EmptyState icon="warn" tone="claim" title="The check stopped at 09:41" body="The order system refused the sign-in. Nothing was paid or changed." actions={<><Button>Sign in again</Button><Button variant="ghost">See the log</Button></>} />}
      {state === "Full" && <DataTable searchable={false} columns={columns} rows={rows} />}
      {state === "All clear" && <Card><EmptyState compact bordered={false} icon="check" title="Every invoice matches" body="52 checked today. The next batch arrives at 18:00." /></Card>}
    </div>
  );
}
