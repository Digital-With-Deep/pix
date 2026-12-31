import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { CopyButton } from "../IconButton/IconButton.jsx";
import { pixSans, pixMono } from "../../internal/basics.jsx";

/** Facts about one thing, as names and values: the details of a payment, an account or a person. */
export function DescriptionList({ items = [], layout = "rows", columns = 1, labelWidth = 160, divider = true, size = "md", loading = false, style }) {
  if (loading) return (
    <Skeleton label="Loading details" style={{ display: "grid", gap: 16, ...style }}>
      {Array.from({ length: Math.min(items.length || 4, 8) }, (_, i) => <span key={i} style={{ display: "flex", gap: 24 }}><Skeleton width={90} height={12} /><Skeleton width={`${40 + ((i * 13) % 30)}%`} height={12} /></span>)}
    </Skeleton>
  );
  const stacked = layout === "stacked", between = layout === "between";
  const pad = size === "sm" ? 6 : 10;
  return (
    <dl style={{ display: "grid", gridTemplateColumns: columns > 1 ? `repeat(auto-fit, minmax(min(100%, max(${stacked ? 140 : 240}px, ${Math.floor(100 / columns) - 5}%)), 1fr))` : "minmax(0, 1fr)", columnGap: 32, rowGap: stacked ? 16 : 0, margin: 0, fontFamily: pixSans, ...style }}>
      {items.filter(Boolean).map((it, i, all) => (
        <div key={it.key || (typeof it.label === "string" ? it.label : i)}
          style={stacked ? { minWidth: 0 } : { display: "flex", flexWrap: between ? "nowrap" : "wrap", alignItems: "baseline", justifyContent: between ? "space-between" : undefined, gap: between ? 16 : "2px 16px", minWidth: 0, padding: `${pad}px 0`, borderBottom: divider && (columns > 1 || i < all.length - 1) ? "1px solid var(--divider, #f4f4f5)" : 0 }}>
          <dt style={{ flex: stacked || between ? undefined : `0 0 ${labelWidth}px`, maxWidth: "100%", marginBottom: stacked ? 4 : 0, font: `400 13px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{it.label}</dt>
          <dd style={{ flex: stacked || between ? undefined : "1 1 160px", minWidth: 0, margin: 0, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: between ? "flex-end" : undefined, gap: "2px 8px", textAlign: between ? "right" : undefined, font: `500 13px/1.5 ${it.mono ? pixMono : pixSans}`, color: "var(--fg1, #18181b)", overflowWrap: "anywhere" }}>
            <span style={{ minWidth: 0 }}>{it.value == null || it.value === "" ? <span style={{ color: "var(--fg3, #6f6f7a)", fontWeight: 400 }}>{it.empty || "Not set"}</span> : it.value}</span>
            {it.copy ? <CopyButton size="xs" text={typeof it.copy === "string" ? it.copy : String(it.value)} label={`Copy ${typeof it.label === "string" ? it.label.toLowerCase() : "value"}`} /> : null}
            {it.action ? <span style={{ marginLeft: between ? 0 : "auto" }}>{it.action}</span> : null}
            {it.hint ? <span style={{ flexBasis: "100%", font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{it.hint}</span> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
