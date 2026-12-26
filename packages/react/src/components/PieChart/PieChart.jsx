import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, pixSans, pixMono } from "../../internal/basics.jsx";
import { ChartFrame, compact, seriesColor } from "../../internal/chart.jsx";

const arc = (cx, cy, r, inner, a, b) => {
  const p = (rad, t) => [cx + rad * Math.sin(t), cy - rad * Math.cos(t)];
  const big = b - a > Math.PI ? 1 : 0, f = ([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  return `M${f(p(r, a))}A${r} ${r} 0 ${big} 1 ${f(p(r, b))}` + (inner ? `L${f(p(inner, b))}A${inner} ${inner} 0 ${big} 0 ${f(p(inner, a))}Z` : `L${cx} ${cy}Z`);
};

/** Parts of one whole, as a ring or a pie, with every part named, valued and given its share beside it. Best with six parts or fewer: the rest become Other. */
export function PieChart({ data = [], variant = "donut", size = 168, caption, hint, label, center, centerLabel, formatValue = compact, maxSlices = 6, bare = false, onSelect, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  const [hot, setHot] = React.useState(null);
  if (loading) return <Skeleton label="Loading chart" style={{ display: "flex", alignItems: "center", gap: 20, ...style }}><Skeleton variant="circle" width={size} height={size} /><span style={{ flex: 1 }}><Skeleton variant="text" lines={4} gap={12} /></span></Skeleton>;
  const real = data.filter((d) => d.value > 0);
  const keep = real.length > maxSlices ? real.slice(0, maxSlices - 1) : real;
  const rest = real.length > maxSlices ? real.slice(maxSlices - 1) : [];
  const parts = rest.length ? [...keep, { label: "Other", value: rest.reduce((n, d) => n + d.value, 0), color: "var(--zinc-400, #9f9fa9)" }] : keep;
  const total = parts.reduce((n, d) => n + d.value, 0);
  const r = size / 2, inner = variant === "pie" ? 0 : r * 0.64;
  let a = 0;
  const slices = parts.map((d, i) => { const b = a + (total ? d.value / total : 0) * Math.PI * 2; const s = { d, i, a, b, color: seriesColor(d, i) }; a = b; return s; });
  const pct = (v) => { const n = (v / (total || 1)) * 100; return n > 0 && n < 1 ? "<1%" : `${Math.round(n)}%`; };
  const name = label || (typeof caption === "string" ? caption : "Pie chart");
  const shown = hot != null ? slices[hot] : null;
  return (
    <ChartFrame caption={caption} hint={hint} bare={bare} label={name} style={style}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px 24px" }}>
        <div style={{ position: "relative", width: size, height: size, flexShrink: 0, margin: "0 auto" }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false" onPointerLeave={() => setHot(null)} style={{ display: "block" }}>
            {!slices.length ? <circle cx={r} cy={r} r={r - (r - inner) / 2} fill="none" stroke="var(--zinc-200, #e4e4e7)" strokeWidth={r - inner} /> : null}
            {slices.length === 1 ? <path fillRule="evenodd" d={`M${r} 0a${r} ${r} 0 110 ${size}a${r} ${r} 0 110-${size}z` + (inner ? `M${r} ${r - inner}a${inner} ${inner} 0 110 ${inner * 2}a${inner} ${inner} 0 110-${inner * 2}z` : "")} fill={slices[0].color} onPointerEnter={() => setHot(0)} />
              : slices.map((s) => <path key={s.d.label} d={arc(r, r, r - 1, inner, s.a, s.b)} fill={s.color} stroke="var(--surface, #fff)" strokeWidth="2" strokeLinejoin="round" opacity={hot == null || hot === s.i ? 1 : 0.4} onPointerEnter={() => setHot(s.i)} onClick={onSelect ? () => onSelect(s.d) : undefined} style={{ transition: "opacity 120ms", cursor: onSelect ? "pointer" : undefined }} />)}
          </svg>
          {variant !== "pie" ? (
            <div aria-hidden="true" style={{ position: "absolute", inset: r - inner + 4, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", pointerEvents: "none", overflow: "hidden" }}>
              <span style={{ font: `600 ${Math.max(14, Math.round(size * 0.13))}px/1.15 ${pixSans}`, letterSpacing: "-0.01em", color: "var(--fg1, #18181b)" }}>{shown ? formatValue(shown.d.value) : center != null ? center : formatValue(total)}</span>
              <span style={{ font: `500 12px/1.35 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{shown ? shown.d.label : centerLabel != null ? centerLabel : "Total"}</span>
            </div>
          ) : null}
        </div>
        <ul aria-label={name} style={{ flex: "1 1 170px", minWidth: 0, listStyle: "none", margin: 0, padding: 0 }}>
          {slices.map((s) => {
            const Row = onSelect ? "button" : "div";
            return (
              <li key={s.d.label} style={{ borderTop: s.i ? "1px solid var(--divider, #f4f4f5)" : 0 }}>
                <Row type={onSelect ? "button" : undefined} onClick={onSelect ? () => onSelect(s.d) : undefined} onPointerEnter={() => setHot(s.i)} onPointerLeave={() => setHot(null)} onFocus={() => setHot(s.i)} onBlur={() => setHot(null)} className={onSelect ? "pix-o-focus" : undefined}
                  style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", boxSizing: "border-box", padding: "7px 2px", border: 0, background: "transparent", textAlign: "left", cursor: onSelect ? "pointer" : "default", font: `400 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>
                  <span aria-hidden="true" style={{ width: 9, height: 9, flexShrink: 0, borderRadius: "var(--radius-sm, 2px)", background: s.color }} />
                  <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.d.label}</span>
                  <span style={{ font: `500 12px/1.4 ${pixMono}` }}>{formatValue(s.d.value)}</span>
                  <span style={{ width: 36, textAlign: "right", font: `400 12px/1.4 ${pixMono}`, color: "var(--fg2, #52525b)" }}>{pct(s.d.value)}</span>
                </Row>
              </li>
            );
          })}
        </ul>
      </div>
    </ChartFrame>
  );
}
