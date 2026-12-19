import { WorkspaceSwitcher, type Workspace } from "@pix-ui/react";

const workspaces: Workspace[] = [
  { id: "northwind", name: "Northwind", description: "Pro plan · 24 members", initials: "N" },
  { id: "acme", name: "Acme Labs", description: "Team plan · 8 members", initials: "AL", tone: "info" },
  { id: "bluefin", name: "Bluefin", description: "Free plan · 3 members", initials: "B", tone: "warning", badge: 2 },
];

export default function Example() {
  return (
    <WorkspaceSwitcher workspaces={workspaces} width={260}
      onCreate={() => console.log("create")}
      actions={[{ id: "settings", label: "Workspace settings", onSelect: () => console.log("settings") }]} />
  );
}
