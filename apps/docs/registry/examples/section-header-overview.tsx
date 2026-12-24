import { Badge, Button, SectionHeader } from "@pix-ui/react";

export default function Example() {
  return (
    <SectionHeader title="Agents" description="Everything running in this workspace, and who looks after it." badge={<Badge>12</Badge>} style={{ width: "100%" }}
      actions={<><Button size="sm" variant="outline">Import</Button><Button size="sm">New agent</Button></>} />
  );
}
