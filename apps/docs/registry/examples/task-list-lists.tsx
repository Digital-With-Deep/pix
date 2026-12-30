"use client";
import * as React from "react";
import { SecondaryNav, TaskList, type TaskItem, type TaskPerson } from "@pix-ui/react";

const ICON = {
  all: "M9 6h11M9 12h11M9 18h11M4 6l1 1 1.5-2M4 12l1 1 1.5-2M4 18l1 1 1.5-2",
  star: "M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z",
  list: "M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zM8 9h8M8 13h5",
};
const LISTS: Record<string, string> = { launch: "Launch", office: "Office" };
const people: TaskPerson[] = [{ id: "me", name: "Priya Nair", me: true }, { id: "research", name: "Research agent", kind: "agent" }];

type Listed = TaskItem & { list: string };
const start: Listed[] = [
  { id: "1", list: "launch", title: "Choose the launch picture", assignee: "research", status: "waiting", statusText: "I narrowed 24 down to 3. Which one fits best?", action: "See the three" },
  { id: "2", list: "launch", title: "Check the prices on the page", due: "2026-12-31", starred: true },
  { id: "3", list: "launch", title: "Summarize the last ten customer calls", assignee: "research", status: "working", statusText: "7 of 10 read." },
  { id: "4", list: "office", title: "Order printer paper", due: "2026-12-30" },
  { id: "5", list: "office", title: "Fix the meeting room screen", status: "done", doneAt: "2026-12-29T11:00" },
];

export default function Example() {
  const [tasks, setTasks] = React.useState(start);
  const [view, setView] = React.useState("all");
  const inView = (t: Listed) => view === "all" || (view === "starred" ? !!t.starred : t.list === view);
  const open = (keep: (t: Listed) => boolean) => tasks.filter((t) => keep(t) && t.status !== "done").length || undefined;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 1, width: "100%", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden", background: "var(--border)" }}>
      <SecondaryNav
        title="Tasks"
        activeKey={view}
        onNavigate={setView}
        items={[
          { key: "all", label: "All tasks", iconPath: ICON.all, badge: open(() => true) },
          { key: "starred", label: "Starred", iconPath: ICON.star, badge: open((t) => !!t.starred) },
          { heading: true, label: "Lists" },
          ...Object.entries(LISTS).map(([key, label]) => ({ key, label, iconPath: ICON.list, badge: open((t) => t.list === key) })),
        ]}
        style={{ flex: "1 1 200px", width: "auto", height: "auto" }}
      />
      <div style={{ flex: "999 1 320px", minWidth: 0, padding: 20, minHeight: 440, background: "var(--surface)" }}>
        <TaskList
          key={view}
          bare
          title={view === "all" ? "All tasks" : view === "starred" ? "Starred" : LISTS[view]}
          people={people}
          tasks={tasks.filter(inView)}
          now="2026-12-30T10:00"
          onChange={(_, change) => {
            // The list on screen is one view of all tasks, so save the change and not the view.
            const task = { list: view in LISTS ? view : "launch", starred: view === "starred" || undefined, ...change.task } as Listed;
            setTasks((all) => {
              const rest = all.filter((t) => t.id !== task.id);
              if (change.type === "delete" || change.type === "dismiss") return rest;
              return all.length === rest.length ? [...all, task] : all.map((t) => (t.id === task.id ? task : t));
            });
          }}
          onAction={() => {}}
        />
      </div>
    </div>
  );
}
