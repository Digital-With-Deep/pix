import { ExecutionSteps, TaskList, type TaskItem } from "@pix-ui/react";

const tasks: TaskItem[] = [
  { id: "renewals", title: "Find contracts that renew in January", assignee: "contracts", status: "working", statusText: "reading 41 of 60 contracts." },
  { id: "export", title: "Export the supplier list", assignee: "contracts", status: "stopped", statusText: "the supplier system asked for a new sign-in. Nothing was exported." },
];

export default function Example() {
  return (
    <TaskList
      title="Contracts"
      defaultTasks={tasks}
      people={[{ id: "me", name: "Priya Nair", me: true }, { id: "contracts", name: "Contracts agent", kind: "agent" }]}
      onStop={() => new Promise((done) => setTimeout(done, 800))}
      onRetry={() => new Promise((_, fail) => setTimeout(fail, 800))}
      renderDetails={(task) => task.id === "renewals" && (
        <ExecutionSteps bare meta="3m 10s" steps={[
          { id: "a", label: "List the contracts in the shared folder", detail: "60 found", status: "done" },
          { id: "b", label: "Read each one for its renewal date", detail: "41 so far", status: "running" },
          { id: "c", label: "Put the January ones in a table", status: "pending" },
        ]} />
      )}
      style={{ maxWidth: 560 }}
    />
  );
}
