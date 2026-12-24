import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureStyle, pixSans, usePixId } from "../../internal/basics.jsx";

const CSS = `@keyframes pix-pg-slide{0%{left:-40%}100%{left:100%}}@keyframes pix-pg-turn{to{transform:rotate(360deg)}}
.pix-pg-ind{position:absolute;top:0;height:100%;width:40%;animation:pix-pg-slide 1.4s var(--ease,ease-in-out) infinite}.pix-pg-turn{transform-origin:center;animation:pix-pg-turn 1.2s linear infinite}
@media (prefers-reduced-motion:reduce){.pix-pg-ind{animation-duration:4s}.pix-pg-turn{animation-duration:6s}}`;
const FILL = { neutral: "var(--fg1, #18181b)", accent: "var(--accent, #10b981)", info: "var(--info, #3b82f6)", warning: "var(--warning, #f59e0b)", danger: "var(--danger, #ef4444)" };
const BAR = { sm: 4, md: 8, lg: 12 };
const RING = { sm: 40, md: 64, lg: 104 };

/** How far one task has got, as a bar or a ring. Leave `value` out when the length is unknown and it moves without a number. */
export function Progress({ value, max = 100, variant = "bar", label, hint, showValue, formatValue, tone = "neutral", size = "md", children, loading = false, style }) {
  React.useEffect(() => ensureStyle("pix-pg-css", CSS), []);
  const id = usePixId("pix-pg-");
  const ringSize = typeof size === "number" ? size : RING[size] || RING.md;
  if (loading) return variant === "ring" ? <Skeleton variant="circle" width={ringSize} height={ringSize} label="Loading progress" style={style} /> : <Skeleton height={BAR[size] || 8} label="Loading progress" style={style} />;
  const known = value != null && !Number.isNaN(Number(value));
  const share = known ? Math.max(0, Math.min(1, value / (max || 1))) : 0;
  const text = known ? (formatValue ? formatValue(value, max) : `${Math.round(share * 100)}%`) : null;
  const aria = { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": max, "aria-valuenow": known ? value : undefined, "aria-valuetext": text || "In progress",
    "aria-labelledby": label ? id + "-l" : undefined, "aria-label": label ? undefined : "Progress", "aria-describedby": hint ? id + "-h" : undefined };
  const fill = FILL[tone] || FILL.neutral, track = "var(--zinc-200, #e4e4e7)";

  if (variant === "ring") {
    const w = Math.max(4, Math.round(ringSize * 0.1)), r = (ringSize - w) / 2, c = 2 * Math.PI * r;
    const show = showValue != null ? showValue : ringSize >= 56;
    return (
      <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 8, fontFamily: pixSans, ...style }}>
        <div {...aria} style={{ position: "relative", width: ringSize, height: ringSize }}>
          <svg viewBox={`0 0 ${ringSize} ${ringSize}`} width={ringSize} height={ringSize} aria-hidden="true" focusable="false" className={known ? undefined : "pix-pg-turn"}>
            <circle cx={ringSize / 2} cy={ringSize / 2} r={r} fill="none" stroke={track} strokeWidth={w} />
            {!known || share > 0 ? <circle cx={ringSize / 2} cy={ringSize / 2} r={r} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeDasharray={`${c * (known ? share : 0.25)} ${c}`} transform={`rotate(-90 ${ringSize / 2} ${ringSize / 2})`} style={{ transition: "stroke-dasharray 300ms var(--ease, ease)" }} /> : null}
          </svg>
          {children || (show && text) ? <span style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", font: `600 ${Math.max(12, Math.round(ringSize * 0.22))}px/1.1 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{children || text}</span> : null}
        </div>
        {label ? <span id={id + "-l"} style={{ font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)", textAlign: "center" }}>{label}</span> : null}
        {hint ? <span id={id + "-h"} style={{ font: `400 12px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)", textAlign: "center" }}>{hint}</span> : null}
      </div>
    );
  }
  const h = BAR[size] || BAR.md, show = showValue != null ? showValue : !!label;
  return (
    <div style={{ fontFamily: pixSans, width: "100%", ...style }}>
      {label || (show && text) ? (
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 6, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>
          <span id={label ? id + "-l" : undefined}>{label}</span>
          {show && text ? <span aria-hidden="true" style={{ fontVariantNumeric: "tabular-nums", color: "var(--fg2, #52525b)" }}>{text}</span> : null}
        </div>
      ) : null}
      <div {...aria} style={{ position: "relative", height: h, borderRadius: h, background: track, overflow: "hidden" }}>
        {known ? <div style={{ width: `${share * 100}%`, height: "100%", borderRadius: h, background: fill, transition: "width 300ms var(--ease, ease)" }} /> : <div className="pix-pg-ind" style={{ borderRadius: h, background: fill }} />}
      </div>
      {hint ? <div id={id + "-h"} style={{ marginTop: 6, font: `400 12px/1.45 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{hint}</div> : null}
    </div>
  );
}
