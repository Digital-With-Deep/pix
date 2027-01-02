import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, pixMono, ensureBasicsStyle } from "../../internal/basics.jsx";
import { compact, seriesColor } from "../../internal/chart.jsx";

const share = (v, total) => { const p = (v / total) * 100; return p > 0 && p < 1 ? "<1%" : `${Math.round(p)}%`; };

/** One total split into its parts, as a single bar with every part named under it. Give a `total` above the sum to show what is left. */
export function AllocationBar({ items = [], total, height = 14, formatValue = compact, restLabel = "Left", label = "Allocation", showList = true, columns = 1, onSelect, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  if (loading) return <Skeleton label="Loading allocation" style={{ display: "block", ...style }}><Skeleton height={height} />{showList ? <Skeleton variant="text" lines={3} gap={14} style={{ marginTop: 16 }} /> : null}</Skeleton>;
  const sum = items.reduce((n, it) => n + Math.max(0, it.value), 0), all = Math.max(sum, total || 0) || 1;
  const rest = total != null && total > sum ? total - sum : 0;
  const rows = [...items.map((it, i) => ({ ...it, color: seriesColor(it, i) })), ...(rest ? [{ label: restLabel, value: rest, rest: true }] : [])];
  return (
    <div role="group" aria-label={label} style={{ fontFamily: pixSans, ...style }}>
      <div aria-hidden="true" style={{ display: "flex", gap: 2, height, borderRadius: "var(--radius-md, 4px)", overflow: "hidden" }}>
        {rows.filter((r) => r.value > 0).map((r) => <div key={r.label} title={`${r.label} ${formatValue(r.value)}`} style={{ flex: `${r.value / all} 1 0`, minWidth: 3, background: r.rest ? "var(--zinc-200, #e4e4e7)" : r.color, transition: "flex-grow 300ms var(--ease, ease)" }} />)}
      </div>
      {showList ? (
        <ul style={{ display: "grid", gridTemplateColumns: columns > 1 ? `repeat(auto-fit, minmax(min(100%, 200px), 1fr))` : "minmax(0, 1fr)", gap: "0 32px", listStyle: "none", margin: "10px 0 0", padding: 0 }}>
          {rows.map((r) => {
            const body = (
              <>
                <span aria-hidden="true" style={{ width: 9, height: 9, flexShrink: 0, borderRadius: "var(--radius-sm, 2px)", background: r.rest ? "var(--zinc-300, #d4d4d8)" : r.color }} />
                <span style={{ flex: 1, minWidth: 0, textAlign: "left" }}>{r.label}{r.hint ? <span style={{ display: "block", font: `400 12px/1.45 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{r.hint}</span> : null}</span>
                <span style={{ font: `500 13px/1.5 ${pixMono}`, fontVariantNumeric: "tabular-nums" }}>{formatValue(r.value)}</span>
                <span style={{ width: 38, textAlign: "right", font: `400 12px/1.5 ${pixMono}`, color: "var(--fg2, #52525b)" }}>{share(r.value, all)}</span>
              </>
            );
            const row = { display: "flex", alignItems: "baseline", gap: 10, width: "100%", boxSizing: "border-box", padding: "7px 0", font: `400 13px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)" };
            return <li key={r.label}>{onSelect && !r.rest ? <button type="button" className="pix-o-focus" onClick={() => onSelect(r)} style={{ ...row, border: 0, background: "transparent", cursor: "pointer" }}>{body}</button> : <span style={row}>{body}</span>}</li>;
          })}
        </ul>
      ) : null}
    </div>
  );
}
