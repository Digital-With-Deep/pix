import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, pixMono, usePixId, useControllable } from "../../internal/basics.jsx";

const CSS = `.pix-cp-hue{-webkit-appearance:none;appearance:none;width:100%;height:14px;margin:0;border-radius:999px;cursor:pointer;background:linear-gradient(to right,red,#ff0,lime,cyan,blue,#f0f,red)}
.pix-cp-hue::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:var(--h);border:3px solid var(--pix-cp-ring,#fff);box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.pix-cp-hue::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:var(--h);border:3px solid var(--pix-cp-ring,#fff);box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.pix-cp-hue:focus-visible,.pix-cp-area:focus-visible{outline:2px solid var(--focus-ring,#047857);outline-offset:2px}`;
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const clamp = (n) => Math.max(0, Math.min(1, n));
function toHex(v) { const m = HEX.exec(String(v || "").trim()); if (!m) return null; const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]; return "#" + h.toLowerCase(); }
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
function toHsv(hex) { const [r, g, b] = rgb(hex), max = Math.max(r, g, b), d = max - Math.min(r, g, b); const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, max ? d / max : 0, max]; }
function fromHsv([h, s, v]) { const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); }; return "#" + [f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join(""); }
const lum = (hex) => { const c = rgb(hex).map((x) => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** Pick a colour from swatches, by dragging, or by hex. With `contrastWith` it says whether text on that colour can be read. */
export function ColorPicker({ value, defaultValue = "#3b82f6", onChange, swatches, label, contrastWith, showArea = true, disabled = false, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-cp-css", CSS); }, []);
  const id = usePixId("pix-cp-");
  const [current, setCurrent] = useControllable(value, defaultValue, onChange);
  const hex = toHex(current) || "#000000";
  const [hsv, setHsv] = React.useState(() => toHsv(hex));
  const [text, setText] = React.useState(null);
  const area = React.useRef(null);
  // Greys have no hue, so keep the last one instead of snapping the slider to red.
  const live = fromHsv(hsv) === hex ? hsv : (() => { const n = toHsv(hex); return n[1] === 0 ? [hsv[0], 0, n[2]] : n; })();
  if (loading) return <Skeleton label="Loading colours" style={{ width: 240, maxWidth: "100%", ...style }}>{showArea ? <Skeleton height={140} /> : null}<Skeleton height={36} style={{ marginTop: 12 }} /></Skeleton>;
  const put = (next) => { if (disabled) return; setHsv(next); setText(null); setCurrent(fromHsv(next)); };
  const drag = (e) => { const r = area.current.getBoundingClientRect(); put([live[0], clamp((e.clientX - r.left) / r.width), clamp(1 - (e.clientY - r.top) / r.height)]); };
  const onKey = (e) => { const s = e.shiftKey ? 0.1 : 0.02, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key]; if (m) { e.preventDefault(); put([live[0], clamp(live[1] + m[0]), clamp(live[2] + m[1])]); } };
  const typed = text != null ? text : hex.toUpperCase();
  const type = (v) => { setText(v); const h = /^#?[0-9a-f]{6}$/i.test(v.trim()) ? toHex(v) : null; if (h) { setHsv(toHsv(h)); setCurrent(h); } };
  const bad = text != null && !toHex(text);
  const against = contrastWith ? toHex(contrastWith) : null, c = against ? ratio(hex, against) : 0;
  return (
    <fieldset disabled={disabled} style={{ width: 240, maxWidth: "100%", minWidth: 0, margin: 0, padding: 0, border: 0, fontFamily: pixSans, opacity: disabled ? 0.55 : 1, ...style }}>
      {label ? <legend style={{ padding: 0, marginBottom: 8, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}</legend> : null}
      {showArea ? (
        <>
          <div ref={area} className="pix-cp-area" role="slider" tabIndex={disabled ? -1 : 0} aria-label="Saturation and brightness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(live[1] * 100)} aria-valuetext={`Saturation ${Math.round(live[1] * 100)}%, brightness ${Math.round(live[2] * 100)}%`}
            onKeyDown={onKey} onPointerDown={(e) => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); drag(e); }} onPointerMove={(e) => { if (e.buttons && e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); }}
            style={{ position: "relative", height: 140, borderRadius: "var(--radius-lg, 6px)", touchAction: "none", cursor: "crosshair", background: `linear-gradient(to top, black, transparent), linear-gradient(to right, white, ${fromHsv([live[0], 1, 1])})` }}>
            <span aria-hidden="true" style={{ position: "absolute", left: `${live[1] * 100}%`, top: `${(1 - live[2]) * 100}%`, width: 16, height: 16, margin: "-8px 0 0 -8px", boxSizing: "border-box", borderRadius: 999, background: hex, border: "3px solid var(--pix-cp-ring, #ffffff)", boxShadow: "0 0 0 1px rgba(0,0,0,0.35)" }} />
          </div>
          <input type="range" className="pix-cp-hue" min={0} max={359} value={Math.round(live[0])} onChange={(e) => put([Number(e.target.value), live[1], live[2]])} aria-label="Hue" style={{ display: "block", marginTop: 12, "--h": fromHsv([live[0], 1, 1]) }} />
        </>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: showArea ? 12 : 0 }}>
        <span aria-hidden="true" style={{ width: 36, height: 36, flexShrink: 0, boxSizing: "border-box", borderRadius: "var(--radius-md, 4px)", background: hex, border: "1px solid var(--border-strong, #d4d4d8)" }} />
        <input value={typed} onChange={(e) => type(e.target.value)} onBlur={() => { const h = text != null && toHex(text); if (h) { setHsv(toHsv(h)); setCurrent(h); } setText(null); }} aria-label="Hex colour" aria-invalid={bad || undefined} spellCheck={false} maxLength={7} className="pix-o-focus"
          style={{ flex: 1, minWidth: 0, height: 36, boxSizing: "border-box", padding: "0 10px", border: `1px solid ${bad ? "var(--danger, #ef4444)" : "var(--border-field, #8b8b95)"}`, borderRadius: "var(--radius-md, 4px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", font: `500 14px ${pixMono}` }} />
      </div>
      {against ? <p id={id + "-c"} role="status" style={{ margin: "8px 0 0", font: `400 12px/1.45 ${pixSans}`, color: c >= 4.5 ? "var(--fg2, #52525b)" : "var(--fault, #b45309)" }}><b style={{ fontFamily: pixMono, fontWeight: 600 }}>{c.toFixed(1)}:1</b> {c >= 4.5 ? "Text on this colour can be read." : c >= 3 ? "Only large text on this colour can be read." : "Text on this colour is hard to read."}</p> : null}
      {swatches && swatches.length ? (
        <div role="group" aria-label="Swatches" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
          {swatches.map((s) => { const v = typeof s === "string" ? s : s.value, h = toHex(v), on = h === hex; return (
            <button key={v} type="button" aria-label={typeof s === "string" ? h : s.label} title={typeof s === "string" ? h : s.label} aria-pressed={on} onClick={() => { setHsv(toHsv(h)); setText(null); setCurrent(h); }} className="pix-o-focus"
              style={{ width: 26, height: 26, padding: 0, boxSizing: "border-box", borderRadius: 999, background: h, border: "1px solid var(--border-strong, #d4d4d8)", boxShadow: on ? "0 0 0 2px var(--surface, #fff), 0 0 0 4px var(--fg1, #18181b)" : "none", cursor: "pointer" }} />); })}
        </div>
      ) : null}
    </fieldset>
  );
}
