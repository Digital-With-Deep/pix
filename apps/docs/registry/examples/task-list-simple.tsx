import { TaskList } from "@pix-ui/react";

export default function Example() {
  return (
    <TaskList
      title="My tasks"
      order="due"
      now="2026-12-30T10:00"
      defaultTasks={[
        { id: "1", title: "Renew the parking permit", due: "2026-12-30T17:00" },
        { id: "2", title: "Bring the projector back", notes: "Room 4, before the workshop starts.", due: "2026-12-31" },
        { id: "3", title: "Read the travel policy" },
        { id: "4", title: "Water the plants", status: "done", doneAt: "2026-12-30T08:15" },
      ]}
      style={{ maxWidth: 480 }}
    />
  );
}
