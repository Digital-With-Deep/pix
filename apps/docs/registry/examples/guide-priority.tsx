import { Button, Card } from "@pix-ui/react";

export default function Example() {
  return (
    <Card style={{ width: "100%" }}>
      <p style={{ margin: 0, font: "600 18px/1.35 var(--font-sans)", color: "var(--fg1)" }}>$1,284.00 over the order</p>
      <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--fg2)" }}>
        Northwind Supply billed $9,980.00 against an order for $8,696.00.
      </p>
      <p style={{ margin: "12px 0 0", fontSize: 12, lineHeight: 1.5, color: "var(--fg3)" }}>
        <span style={{ fontFamily: "var(--font-mono)" }}>INV-20877</span> received Dec 4, checked by{" "}
        <span style={{ fontFamily: "var(--font-mono)" }}>matcher</span>
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <Button size="sm">Hold</Button>
        <Button size="sm" variant="outline">Ask vendor</Button>
        <Button size="sm" variant="ghost">Release</Button>
      </div>
    </Card>
  );
}
