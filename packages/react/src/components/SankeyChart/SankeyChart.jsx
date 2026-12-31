import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, pixMono, srOnly, ensureBasicsStyle } from "../../internal/basics.jsx";
import { ChartFrame, ChartTable, compact, seriesColor, useWidth } from "../../internal/chart.jsx";
import { layoutSankey } from "../../internal/sankey.js";

const clip = (text, room) => { const n = Math.max(6, Math.floor(room / 6.8)); return text.length > n ? text.slice(0, n - 1).trimEnd() + "\u2026" : text; };

/** Where an amount comes from and where it goes, as bands between columns. Point at a part, or tab to it, to follow its bands. */
export function SankeyChart({ nodes = [], links = [], height = 320, minWidth = 560, formatValue = compact, caption, hint, label, bare = false, onSelect, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  const [box, width] = useWidth(720);
  const [on, setOn] = React.useState(null);
  if (loading) return <Skeleton height={height} label="Loading chart" style={style} />;
  const w = Math.max(minWidth, width), pad = 22;
  const g = layoutSankey({ nodes, links, width: w, height: height - pad * 2 });
  const ink = new Map(nodes.map((n, i) => [n.id, seriesColor(n, i)]));
  const name = label || (typeof caption === "string" ? caption : "Flow chart");
  const lit = (l) => on == null || l.source === on || l.target === on;
  const room = g.columns > 1 ? w / (g.columns - 1) - 40 : w;
  const names = new Map(g.nodes.map((n) => [n.id, n.label]));
  const now = on != null && g.nodes.find((n) => n.id === on);
  return (
    <ChartFrame caption={caption} hint={hint} bare={bare} label={name} style={style}>
      <div ref={box} style={{ overflowX: "auto", overflowY: "hidden" }}>
        <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="group" aria-label={name} style={{ display: "block" }} onPointerLeave={() => setOn(null)}>
          <g transform={`translate(0 ${pad})`}>
            {g.links.map((l, i) => <path key={i} d={l.path} fill="none" stroke={ink.get(l.color === "target" ? l.target : l.source)} strokeWidth={Math.max(1, l.h)} strokeOpacity={lit(l) ? (on == null ? 0.22 : 0.42) : 0.07} style={{ transition: "stroke-opacity 150ms" }} />)}
            {g.nodes.map((n) => {
              const right = n.last && !n.first, tx = right ? n.x - 8 : n.x + 20, mid = n.y + n.h / 2;
              const said = `${n.label}, ${formatValue(n.value)}`;
              return (
                <g key={n.id} tabIndex={0} role={onSelect ? "button" : "img"} aria-label={said} className="pix-o-focus" onPointerEnter={() => setOn(n.id)} onFocus={() => setOn(n.id)} onBlur={() => setOn(null)}
                  onClick={onSelect ? () => onSelect(n) : undefined} onKeyDown={onSelect ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(n); } } : undefined} style={{ cursor: onSelect ? "pointer" : "default" }}>
                  <rect x={right ? tx - 130 : n.x} y={mid - Math.max(n.h, 30) / 2} width={150} height={Math.max(n.h, 30)} fill="transparent" />
                  <rect x={n.x} y={n.y} width={12} height={n.h} rx={2} fill={ink.get(n.id)} />
                  <text x={tx} y={mid - 2} textAnchor={right ? "end" : "start"} style={{ font: `500 12px ${pixSans}`, fill: "var(--fg1, #18181b)" }}>{clip(n.label, room)}</text>
                  <text x={tx} y={mid + 12} textAnchor={right ? "end" : "start"} style={{ font: `400 11px ${pixMono}`, fill: "var(--fg2, #52525b)" }}>{formatValue(n.value)}</text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <span role="status" style={srOnly}>{now ? [...now.in.map((l) => `${formatValue(l.value)} from ${names.get(l.source)}`), ...now.out.map((l) => `${formatValue(l.value)} to ${names.get(l.target)}`)].join(", ") : ""}</span>
      <ChartTable caption={name} head={["From", "To", "Amount"]} rows={g.links.map((l) => [names.get(l.source), names.get(l.target), formatValue(l.value)])} />
    </ChartFrame>
  );
}
