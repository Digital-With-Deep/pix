// Shared by LineChart, PieChart, RadarChart and ActivityGauge: the series palette, axis ticks, legend, tooltip and data table.
import * as React from "react";
import { pixSans, pixMono, srOnly } from "./basics.jsx";

/** Series colours in fixed order. Neighbours stay apart for colour-blind readers; none is a claim, truth or fault colour. */
export const CHART_COLORS = ["var(--chart-1, #3b82f6)", "var(--chart-2, #ea580c)", "var(--chart-3, #0d9488)", "var(--chart-4, #8b5cf6)", "var(--chart-5, #a16207)", "var(--chart-6, #db2777)"];
/** Past six series, colours stop meaning anything: the rest are grey. */
export const seriesColor = (s, i) => (s && s.color) || CHART_COLORS[i] || "var(--zinc-400, #9f9fa9)";

/** Round axis values from 0 (or below it) to at least `max`. */
export function niceTicks(min, max, count = 4) {
  const lo = Math.min(0, min), hi = max > lo ? max : lo + 1;
  const raw = (hi - lo) / count, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
  const out = [];
  for (let v = Math.floor(lo / step) * step; v < hi + step * 0.999; v += step) out.push(Number(v.toPrecision(12)));
  return out;
}

export const compact = (n) => {
  const a = Math.abs(n);
  if (a >= 1e9) return `${Number((n / 1e9).toFixed(1))}B`;
  if (a >= 1e6) return `${Number((n / 1e6).toFixed(1))}M`;
  if (a >= 1e4) return `${Number((n / 1e3).toFixed(1))}K`;
  return Number(n.toFixed(2)).toLocaleString("en-US");
};

/** Width of an element, followed as it changes. Starts at `initial` so the server and the first client render agree. */
export function useWidth(initial) {
  const ref = React.useRef(null);
  const [w, setW] = React.useState(initial);
  React.useEffect(() => {
    if (!ref.current) return;
    const read = () => ref.current && ref.current.clientWidth && setW(ref.current.clientWidth);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const o = new ResizeObserver(read);
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return [ref, w];
}

export function ChartFrame({ caption, hint, bare, children, label, style }) {
  return (
    <figure aria-label={label} style={{ margin: 0, minWidth: 0, fontFamily: pixSans, ...(bare ? null : { background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))" }), ...style }}>
      {caption || hint ? (
        <figcaption style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 8, padding: bare ? "0 0 10px" : "12px 16px 0" }}>
          {caption ? <span style={{ font: `600 14px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{caption}</span> : null}
          {hint ? <span style={{ marginLeft: "auto", font: `400 12px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{hint}</span> : null}
        </figcaption>
      ) : null}
      <div style={{ padding: bare ? 0 : "12px 16px 14px" }}>{children}</div>
    </figure>
  );
}

export function Legend({ items, line = false, style }) {
  return (
    <ul style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", listStyle: "none", margin: 0, padding: 0, ...style }}>
      {items.map((s) => (
        <li key={s.label} style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `500 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>
          <span aria-hidden="true" style={{ width: line ? 14 : 9, height: line ? 3 : 9, borderRadius: "var(--radius-sm, 2px)", background: s.color }} />{s.label}
        </li>
      ))}
    </ul>
  );
}

/** The floating readout: values first, names after. Positioned by the chart, never clipped to it. */
export function ChartTip({ x, y, width, title, rows }) {
  const left = x > width / 2;
  return (
    <div aria-hidden="true" style={{ position: "absolute", top: y, left: left ? undefined : x + 12, right: left ? width - x + 12 : undefined, zIndex: 5, pointerEvents: "none", minWidth: 120, padding: "8px 10px", borderRadius: "var(--radius-md, 4px)",
      background: "var(--surface, #fff)", border: "1px solid var(--border-strong, #d4d4d8)", boxShadow: "var(--shadow-md, 0 4px 10px rgb(0 0 0 / 0.08))", color: "var(--fg1, #18181b)" }}>
      {title != null ? <div style={{ marginBottom: 4, font: `500 11px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{title}</div> : null}
      {rows.map((r) => (
        <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap", font: `400 12px/1.6 ${pixSans}`, color: "var(--fg2, #52525b)" }}>
          <span style={{ width: 10, height: 3, borderRadius: "var(--radius-sm, 2px)", background: r.color }} />
          <b style={{ font: `600 12px/1.6 ${pixMono}`, color: "var(--fg1, #18181b)" }}>{r.value}</b>{r.label}
        </div>
      ))}
    </div>
  );
}

/** The same numbers as a table, for screen readers. */
export function ChartTable({ caption, head, rows }) {
  return (
    <div style={srOnly}>
      <table>
        {caption ? <caption>{caption}</caption> : null}
        <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>))}</tr>)}</tbody>
      </table>
    </div>
  );
}
