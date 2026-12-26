import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, pixSans, srOnly } from "../../internal/basics.jsx";
import { ChartFrame, ChartTable, ChartTip, Legend, compact, niceTicks, seriesColor, useWidth } from "../../internal/chart.jsx";

const path = (pts) => {
  let d = "", pen = false;
  pts.forEach((p) => { if (!p) { pen = false; return; } d += `${pen ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; pen = true; });
  return d;
};

/** Change over time, for up to six series on one scale. Point at it, or focus it and use the arrow keys, to read every value at that moment. */
export function LineChart({ data = [], series = [], area = false, height = 220, caption, hint, label, formatValue = compact, reference, min, max, bare = false, legend, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  const [box, width] = useWidth(600);
  const [at, setAt] = React.useState(null);
  if (loading) return <Skeleton.Chart bars={12} height={height} style={style} />;
  const list = series.length ? series : [{ label: "Value" }];
  const all = data.flatMap((d) => d.values || []).filter((v) => v != null);
  const ticks = niceTicks(min != null ? min : Math.min(0, ...all), max != null ? max : Math.max(0, ...all, reference ? reference.value * 1.08 : 0));
  const lo = ticks[0], hi = ticks[ticks.length - 1];
  const names = ticks.map((t) => formatValue(t));
  const padL = Math.max(...names.map((t) => String(t).length)) * 6.6 + 12, padR = 14, padT = 10, padB = 24;
  const w = Math.max(80, width), pw = w - padL - padR, ph = height - padT - padB;
  const x = (i) => padL + (data.length > 1 ? (i / (data.length - 1)) * pw : pw / 2);
  const y = (v) => padT + ph - ((v - lo) / (hi - lo || 1)) * ph;
  const every = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(pw / 64))));
  const point = (e) => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.round(((e.clientX - r.left - padL) / (pw || 1)) * (data.length - 1)); setAt(Math.max(0, Math.min(data.length - 1, i))); };
  const onKey = (e) => {
    const last = data.length - 1, now = at == null ? last : at;
    const to = e.key === "ArrowLeft" ? now - 1 : e.key === "ArrowRight" ? now + 1 : e.key === "Home" ? 0 : e.key === "End" ? last : e.key === "Escape" ? null : undefined;
    if (to === undefined) return;
    e.preventDefault(); setAt(to === null ? null : Math.max(0, Math.min(last, to)));
  };
  const name = label || (typeof caption === "string" ? caption : "Line chart");
  const row = at != null ? data[at] : null;
  const read = row ? `${row.label}: ${list.map((s, i) => `${s.label} ${row.values[i] == null ? "no data" : formatValue(row.values[i])}`).join(", ")}` : "";
  const showLegend = legend != null ? legend : list.length > 1;
  return (
    <ChartFrame caption={caption} hint={hint} bare={bare} label={name} style={style}>
      {showLegend ? <Legend line items={list.map((s, i) => ({ label: s.label, color: seriesColor(s, i) }))} style={{ marginBottom: 8 }} /> : null}
      <div ref={box} style={{ position: "relative", height }}>
        <svg width="100%" height={height} viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" tabIndex={data.length ? 0 : undefined} role="img" aria-label={`${name}. Use the arrow keys to read each point.`} className="pix-o-focus"
          onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} onKeyDown={onKey} onBlur={() => setAt(null)} style={{ display: "block", touchAction: "pan-y", borderRadius: "var(--radius-md, 4px)" }}>
          {ticks.map((t, i) => (
            <g key={t}><line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke={t === 0 ? "var(--border-strong, #d4d4d8)" : "var(--border, #e4e4e7)"} strokeWidth="1" />
              <text x={padL - 8} y={y(t) + 4} textAnchor="end" style={{ font: `400 11px ${pixSans}`, fill: "var(--fg2, #52525b)", fontVariantNumeric: "tabular-nums" }}>{names[i]}</text></g>
          ))}
          {data.map((d, i) => ((data.length - 1 - i) % every === 0 ? <text key={i} x={x(i)} y={height - 6} textAnchor={i === data.length - 1 && data.length > 1 ? "end" : i === 0 && data.length > 1 ? "start" : "middle"} style={{ font: `400 11px ${pixSans}`, fill: "var(--fg2, #52525b)" }}>{d.label}</text> : null))}
          {area ? list.map((s, i) => { const pts = data.map((d, j) => (d.values[i] == null ? null : [x(j), y(d.values[i])])); if (pts.some((p) => !p) || !pts.length) return null; return <path key={s.label} d={`${path(pts)}L${pts[pts.length - 1][0]} ${y(Math.max(0, lo))}L${pts[0][0]} ${y(Math.max(0, lo))}Z`} fill={seriesColor(s, i)} opacity="0.1" />; }) : null}
          {reference ? <g><line x1={padL} x2={w - padR} y1={y(reference.value)} y2={y(reference.value)} stroke="var(--fg2, #52525b)" strokeWidth="1.5" strokeDasharray="6 4" /><text x={w - padR} y={y(reference.value) - 6} textAnchor="end" style={{ font: `500 11px ${pixSans}`, fill: "var(--fg2, #52525b)" }}>{reference.label} {formatValue(reference.value)}</text></g> : null}
          {row ? <line x1={x(at)} x2={x(at)} y1={padT} y2={padT + ph} stroke="var(--border-field, #8b8b95)" strokeWidth="1" /> : null}
          {list.map((s, i) => <path key={s.label} d={path(data.map((d, j) => (d.values[i] == null ? null : [x(j), y(d.values[i])])))} fill="none" stroke={seriesColor(s, i)} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />)}
          {list.map((s, i) => { const j = row ? at : data.length - 1; const v = data[j] && data[j].values[i]; return v == null ? null : <circle key={s.label} cx={x(j)} cy={y(v)} r="4" fill={seriesColor(s, i)} stroke="var(--surface, #fff)" strokeWidth="2" />; })}
        </svg>
        {row ? <ChartTip x={x(at)} y={padT} width={w} title={row.label} rows={list.map((s, i) => ({ label: s.label, color: seriesColor(s, i), value: row.values[i] == null ? "No data" : formatValue(row.values[i]) }))} /> : null}
        <span role="status" style={srOnly}>{read}</span>
      </div>
      <ChartTable caption={name} head={["", ...list.map((s) => s.label)]} rows={data.map((d) => [d.label, ...list.map((_, i) => (d.values[i] == null ? "No data" : formatValue(d.values[i])))])} />
    </ChartFrame>
  );
}

/** A word-sized line with no axes, to sit beside a number. Give it a `label` that says what the trend is. */
export function Sparkline({ values = [], width = 96, height = 28, color, area = true, label, loading = false, style }) {
  if (loading) return <Skeleton width={width} height={height} label="Loading trend" style={style} />;
  const lo = Math.min(...values), hi = Math.max(...values), n = values.length;
  const ink = color || "var(--chart-1, #3b82f6)";
  const pts = values.map((v, i) => [n > 1 ? 3 + (i / (n - 1)) * (width - 6) : width / 2, height - 4 - ((v - lo) / (hi - lo || 1)) * (height - 8)]);
  const end = pts[n - 1];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false" style={{ display: "block", overflow: "visible", ...style }}>
      {area && n > 1 ? <path d={`${path(pts)}L${end[0]} ${height}L${pts[0][0]} ${height}Z`} fill={ink} opacity="0.1" /> : null}
      <path d={path(pts)} fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {end ? <circle cx={end[0]} cy={end[1]} r="2.5" fill={ink} /> : null}
    </svg>
  );
}
