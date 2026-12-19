import { NavRail, WorkspaceSwitcher } from "@pix-ui/react";
import { AgentIcon, HouseIcon, InboxIcon } from "@pix-ui/icons";

const workspaces = [
  { id: "northwind", name: "Northwind", description: "Pro plan · 24 members", initials: "N" },
  { id: "acme", name: "Acme Labs", description: "Team plan · 8 members", initials: "AL", tone: "info" as const },
];

export default function Example() {
  return (
    <div style={{ height: 260, display: "flex", border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
      <NavRail
        header={<WorkspaceSwitcher compact workspaces={workspaces} onCreate={() => console.log("create")} />}
        items={[
          { key: "home", label: "Home", icon: <HouseIcon size={20} /> },
          { key: "agents", label: "Agents", icon: <AgentIcon size={20} />, badge: 3 },
          { key: "inbox", label: "Inbox", icon: <InboxIcon size={20} />, badge: true },
        ]}
        defaultActiveKey="home"
      />
    </div>
  );
}
