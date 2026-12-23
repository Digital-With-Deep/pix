import { Calendar } from "@pix-ui/react";

export default function Example() {
  return (
    <Calendar defaultView="week" today="2026-12-10" startHour={7} endHour={16} style={{ width: "100%" }} label="This week"
      events={[
        { title: "Inbox triage", date: "2026-12-07", start: "08:00", end: "09:00", agent: "Support agent", tone: "info" },
        { title: "Standup", date: "2026-12-08", start: "09:30", end: "10:00" },
        { title: "Invoice sweep", date: "2026-12-09", start: "07:30", end: "09:30", agent: "Invoice agent", tone: "accent" },
        { title: "Vendor call", date: "2026-12-09", start: "08:30", end: "09:30" },
        { title: "Eval review", date: "2026-12-10", start: "13:00", end: "14:30", tone: "warning" },
        { title: "Quarter close", date: "2026-12-11", tone: "control" },
      ]} />
  );
}
