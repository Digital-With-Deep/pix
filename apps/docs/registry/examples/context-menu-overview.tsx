import * as React from "react";
import { Badge, ContextMenu } from "@pix-ui/react";

export default function Example() {
  const [last, setLast] = React.useState("Right-click, or press and hold on a phone.");
  const act = (what: string) => () => setLast(`${what}.`);
  return (
    <div style={{ width: "100%", maxWidth: 440 }}>
      <ContextMenu label="Actions for run-4821"
        items={[
          { label: "Open the trace", iconPath: "M4 6h16M4 12h10M4 18h7", shortcut: "O", onSelect: act("Opened the trace") },
          { label: "Run again", iconPath: "M4 12a8 8 0 0114-5l2 2M20 4v5h-5", shortcut: "R", onSelect: act("Queued a new run") },
          { label: "Add to an eval set", iconPath: "M12 5v14M5 12h14", onSelect: act("Added to an eval set") },
          { separator: true },
          { label: "Delete the run", tone: "danger", iconPath: "M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3", onSelect: act("Deleted the run") },
        ]}>
        <div tabIndex={0} style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", border: "1px solid var(--border, #e4e4e7)", borderRadius: 6 }}>
          <span style={{ flex: 1, fontSize: 14, color: "var(--fg1, #18181b)" }}>Match invoices for November<br /><code style={{ font: "400 12px var(--font-mono)", color: "var(--fg2, #52525b)" }}>run-4821</code></span>
          <Badge tone="success">Done</Badge>
        </div>
      </ContextMenu>
      <p role="status" style={{ margin: "12px 0 0", fontSize: 13, color: "var(--fg2, #52525b)" }}>{last}</p>
    </div>
  );
}
