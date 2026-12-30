import { TaskList } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", alignItems: "start", gap: 16, width: "100%" }}>
      <TaskList title="First use" />
      <TaskList title="All clear" now="2026-12-30T10:00" defaultTasks={[{ id: "1", title: "Send the agenda", status: "done", doneAt: "2026-12-30T09:10" }, { id: "2", title: "Book the train", status: "done", doneAt: "2026-12-29T15:00" }]} />
      <TaskList title="Read only" readOnly now="2026-12-30T10:00" defaultTasks={[{ id: "1", title: "Review the budget", due: "2027-01-05", starred: true }, { id: "2", title: "Choose a printer", notes: "Two bids are in." }]} />
      <TaskList loading loadingRows={3} />
    </div>
  );
}
