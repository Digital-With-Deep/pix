import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
const pixFont = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";

function RateBarsBase({ rows = [], caption, hint, threshold = 90, bare = false, style }) {
  return (
    <div style={{ ...(bare ? null : { background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))", overflow: "hidden" }), fontFamily: pixFont, ...style }}>
      {(caption || hint) && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: 8, padding: bare ? "0 0 10px" : "12px 16px 0" }}>
          {caption && <span style={{ font: `600 14px/1.4 ${pixFont}`, color: "var(--fg1, #18181b)" }}>{caption}</span>}
          {hint && <span style={{ marginLeft: "auto", font: `400 12px/1.4 ${pixFont}`, color: "var(--fg2, #52525b)" }}>{hint}</span>}
        </div>
      )}
      <div>
        {rows.map((r, i) => {
          const bad = r.tone ? r.tone === "danger" : r.value < threshold;
          const ink = bad ? "var(--red-700, #b91c1c)" : "var(--fg1, #18181b)";
          return (
            <div key={r.name} style={{ padding: bare ? (i === 0 ? "0 0 14px" : "14px 0") : "14px 16px", borderTop: i === 0 ? "none" : "1px solid var(--divider, #f4f4f5)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
                <span style={{ flex: "0 1 220px", minWidth: 0, fontFamily: "var(--font-mono, ui-monospace, monospace)", fontSize: 13, color: "var(--fg1, #18181b)" }}>{r.name}</span>
                <span style={{ flex: "1 1 200px", minWidth: 80, height: 6, background: "var(--zinc-100, #f4f4f5)", borderRadius: "var(--radius-md, 4px)", overflow: "hidden" }}>
                  <span style={{ display: "block", width: `${Math.max(0, Math.min(100, r.value))}%`, height: "100%", background: bad ? "var(--red-600, #dc2626)" : "var(--success, #10b981)" }} />
                </span>
                <span style={{ flex: "0 0 48px", textAlign: "right", font: `700 13px ${pixFont}`, fontVariantNumeric: "tabular-nums", color: ink }}>{r.value}%</span>
              </div>
              {r.note && <div style={{ font: `400 12px ${pixFont}`, color: "var(--fg3, #6f6f7a)", marginTop: 8, maxWidth: "78ch" }}>{r.note}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** With `loading`, renders a skeleton in this component's own footprint instead of its content. */
export function RateBars(props) {
  if (props.loading) return <Skeleton.List rows={5} glyph={false} twoLine={false} style={props.style} />;
  return <RateBarsBase {...props} />;
}
