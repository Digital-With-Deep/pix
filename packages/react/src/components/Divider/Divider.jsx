import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans } from "../../internal/basics.jsx";

/** A rule between two parts, with an optional word, icon or buttons on it: "or", "New messages", "Earlier messages were summarized here". */
export function Divider({ children, label, action, align = "center", tone = "neutral", orientation = "horizontal", dashed = false, loading = false, style }) {
  if (loading) return <Skeleton height={1} label="Loading" style={style} />;
  const ink = tone === "accent" ? "var(--accent-fg, #047857)" : tone === "danger" ? "var(--claim, #b91c1c)" : "var(--fg2, #52525b)";
  const rule = `1px ${dashed ? "dashed" : "solid"} ${tone === "neutral" ? "var(--border-strong, #d4d4d8)" : "currentColor"}`;
  if (orientation === "vertical") return <span role="separator" aria-orientation="vertical" style={{ alignSelf: "stretch", width: 0, minHeight: 16, borderLeft: rule, color: ink, ...style }} />;
  const body = children != null ? children : label;
  if (body == null && !action) return <hr style={{ width: "100%", height: 0, margin: 0, border: 0, borderTop: rule, color: ink, ...style }} />;
  const line = (on) => (on ? <span aria-hidden="true" style={{ flex: 1, minWidth: 12, borderTop: rule, opacity: tone === "neutral" ? 1 : 0.5 }} /> : null);
  return (
    <div role={typeof body === "string" ? "separator" : undefined} aria-label={typeof body === "string" ? body : undefined} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", color: ink, font: `500 12px/1.4 ${pixSans}`, ...style }}>
      {line(align !== "start")}
      {body != null ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0 }}>{body}</span> : null}
      {line(align !== "end" || !!action)}
      {action ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{action}</span> : null}
    </div>
  );
}
