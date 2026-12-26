import { Button } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ width: "100%" }}>
      <h3 style={{ margin: 0, font: "600 20px/1.3 var(--font-sans)" }}>Refund agent</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <Button variant="filled">Run now</Button>
        <Button>Edit</Button>
        <Button>Duplicate</Button>
        <Button>Export</Button>
        <Button variant="destructive">Delete</Button>
      </div>
    </div>
  );
}
