import { Button, Card } from "@pix-ui/react";

export default function Example() {
  return (
    <Card style={{ width: "100%" }}>
      <p style={{ margin: 0, font: "600 16px/1.5 var(--font-sans)" }}>Are you sure?</p>
      <p style={{ margin: "4px 0 16px", fontSize: 14, lineHeight: 1.5, color: "var(--fg2)" }}>The agent wants to use a tool.</p>
      <div style={{ display: "flex", gap: 8 }}>
        <Button>Yes</Button>
        <Button>No</Button>
      </div>
    </Card>
  );
}
