import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans } from "../../internal/basics.jsx";
import { ChartFrame, ChartTable, ChartTip, Legend, compact, seriesColor, useWidth } from "../../internal/chart.jsx";

/** Two or three things compared across the same five to eight scores, such as models across eval categories. Every axis runs from 0 to `max`. */
export function RadarChart({ axes = [], series = [], max = 100, rings = 4, height = 300, caption, hint, label, formatValue = compact, bare = false, loading = false, style }) {
  const [box, width] = useWidth(360);
  const [hot, setHot] = React.useState(null);
  if (loading) return <Skeleton label="Loading chart" style={{ display: "flex", justifyContent: "center", ...style }}><Skeleton variant="circle" width={height * 0.8} height={height * 0.8} /></Skeleton>;
  const n = axes.length, cx = width / 2, cy = height / 2, r = Math.max(30, Math.min(height / 2 - 30, width / 2 - 78));
  const at = (i, share) => { const t = (i / (n || 1)) * Math.PI * 2; return [cx + r * share * Math.sin(t), cy - r * share * Math.cos(t)]; };
  const poly = (f) => axes.map((_, i) => at(i, f(i)).map((v) => v.toFixed(1)).join(",")).join(" ");
  const share = (v) => Math.max(0, Math.min(1, (v || 0) / (max || 1)));
  const name = label || (typeof caption === "string" ? caption : "Radar chart");
  return (
    <ChartFrame caption={caption} hint={hint} bare={bare} label={name} style={style}>
      {series.length > 1 ? <Legend items={series.map((s, i) => ({ label: s.label, color: seriesColor(s, i) }))} style={{ marginBottom: 4 }} /> : null}
      <div ref={box} style={{ position: "relative", height }}>
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false" onPointerLeave={() => setHot(null)} style={{ display: "block", overflow: "visible" }}>
          {Array.from({ length: rings }, (_, k) => <polygon key={k} points={poly(() => (k + 1) / rings)} fill="none" stroke="var(--border, #e4e4e7)" strokeWidth="1" />)}
          {axes.map((a, i) => { const [x, y] = at(i, 1); return <line key={a} x1={cx} y1={cy} x2={x} y2={y} stroke={hot === i ? "var(--border-field, #8b8b95)" : "var(--border, #e4e4e7)"} strokeWidth="1" />; })}
          {series.map((s, i) => <polygon key={s.label} points={poly((j) => share(s.values[j]))} fill={seriesColor(s, i)} fillOpacity="0.1" stroke={seriesColor(s, i)} strokeWidth="2" strokeLinejoin="round" />)}
          {series.map((s, i) => axes.map((a, j) => { const [x, y] = at(j, share(s.values[j])); return <circle key={s.label + a} cx={x} cy={y} r="4" fill={seriesColor(s, i)} stroke="var(--surface, #fff)" strokeWidth="2" />; }))}
          {axes.map((a, i) => { const [x, y] = at(i, 1 + 15 / r); const side = Math.abs(x - cx) < 6 ? "middle" : x > cx ? "start" : "end"; return <text key={a} x={x} y={y + 4} textAnchor={side} style={{ font: `${hot === i ? 600 : 500} 12px ${pixSans}`, fill: hot === i ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)" }}>{a}</text>; })}
          {axes.map((a, i) => { const [x, y] = at(i, 1.25), h = Math.PI / (n || 1), t = (i / n) * Math.PI * 2, R = r * 1.5; return <polygon key={"hit" + a} points={`${cx},${cy} ${cx + R * Math.sin(t - h)},${cy - R * Math.cos(t - h)} ${x},${y} ${cx + R * Math.sin(t + h)},${cy - R * Math.cos(t + h)}`} fill="transparent" onPointerEnter={() => setHot(i)} onPointerDown={() => setHot(i)} />; })}
        </svg>
        {hot != null ? <ChartTip x={at(hot, 0.7)[0]} y={Math.max(0, Math.min(height - 80, at(hot, 0.7)[1] - 20))} width={width} title={axes[hot]} rows={series.map((s, i) => ({ label: s.label, color: seriesColor(s, i), value: formatValue(s.values[hot] || 0) }))} /> : null}
      </div>
      <ChartTable caption={name} head={["", ...series.map((s) => s.label)]} rows={axes.map((a, i) => [a, ...series.map((s) => formatValue(s.values[i] || 0))])} />
    </ChartFrame>
  );
}
