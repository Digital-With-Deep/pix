import { Card, MilestoneTrack } from "@pix-ui/react";

export default function Example() {
  return (
    <Card title="Slateline Freight, $4,820.18" style={{ width: "100%" }}>
      <MilestoneTrack label="Where the payment is" steps={[
        { label: "Sent", date: "Dec 31, 9:14 AM", status: "done" },
        { label: "With the other bank", date: "Today", note: "Usually one business day", status: "current" },
        { label: "Arrives", date: "By Jan 4" },
      ]} />
    </Card>
  );
}
