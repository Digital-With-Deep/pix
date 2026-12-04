import {
  BellIcon, TrashIcon, LockIcon, SendIcon, DownloadIcon, CopyIcon, ChartColumnIcon, WifiIcon,
  EyeIcon, HourglassIcon, ThinkingIcon, ToolCallIcon, TraceIcon, ApprovalGateIcon, ClaimRefutedIcon, HumanInLoopIcon,
} from "@pix-ui/icons";

// Each icon acting out what it means, on a loop so you can watch them side by side.
// In an app, animation="intent" plays on hover and focus unless you set a trigger.
const DEMOS = [
  ["bell", BellIcon], ["trash", TrashIcon], ["lock", LockIcon], ["send", SendIcon],
  ["download", DownloadIcon], ["copy", CopyIcon], ["chart-column", ChartColumnIcon], ["wifi", WifiIcon],
  ["eye", EyeIcon], ["hourglass", HourglassIcon], ["thinking", ThinkingIcon], ["tool-call", ToolCallIcon],
  ["trace", TraceIcon], ["approval-gate", ApprovalGateIcon], ["claim-refuted", ClaimRefutedIcon], ["human-in-loop", HumanInLoopIcon],
] as const;

export default function Example() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(108px, 1fr))", gap: 12, width: "100%", maxWidth: 720 }}>
      {DEMOS.map(([name, Icon]) => (
        <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "16px 8px", border: "1px solid var(--border, #e4e4e7)", borderRadius: 8 }}>
          <Icon size={28} animation="intent" trigger="loop" duration={1600}
            style={name === "claim-refuted" ? { color: "var(--claim, #b91c1c)" } : undefined} />
          <code style={{ font: "500 12px var(--font-mono, ui-monospace, monospace)", color: "var(--fg2, #57534e)" }}>{name}</code>
        </div>
      ))}
    </div>
  );
}
