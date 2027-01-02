import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
const bcFont = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";

function BarChartBase({ series = [], data = [], caption, hint, summary, height = 130, bare = false, stacked = false, formatValue, style }) {
  const sum = d => (d.values || []).reduce((n, v) => n + v, 0);
  const max = Math.max(1, ...data.flatMap(d => (stacked ? [sum(d)] : d.values || [])));
  const say = v => (formatValue ? formatValue(v) : v);
  // With many groups only some labels fit; the last one always shows.
  const every = Math.max(1, Math.ceil(data.length / 12));
  return (
    <div style={{ ...(bare ? null : { background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))", overflow: "hidden" }), fontFamily: bcFont, ...style }}>
      {(caption || hint) && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 8, padding: bare ? "0 0 10px" : "12px 16px 0" }}>
          {caption && <span style={{ font: `600 14px/1.4 ${bcFont}`, color: "var(--fg1, #18181b)" }}>{caption}</span>}
          {hint && <span style={{ marginLeft: "auto", font: `400 12px/1.4 ${bcFont}`, color: "var(--fg2, #52525b)" }}>{hint}</span>}
        </div>
      )}
      <div style={{ padding: bare ? 0 : "14px 16px 12px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
          {series.map(s => (
            <span key={s.label} style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `500 11px ${bcFont}`, color: "var(--fg2, #52525b)" }}>
              <span style={{ width: 9, height: 9, borderRadius: "var(--radius-sm, 2px)", background: s.color }} />{s.label}
            </span>
          ))}
          {summary && <span style={{ marginLeft: "auto", fontFamily: "var(--font-mono, ui-monospace, monospace)", fontSize: 11, color: "var(--fg3, #6f6f7a)" }}>{summary}</span>}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: data.length > 16 ? 2 : 10, height, marginTop: 16, borderBottom: "1px solid var(--border, #e4e4e7)" }}>
          {data.map(d => (
            <div key={d.label} style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: stacked ? "column-reverse" : "row", alignItems: stacked ? "center" : "flex-end", justifyContent: stacked ? "flex-start" : "center", gap: stacked ? 1 : 2, height: "100%" }}>
              {(d.values || []).map((v, i) => (
                <div key={i} title={`${d.label} · ${series[i] ? series[i].label : ""} ${say(v)}`}
                  style={{ ...(stacked ? { width: "100%", maxWidth: 40 } : { flex: 1, minWidth: 0, maxWidth: 18 }), height: `${(v / max) * 100}%`, background: series[i] ? series[i].color : "var(--zinc-300, #d4d4d8)" }} />
              ))}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: data.length > 16 ? 2 : 10, marginTop: 6 }}>
          {data.map((d, i) => (
            <div key={d.label} style={{ flex: 1, minWidth: 0, textAlign: "center", font: `400 11px ${bcFont}`, color: "var(--fg3, #6f6f7a)", whiteSpace: every > 1 ? "nowrap" : undefined }}>{(data.length - 1 - i) % every === 0 ? d.label : ""}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** With `loading`, renders a skeleton in this component's own footprint instead of its content. */
export function BarChart(props) {
  if (props.loading) return <Skeleton.Chart bars={(props.data || []).length || 12} height={props.height || 130} style={props.style} />;
  return <BarChartBase {...props} />;
}
