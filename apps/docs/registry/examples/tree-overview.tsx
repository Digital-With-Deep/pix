"use client";
import * as React from "react";
import { Tree, type TreeItem } from "@pix-ui/react";

const ICON = {
  stack: "M6 6.878V6a2.25 2.25 0 012.25-2.25h7.5A2.25 2.25 0 0118 6v.878m-12 0c.235-.083.487-.128.75-.128h10.5c.263 0 .515.045.75.128m-12 0A2.25 2.25 0 004.5 9v.878m13.5-3A2.25 2.25 0 0119.5 9v.878m0 0a2.246 2.246 0 00-.75-.128H5.25c-.263 0-.515.045-.75.128m15 0A2.25 2.25 0 0121 12v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6c0-.98.626-1.813 1.5-2.122",
  chart: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
  home: "M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25",
  cube: "M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9",
  globe: "M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418",
  folder: "M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z",
};

const ORANGE = "var(--deficiency-2, #c2410c)";
const VIOLET = "var(--violet-700, #6d28d9)";
const BLUE = "var(--blue-700, #1d4ed8)";

export default function Example() {
  const [launch, setLaunch] = React.useState<TreeItem[]>([
    { id: "research", label: "customer-research", iconPath: ICON.home, iconColor: VIOLET },
    { id: "launch", label: "launch-week", iconPath: ICON.cube, iconColor: ORANGE, unread: true },
  ]);
  const [selected, setSelected] = React.useState("design-system");
  const [note, setNote] = React.useState("");

  const addChannel = () => {
    const id = "channel-" + (launch.length + 1);
    setLaunch((list) => [...list, { id, label: "new-channel-" + (list.length - 1), iconPath: ICON.globe }]);
    setSelected(id);
    setNote("Added a channel to Launch plan");
  };

  const items: TreeItem[] = [
    {
      id: "everything", label: "Everything", iconPath: ICON.stack, iconColor: ORANGE, collapsible: false, unread: true,
      children: [
        { id: "studio", label: "studio-home", iconPath: ICON.chart, iconColor: VIOLET },
        { id: "brand", label: "personal-brand-and-thought-leadership", iconPath: ICON.home, iconColor: ORANGE },
        { id: "evals", label: "agent-evals", iconPath: ICON.cube, iconColor: VIOLET, badge: 2 },
        { id: "design-system", label: "design-system", iconPath: ICON.chart, iconColor: VIOLET },
        { id: "site", label: "marketing-site", iconPath: ICON.globe, iconColor: ORANGE },
        { id: "billing", label: "billing-app", iconPath: ICON.globe, iconColor: BLUE },
      ],
    },
    {
      id: "launch-plan", label: "Launch plan: build, ship and grow", iconPath: ICON.folder,
      actions: [
        { id: "more", label: "More options", icon: "more", onSelect: () => setNote("Opened more options for Launch plan") },
        { id: "add", label: "New channel", icon: "add", onSelect: addChannel },
      ],
      children: launch,
      addLabel: "New channel",
      onAdd: addChannel,
    },
  ];

  return (
    <div style={{ width: 300, maxWidth: "100%", padding: 8, background: "var(--surface, #fff)", border: "1px solid var(--border, #e7e5e4)", borderRadius: 10 }}>
      <Tree label="Channels" items={items} selectedId={selected} onSelect={(id) => { setSelected(id); setNote(""); }} />
      <p aria-live="polite" style={{ margin: "8px 8px 0", minHeight: 18, font: "400 12px var(--font-mono, ui-monospace, monospace)", color: "var(--fg2, #57534e)" }}>
        {note || "Selected: " + selected}
      </p>
    </div>
  );
}
