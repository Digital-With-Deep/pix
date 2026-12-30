import { DaySchedule } from "@pix-ui/react";

const events = [{ title: "Design review", start: "13:30", end: "14:30" }, { title: "1:1 with Theo", start: "16:00", end: "16:30" }];

export default function Example() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 32 }}>
      <DaySchedule date="2027-01-06" events={events} proposed={{ title: "Budget review", start: "14:00", end: "15:30" }} label="Wednesday, with a clash" />
      <DaySchedule date="2027-01-06" events={events} proposed={{ title: "Budget review", start: "14:30", end: "16:00" }} label="Wednesday, at 2:30 PM" />
    </div>
  );
}
