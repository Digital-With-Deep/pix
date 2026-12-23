import { Button, Divider } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 24, width: "100%", maxWidth: 520 }}>
      <Divider label="Today" />
      <Divider label="New messages" tone="accent" align="end" />
      <Divider dashed action={<Button size="sm" variant="ghost">Show them</Button>}>Earlier messages were summarized</Divider>
      <Divider label="or" />
      <Divider />
    </div>
  );
}
