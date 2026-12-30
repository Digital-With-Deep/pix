"use client";
import * as React from "react";
import { Alert, AlertAction, TaskList, type TaskItem, type TaskListHandle } from "@pix-ui/react";

const start: TaskItem[] = [
  { id: "agenda", title: "Write the agenda", due: "2027-01-05", addedBy: "me" },
  { id: "room", title: "Confirm the room", notes: "Ask for the one with a screen.", due: "2027-01-06", addedBy: "me" },
  { id: "contract", title: "Sign off the catering contract", notes: "Sam owns the budget, so only Sam can change or delete this.", due: "2026-12-29", addedBy: "sam", assignee: "me" },
  { id: "invites", title: "Send the invitations", addedBy: "sam", status: "done", doneAt: "2026-12-28T15:00" },
];

export default function Example() {
  const list = React.useRef<TaskListHandle>(null);
  return (
    <div style={{ display: "grid", gap: 16, width: "100%", maxWidth: 560 }}>
      <Alert tone="fault" title="One task is late" actions={<AlertAction onClick={() => list.current?.open("contract")}>Show it</AlertAction>}>
        The catering contract was due yesterday.
      </Alert>
      <TaskList
        ref={list}
        title="Team day"
        now="2026-12-30T10:00"
        people={[{ id: "me", name: "Priya Nair", me: true }, { id: "sam", name: "Sam Ortiz" }]}
        defaultTasks={start}
        allow={(task, action) => (action === "edit" || action === "delete" ? task.addedBy === "me" || !task.addedBy : true)}
      />
    </div>
  );
}
