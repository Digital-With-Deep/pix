import { Tree, type TreeItem } from "@pix-ui/react";

const FOLDER = "M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z";
const FILE = "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z";

const dir = (id: string, children: TreeItem[], badge?: number): TreeItem => ({ id, label: id.split("/").pop(), mono: true, iconPath: FOLDER, children, badge });
const file = (id: string, badge?: number): TreeItem => ({ id, label: id.split("/").pop(), mono: true, iconPath: FILE, badge });

const FILES: TreeItem[] = [
  dir("agents", [
    dir("agents/reconcile", [file("agents/reconcile/plan.ts", 2), file("agents/reconcile/tools.ts"), file("agents/reconcile/prompt.md", 1)], 3),
    dir("agents/triage", [file("agents/triage/index.ts"), file("agents/triage/rules.yaml")]),
  ], 3),
  dir("evals", [file("evals/golden-set.jsonl"), file("evals/run.ts")]),
  file("package.json"),
];

export default function Example() {
  return (
    <div style={{ width: 280, maxWidth: "100%" }}>
      <Tree
        label="Files"
        size="sm"
        items={FILES}
        defaultExpandedIds={["agents", "agents/reconcile"]}
        defaultSelectedId="agents/reconcile/plan.ts"
      />
    </div>
  );
}
