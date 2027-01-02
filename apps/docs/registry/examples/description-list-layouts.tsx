import { Amount, Card, DescriptionList, Grid } from "@pix-ui/react";

const items = [
  { label: "To people", value: <Amount value={24531.5} /> },
  { label: "Taxes", value: <Amount value={8462.63} /> },
  { label: "Benefits", value: <Amount value={711} /> },
  { label: "Payday", value: "Jan 15, 2027" },
];

export default function Example() {
  return (
    <Grid min={280} gap={16} style={{ width: "100%" }}>
      <Card title="As a receipt"><DescriptionList layout="between" items={items} /></Card>
      <Card title="In two columns"><DescriptionList layout="stacked" columns={2} items={items} /></Card>
    </Grid>
  );
}
