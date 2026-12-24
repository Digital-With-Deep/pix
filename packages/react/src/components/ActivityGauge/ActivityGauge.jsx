import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, pixMono } from "../../internal/basics.jsx";
import { compact, seriesColor } from "../../internal/chart.jsx";

/** Up to four measures, each against its own target, as rings around one headline number. The list beside it says every value in words. */
export function ActivityGauge({ items = [], size = 176, center, centerLabel, label = "Activity", formatValue = compact, showList = true, loading = false, style }) {
  if (loading) return <Skeleton label="Loading gauge" style={{ display: "flex", alignItems: "center", gap: 20, ...style }}><Skeleton variant="circle" width={size} height={size} />{showList ? <span style={{ flex: 1 }}><Skeleton variant="text" lines={3} gap={14} /></span> : null}</Skeleton>;
  const rings = items.slice(0, 4), w = Math.max(6, Math.round(size * 0.065)), gap = 4;
  return (
    <div role="group" aria-label={label} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 24px", fontFamily: pixSans, ...style }}>
      <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false" style={{ display: "block" }}>
          {rings.map((it, i) => {
            const r = size / 2 - w / 2 - i * (w + gap), c = 2 * Math.PI * r, share = Math.max(0, Math.min(1, it.value / (it.max || 100)));
            return <g key={it.label} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
              <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={seriesColor(it, i)} strokeOpacity="0.16" strokeWidth={w} />
              {share > 0 ? <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={seriesColor(it, i)} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${c * share} ${c}`} style={{ transition: "stroke-dasharray 300ms var(--ease, ease)" }} /> : null}
            </g>;
          })}
        </svg>
        {center != null || centerLabel != null ? (
          <div style={{ position: "absolute", inset: rings.length * (w + gap), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
            <span style={{ font: `600 ${Math.max(14, Math.round(size * 0.13))}px/1.15 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{center}</span>
            <span style={{ font: `500 11px/1.35 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{centerLabel}</span>
          </div>
        ) : null}
      </div>
      <ul style={{ flex: "1 1 150px", minWidth: 0, listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10, ...(showList ? null : { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)" }) }}>
        {rings.map((it, i) => (
          <li key={it.label} style={{ display: "flex", alignItems: "flex-start", gap: 9 }}>
            <span aria-hidden="true" style={{ width: 9, height: 9, marginTop: 5, flexShrink: 0, borderRadius: 999, background: seriesColor(it, i) }} />
            <span style={{ minWidth: 0 }}><span style={{ display: "block", font: `500 13px/1.45 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{it.label}</span>
              <span style={{ font: `400 12px/1.45 ${pixMono}`, color: "var(--fg2, #52525b)" }}>{(it.format || formatValue)(it.value)} of {(it.format || formatValue)(it.max || 100)}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
