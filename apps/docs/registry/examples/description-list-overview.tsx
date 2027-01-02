import { Amount, Badge, Button, DescriptionList } from "@pix-ui/react";

export default function Example() {
  return (
    <DescriptionList style={{ width: "100%", maxWidth: 460 }} items={[
      { label: "To", value: "Pinecrest Clay Supply" },
      { label: "Amount", value: <Amount value={-18240.5} /> },
      { label: "Status", value: <Badge tone="info">On its way</Badge>, hint: "Arrives by Jan 4" },
      { label: "Reference", value: "txn-0478", mono: true, copy: true },
      { label: "Note", value: "", empty: "No note", action: <Button size="sm" variant="ghost">Add</Button> },
    ]} />
  );
}
