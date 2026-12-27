import * as React from "react";
import { ensureStyle, pixSans, srOnly } from "../../internal/basics.jsx";

const CSS = `@keyframes pix-sp-turn{to{transform:rotate(360deg)}}@keyframes pix-sp-dot{0%,80%,100%{opacity:.25;transform:scale(.8)}40%{opacity:1;transform:none}}@keyframes pix-sp-bar{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}
.pix-sp-turn{animation:pix-sp-turn 800ms linear infinite}.pix-sp-dot{animation:pix-sp-dot 1.2s ease-in-out infinite}.pix-sp-bar{transform-origin:center;animation:pix-sp-bar 900ms ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.pix-sp-turn{animation-duration:3s}.pix-sp-dot{animation-duration:3s;transform:none}.pix-sp-bar{animation:none}}`;
const SIZES = { sm: 16, md: 24, lg: 40 };

/** Work under way with no known length. `label` says what is happening, and is always read out even when `showLabel` is off. */
export function Spinner({ variant = "ring", size = "md", label = "Loading", showLabel = false, detail, layout = "row", color = "var(--fg1, #18181b)", style }) {
  React.useEffect(() => ensureStyle("pix-sp-css", CSS), []);
  const px = typeof size === "number" ? size : SIZES[size] || SIZES.md;
  const mark = variant === "dots" ? (
    <span style={{ display: "inline-flex", alignItems: "center", gap: px * 0.18, height: px }}>{[0, 1, 2].map((i) => <span key={i} className="pix-sp-dot" style={{ width: px * 0.26, height: px * 0.26, borderRadius: 999, background: color, animationDelay: `${i * 160}ms` }} />)}</span>
  ) : variant === "bars" ? (
    <span style={{ display: "inline-flex", alignItems: "center", gap: px * 0.12, height: px }}>{[0, 1, 2, 3].map((i) => <span key={i} className="pix-sp-bar" style={{ width: Math.max(2, px * 0.12), height: "100%", borderRadius: "var(--radius-sm, 2px)", background: color, animationDelay: `${i * 120}ms` }} />)}</span>
  ) : (
    <svg className="pix-sp-turn" viewBox="0 0 24 24" width={px} height={px} fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" focusable="false" style={{ display: "block" }}><circle cx="12" cy="12" r="9.5" stroke="var(--zinc-200, #e4e4e7)" /><path d="M12 2.5a9.5 9.5 0 019.5 9.5" /></svg>
  );
  const col = layout === "column";
  return (
    <span role="status" style={{ display: "inline-flex", flexDirection: col ? "column" : "row", alignItems: "center", gap: col ? 12 : 9, textAlign: col ? "center" : "left", fontFamily: pixSans, ...style }}>
      <span aria-hidden="true" style={{ display: "inline-flex", flexShrink: 0 }}>{mark}</span>
      {showLabel ? (
        <span style={{ minWidth: 0 }}><span style={{ display: "block", font: `500 ${px >= 40 ? 16 : 13}px/1.45 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}</span>
          {detail ? <span style={{ display: "block", font: `400 12px/1.45 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{detail}</span> : null}</span>
      ) : <span style={srOnly}>{label}</span>}
    </span>
  );
}
