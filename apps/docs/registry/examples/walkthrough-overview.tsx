import * as React from "react";
import { Badge, Button, Card, SearchField, Walkthrough } from "@pix-ui/react";

export default function Example() {
  const [open, setOpen] = React.useState(false);
  const agents = React.useRef<HTMLDivElement>(null);
  const search = React.useRef<HTMLDivElement>(null);
  const approvals = React.useRef<HTMLDivElement>(null);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16, width: "100%", maxWidth: 640 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Show me around</Button>
        <div ref={search} style={{ flex: "1 1 200px", minWidth: 0 }}><SearchField placeholder="Search runs" width="100%" /></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div ref={agents}><Card title="Invoice agent" description="Ran 12 minutes ago">Matched 38 of 40 invoices.</Card></div>
        <div ref={approvals}><Card title="Waiting for you" action={<Badge tone="warning">2</Badge>}>Two payments need an approval.</Card></div>
      </div>
      <Walkthrough open={open} onOpenChange={setOpen} steps={[
        { target: agents, title: "Your agents", body: "Each card shows what an agent did last. Open one to read every step it took." },
        { target: approvals, title: "Approve before money moves", body: "An agent stops here when it wants to pay or send something. Nothing goes out until you say yes." },
        { target: search, title: "Find any run", body: "Search by vendor, amount or run number." },
      ]} />
    </div>
  );
}
