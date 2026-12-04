"use client";
import * as React from "react";
import { SecondaryNav, Tree, type SecondaryNavItem, type TreeItem } from "@pix-ui/react";

const ICON = {
  inbox: "M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z",
  assigned: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
  calendar: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5",
  archive: "M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z",
};

const dot = (color: string) => <span style={{ width: 8, height: 8, borderRadius: 999, background: color }} />;

const VIEWS: SecondaryNavItem[] = [
  { key: "mine", label: "My workflows", iconPath: ICON.inbox, badge: 8 },
  { key: "assigned", label: "Assigned to me", iconPath: ICON.assigned, badge: 6 },
  { key: "h-status", label: "Status", heading: true },
  { key: "scheduled", label: "Scheduled", iconPath: ICON.calendar, badge: 3 },
  { key: "archived", label: "Archived", iconPath: ICON.archive, badge: 4 },
];

export default function Example() {
  const [selected, setSelected] = React.useState<string>("mine");
  const [groups, setGroups] = React.useState<TreeItem[]>([
    { id: "accounts", label: "Accounts", icon: dot("var(--violet-700, #6d28d9)"), badge: 1, children: [{ id: "sync", label: "Warehouse sync" }] },
    { id: "people", label: "People", icon: dot("var(--blue-700, #1d4ed8)"), badge: 2, children: [{ id: "routing", label: "Account routing" }, { id: "view", label: "New view" }] },
    { id: "processes", label: "Processes", icon: dot("var(--truth, #047857)"), badge: 3, children: [
      { id: "capex", label: "CapEx approval" },
      { id: "onboarding", label: "Employee onboarding" },
      { id: "finance", label: "Finance ops", icon: dot("var(--truth, #047857)"), badge: 1, children: [{ id: "te", label: "T&E pre-approval agent" }] },
    ] },
  ]);
  const addGroup = () => {
    const n = groups.length + 1;
    setGroups((g) => [...g, { id: "group-" + n, label: "New group " + (n - 3), icon: dot("var(--deficiency-2, #c2410c)"), badge: 0, children: [] }]);
  };

  return (
    <div style={{ display: "flex", height: 520, border: "1px solid var(--border, #e4e4e7)", borderRadius: 10, overflow: "hidden", background: "var(--bg, #fff)" }}>
      <SecondaryNav
        title="Workflows"
        subtitle="Acme operations"
        actions={[{ label: "New group", icon: "add", onSelect: addGroup }]}
        items={VIEWS}
        activeKey={VIEWS.some((v) => v.key === selected) ? selected : null}
        onNavigate={setSelected}
        width={264}
      >
        <div style={{ padding: "8px 10px 4px", font: "600 11px/1.4 var(--font-sans, ui-sans-serif, system-ui)", letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--fg2, #52525b)" }}>Groups</div>
        <Tree label="Workflow groups" size="sm" items={groups}
          selectedId={VIEWS.some((v) => v.key === selected) ? null : selected}
          onSelect={(id) => setSelected(id)} />
      </SecondaryNav>
      <div style={{ flex: 1, padding: 24, font: "400 13px var(--font-mono, ui-monospace, monospace)", color: "var(--fg2, #52525b)" }}>Selected: {selected}</div>
    </div>
  );
}
