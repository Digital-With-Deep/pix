"use client";
import * as React from "react";
import { TaskList, type TaskItem, type TaskPerson } from "@pix-ui/react";

const people: TaskPerson[] = [
  { id: "me", name: "Priya Nair", me: true },
  { id: "sam", name: "Sam Ortiz" },
  { id: "booking", name: "Booking agent", kind: "agent" },
  { id: "billing", name: "Billing agent", kind: "agent" },
  { id: "inbox", name: "Inbox agent", kind: "agent" },
];

const start: TaskItem[] = [
  { id: "hall", title: "Book the hall for the open house", assignee: "booking", status: "waiting", statusText: "March 12 is free, and the hall holds it until Friday. Should I take it?", action: "Take March 12", due: "2027-01-01" },
  { id: "match", title: "Match the December invoices", assignee: "billing", status: "review", statusText: "38 of 40 match an order. The other 2 have no order number, so I left them out." },
  { id: "menu", title: "Send the guest count to the caterer", notes: "They need it before they can price the menu. Ask about two vegan plates and one without nuts.", due: "2026-12-29" },
  { id: "chairs", title: "Collect three quotes for chairs", assignee: "booking", status: "working", statusText: "2 of 3 quotes are in." },
  { id: "talk", title: "Write the welcome speech", notes: "Two minutes, no slides.", due: "2027-01-04", starred: true },
  { id: "signs", title: "Order the door signs", assignee: "sam", due: "2027-01-08" },
  { id: "florist", title: "Tell the florist when to deliver", addedBy: "inbox", status: "suggested", statusText: "They asked twice, and nobody has replied.", source: { label: "Delivery times for March", href: "#mail" } },
  { id: "theme", title: "Pick a theme", status: "done", doneAt: "2026-12-28T16:20" },
];

export default function Example() {
  const [tasks, setTasks] = React.useState(start);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // What an agent does next comes from your app. Here two timers stand in for it.
  const update = (id: string, patch: Partial<TaskItem>) => setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const work = (id: string, doing: string, result: string) => {
    update(id, { status: "working", statusText: doing });
    timers.current.push(setTimeout(() => update(id, { status: "review", statusText: result }), 3500));
  };

  return (
    <TaskList
      title="Open house"
      description="Shared with two agents and Sam"
      people={people}
      tasks={tasks}
      now="2026-12-30T10:00"
      onChange={(next, change) => {
        setTasks(next);
        const agent = people.find((p) => p.id === change.task.assignee && p.kind === "agent");
        if (agent && (change.type === "add" || change.type === "edit") && (change.task.status ?? "todo") === "todo") {
          timers.current.push(setTimeout(() => work(change.task.id, "Reading the task.", "A first version is ready to look at."), 1500));
        }
      }}
      onAction={(task) => work(task.id, "Booking March 12, 5 to 9 PM.", "The hall is booked for March 12, 5 to 9 PM.")}
      onSendBack={(task, message) => work(task.id, `Looking again: ${message}`, "Changed as you asked.")}
      onStop={(task) => update(task.id, { status: "stopped", statusText: "you asked it to. Nothing was sent." })}
      onRetry={(task) => work(task.id, "Starting again.", "3 of 3 quotes are in. The lowest is $420.")}
      style={{ maxWidth: 600 }}
    />
  );
}
