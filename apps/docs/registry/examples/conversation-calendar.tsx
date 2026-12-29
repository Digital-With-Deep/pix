"use client";
import * as React from "react";
import { ActionForm, Conversation, DaySchedule, scheduleConflicts, type ConversationMessage } from "@pix-ui/react";

// The agent proposes time on the calendar. The day around it moves as you change the time, and a clash is
// said before you add it. Nothing is added: the day and the people are made up.
const agent = "Planning agent";
const busy: Record<string, { title: string; start: string; end: string }[]> = {
  "2027-01-06": [{ title: "Standup", start: "09:30", end: "09:45" }, { title: "Design review", start: "13:30", end: "14:30" }, { title: "1:1 with Theo", start: "16:00", end: "16:30" }],
  "2027-01-07": [{ title: "Standup", start: "09:30", end: "09:45" }, { title: "Board prep", start: "11:00", end: "12:30" }],
};
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

export default function Example() {
  const [after, setAfter] = React.useState<ConversationMessage[]>([]);
  const form = (
    <ActionForm
      kind="event"
      title="Block time for the budget review"
      description="Wednesday afternoon is your longest free stretch before it is due on Friday. It runs into the design review by 30 minutes."
      fields={[
        { name: "name", label: "Title", value: "Budget review, first pass", required: true },
        { name: "date", label: "Day", type: "date", value: "2027-01-06", required: true, min: "2027-01-04" },
        { name: "start", label: "Starts", type: "time", value: "14:00", required: true, half: true },
        { name: "end", label: "Ends", type: "time", value: "16:00", required: true, half: true, validate: (v, all) => (String(v) <= String(all.start) ? "Pick a time after the start." : null) },
        { name: "guests", label: "Guests", type: "emails", value: [], hint: "Leave empty to keep it to yourself." },
        { name: "decline", label: "Decline new invites in this time", type: "switch", value: true },
      ]}
      preview={(v) => <DaySchedule date={String(v.date)} events={busy[String(v.date)]} startHour={12} endHour={18} proposed={{ title: String(v.name), start: String(v.start), end: String(v.end) }} />}
      notice={(v) => {
        const clash = scheduleConflicts(busy[String(v.date)], String(v.start), String(v.end));
        return clash.length ? `Overlaps ${clash.map((c) => c.title).join(" and ")}. Start at 2:30 PM to keep both.` : null;
      }}
      onSubmit={async (v) => {
        await wait(900);
        setAfter([{ id: "ok", role: "assistant", author: agent, content: `It's on your calendar${(v.guests as string[]).length ? ", and the invites are out" : ""}. I'll have last quarter's numbers in the event notes by Tuesday night.` }]);
        return "Budget review, first pass";
      }}
      onUndo={async () => { await wait(500); setAfter([]); }}
      onDismiss={() => {}}
      dismissReasons={["Wrong day", "Too long", "Not needed"]}
    />
  );
  return (
    <Conversation height={760} label="Budget review" messages={[
      { id: "q", role: "user", author: "Maya", time: "4:40 PM", content: "Find me two hours for the budget review before Friday." },
      { id: "form", role: "assistant", author: agent, time: "4:40 PM", hoverActions: false, content: form },
      ...after,
    ]} />
  );
}
