import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, srOnly, ensureBasicsStyle, ensureStyle, useControllable } from "../../internal/basics.jsx";
import { useWidth } from "../../internal/chart.jsx";

const CSS = `.pix-tb-bar{transition:background 150ms}.pix-tb-handle::after{content:"";position:absolute;inset:0 -8px}`;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

/** Pick a period by dragging over a strip of days, weeks or months. The bars show where the activity is, and both ends move by keyboard. */
export function TimeBrush({ data = [], value, defaultValue, onChange, height = 56, formatValue, label = "Period", loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-tb-css", CSS); }, []);
  const last = Math.max(0, data.length - 1);
  const [range, setRange] = useControllable(value, defaultValue || [0, last], onChange);
  const [box, width] = useWidth(720);
  const track = React.useRef(null), drag = React.useRef(null);
  if (loading) return <Skeleton height={height + 22} label="Loading periods" style={style} />;
  const a = clamp(Math.min(range[0], range[1]), 0, last), b = clamp(Math.max(range[0], range[1]), 0, last);
  const max = Math.max(1, ...data.map((d) => d.value || 0));
  const n = data.length || 1, pct = (i) => (i / n) * 100;
  const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(width / 46))));
  const set = (x, y) => { const next = [clamp(Math.min(x, y), 0, last), clamp(Math.max(x, y), 0, last)]; if (next[0] !== a || next[1] !== b) setRange(next); };
  const at = (e) => { const r = track.current.getBoundingClientRect(); return clamp(Math.floor(((e.clientX - r.left) / (r.width || 1)) * n), 0, last); };
  const down = (e) => {
    if (e.button) return;
    const i = at(e), part = e.target.getAttribute("data-part");
    // An end moves alone, the middle moves both, and anywhere else starts a new period.
    drag.current = part === "start" ? { fixed: b } : part === "end" ? { fixed: a } : part === "window" && (a > 0 || b < last) ? { from: i, a, b } : { fixed: i };
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!part) set(i, i);
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const i = at(e);
    if (d.fixed != null) set(d.fixed, i);
    else { const by = clamp(i - d.from, -d.a, last - d.b); set(d.a + by, d.b + by); }
  };
  const key = (end) => (e) => {
    const step = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "PageDown" ? -3 : e.key === "PageUp" ? 3 : null;
    const to = e.key === "Home" ? (end === "start" ? 0 : a) : e.key === "End" ? (end === "start" ? b : last) : step != null ? (end === "start" ? clamp(a + step, 0, b) : clamp(b + step, a, last)) : null;
    if (to == null) return;
    e.preventDefault(); if (end === "start") set(to, b); else set(a, to);
  };
  const nameOf = (d) => (d ? d.name || d.label : "");
  const handle = (end, i) => (
    <span role="slider" tabIndex={0} aria-label={end === "start" ? "From" : "To"} aria-valuemin={end === "start" ? 0 : a} aria-valuemax={end === "start" ? b : last} aria-valuenow={i} aria-valuetext={nameOf(data[i])} data-part={end} onKeyDown={key(end)} className="pix-tb-handle pix-o-focus"
      style={{ position: "absolute", zIndex: 2, top: "50%", [end === "start" ? "left" : "right"]: -5, width: 10, height: 26, marginTop: -13, boxSizing: "border-box", cursor: "ew-resize", borderRadius: "var(--radius-md, 4px)", background: "var(--surface, #fff)", border: "2px solid var(--accent-solid, #047857)" }} />
  );
  return (
    <div ref={box} role="group" aria-label={label} style={{ fontFamily: pixSans, padding: "0 5px", ...style }}>
      <div ref={track} onPointerDown={down} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
        style={{ position: "relative", display: "flex", alignItems: "flex-end", height, touchAction: "pan-y", userSelect: "none", cursor: "crosshair", borderBottom: "1px solid var(--border, #e4e4e7)" }}>
        {data.map((d, i) => (
          <span key={i} aria-hidden="true" title={`${nameOf(d)}${d.value != null ? ` · ${formatValue ? formatValue(d.value) : d.value}` : ""}`} style={{ flex: 1, minWidth: 0, height: "100%", display: "flex", alignItems: "flex-end", padding: n > 40 ? "0 0.5px" : "0 2px", boxSizing: "border-box", pointerEvents: "none" }}>
            {d.value != null ? <span className="pix-tb-bar" style={{ width: "100%", height: `${Math.max(d.value > 0 ? 4 : 0, (d.value / max) * 82)}%`, background: i >= a && i <= b ? "var(--accent-solid, #047857)" : "var(--zinc-300, #d4d4d8)", borderRadius: "var(--radius-sm, 2px) var(--radius-sm, 2px) 0 0" }} /> : null}
          </span>
        ))}
        <div data-part="window" style={{ position: "absolute", top: 0, bottom: 0, left: `${pct(a)}%`, width: `${pct(b - a + 1)}%`, boxSizing: "border-box", cursor: a > 0 || b < last ? "grab" : "crosshair", background: "color-mix(in srgb, var(--accent-solid, #047857) 9%, transparent)", border: "1px solid var(--accent-solid, #047857)", borderRadius: "var(--radius-md, 4px)" }}>
          {handle("start", a)}{handle("end", b)}
        </div>
      </div>
      <div aria-hidden="true" style={{ position: "relative", height: 20 }}>
        {data.map((d, i) => (d.label && i % every === 0 ? <span key={i} style={{ position: "absolute", top: 5, left: `${pct(i + 0.5)}%`, transform: "translateX(-50%)", whiteSpace: "nowrap", font: `${i >= a && i <= b ? 600 : 400} 11px/1.4 ${pixSans}`, color: i >= a && i <= b ? "var(--fg1, #18181b)" : "var(--fg3, #6f6f7a)" }}>{d.label}</span> : null))}
      </div>
      <span role="status" style={srOnly}>{a === b ? nameOf(data[a]) : `${nameOf(data[a])} to ${nameOf(data[b])}`}</span>
    </div>
  );
}
