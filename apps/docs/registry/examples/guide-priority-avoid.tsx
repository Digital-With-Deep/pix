import { Button, Card } from "@pix-ui/react";

const facts = [
  ["Invoice", "INV-20877"], ["Vendor", "Northwind Supply"], ["Agent", "matcher"], ["Order", "PO-5521"],
  ["Invoice total", "$9,980.00"], ["Order total", "$8,696.00"], ["Received", "Dec 4"], ["Status", "Exception"],
];

export default function Example() {
  return (
    <Card style={{ width: "100%" }}>
      <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px 16px", fontSize: 14 }}>
        {facts.map(([k, v]) => [<dt key={k} style={{ fontWeight: 600 }}>{k}:</dt>, <dd key={`${k}-v`} style={{ margin: 0, fontWeight: 600 }}>{v}</dd>])}
      </dl>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <Button>Release</Button>
        <Button>Hold</Button>
        <Button>Ask vendor</Button>
      </div>
    </Card>
  );
}
