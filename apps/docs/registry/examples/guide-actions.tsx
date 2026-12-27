import { Button, Menu } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ width: "100%" }}>
      <h3 style={{ margin: 0, font: "600 20px/1.3 var(--font-sans)" }}>Refund agent</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <Button>Run now</Button>
        <Button variant="outline">Edit</Button>
        <Menu
          align="start"
          trigger={<Button variant="ghost">More</Button>}
          items={[{ label: "Duplicate" }, { label: "Export" }, { separator: true }, { label: "Delete agent", tone: "danger" }]}
        />
      </div>
    </div>
  );
}
