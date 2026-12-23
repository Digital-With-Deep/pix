import * as React from "react";
import { Button, Calendar, type CalendarEvent } from "@pix-ui/react";

const EVENTS: CalendarEvent[] = [
  { title: "Nightly evals", date: "2026-12-01", start: "02:00", agent: "Eval agent", tone: "info" },
  { title: "Weekly report", date: "2026-12-04", start: "08:00", agent: "Report agent", tone: "accent" },
  { title: "Design review", date: "2026-12-08", start: "14:00", end: "15:00" },
  { title: "Weekly report", date: "2026-12-11", start: "08:00", agent: "Report agent", tone: "accent" },
  { title: "Model change", date: "2026-12-15", tone: "warning" },
  { title: "Invoice sweep", date: "2026-12-15", start: "06:00", agent: "Invoice agent", tone: "info" },
  { title: "Launch call", date: "2026-12-15", start: "11:00" },
  { title: "Red-team test", date: "2026-12-15", start: "13:30", agent: "Eval agent", tone: "danger" },
  { title: "Weekly report", date: "2026-12-18", start: "08:00", agent: "Report agent", tone: "accent" },
  { title: "Change freeze", date: "2026-12-23", endDate: "2026-12-26", tone: "control" },
];

export default function Example() {
  return <Calendar label="Agent schedule" today="2026-12-10" events={EVENTS} actions={<Button size="sm">New schedule</Button>} style={{ width: "100%" }} />;
}
