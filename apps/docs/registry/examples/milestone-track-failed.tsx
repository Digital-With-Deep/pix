import { Card, MilestoneTrack } from "@pix-ui/react";

export default function Example() {
  return (
    <Card title="Bramble Legal, $3,600.00" style={{ width: "100%", maxWidth: 380 }}>
      <MilestoneTrack orientation="vertical" label="Where the payment is" steps={[
        { label: "Sent", date: "Dec 28", status: "done" },
        { label: "Came back", date: "Dec 29", note: "The account was closed. No money left yours.", status: "failed" },
        { label: "Arrives" },
      ]} />
    </Card>
  );
}
