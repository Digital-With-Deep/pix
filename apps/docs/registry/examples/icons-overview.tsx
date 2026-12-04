import { AgentIcon, ToolCallIcon, ClaimIcon, ClaimVerifiedIcon, TraceIcon, GroundedIcon, SearchIcon, SettingsIcon, BellIcon, CalendarIcon, ChartLineIcon, DatabaseIcon } from "@pix-ui/icons";

const ICONS = [AgentIcon, ToolCallIcon, ClaimIcon, ClaimVerifiedIcon, TraceIcon, GroundedIcon, SearchIcon, SettingsIcon, BellIcon, CalendarIcon, ChartLineIcon, DatabaseIcon];

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "center", color: "var(--fg1, #1c1917)" }}>
      {ICONS.map((Icon) => <Icon key={Icon.displayName} size={24} />)}
    </div>
  );
}
