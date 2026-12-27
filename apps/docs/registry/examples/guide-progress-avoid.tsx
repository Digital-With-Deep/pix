import { Card, Spinner } from "@pix-ui/react";

export default function Example() {
  return (
    <Card style={{ width: "100%" }}>
      <div role="status" style={{ display: "grid", justifyItems: "center", gap: 12, padding: "40px 0", fontSize: 14, color: "var(--fg2)" }}>
        <Spinner size={24} />
        Working on it
      </div>
    </Card>
  );
}
