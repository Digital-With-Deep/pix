import { GlobalSearch, type GlobalSearchItem } from "@pix-ui/react";
import { FolderIcon, HashIcon, HouseIcon, InboxIcon, ListTodoIcon, SettingsIcon } from "@pix-ui/icons";

const items: GlobalSearchItem[] = [
  { id: "home", label: "Home", group: "Pages", icon: <HouseIcon size={16} />, shortcut: "G H" },
  { id: "inbox", label: "Inbox", group: "Pages", icon: <InboxIcon size={16} />, shortcut: "G I" },
  { id: "settings", label: "Settings", group: "Pages", icon: <SettingsIcon size={16} /> },
  { id: "finance", label: "Finance ops", description: "2 channels", group: "Projects", icon: <FolderIcon size={16} /> },
  { id: "support", label: "Support", description: "2 channels", group: "Projects", icon: <FolderIcon size={16} /> },
  { id: "close", label: "#month-end-close", mono: true, description: "Finance ops · Close November for the EU entities", group: "Channels", icon: <HashIcon size={16} />, keywords: ["Ledger"] },
  { id: "ap", label: "#invoice-exceptions", mono: true, description: "Finance ops · Clear the invoice exceptions queue", group: "Channels", icon: <HashIcon size={16} />, keywords: ["Matcher"] },
  { id: "refunds", label: "#refunds", mono: true, description: "Support · Refund the duplicate charges", group: "Channels", icon: <HashIcon size={16} />, keywords: ["Concierge"] },
  { id: "t1", label: "Approve the invoice release", description: "You · due today", group: "Tasks", icon: <ListTodoIcon size={16} /> },
  { id: "t2", label: "Review the November close memo", description: "You · due Friday", group: "Tasks", icon: <ListTodoIcon size={16} /> },
];

export default function Example() {
  return (
    <GlobalSearch items={items} recent={["close", "inbox"]} placeholder="Search pages, projects, channels" width={300}
      onSelect={(item) => console.log("open", item.id)} />
  );
}
