import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";

const TONES = {
  neutral: { ink: "var(--fg1, #18181b)", soft: "var(--zinc-100, #f4f4f5)", solid: "var(--zinc-900, #18181b)", on: "var(--fg-inverse, #fff)" },
  accent: { ink: "var(--accent-fg, #047857)", soft: "var(--accent-bg, #ecfdf5)", solid: "var(--accent-fg, #047857)", on: "var(--fg-inverse, #fff)" },
  info: { ink: "var(--blue-700, #1d4ed8)", soft: "var(--blue-50, #eff6ff)", solid: "var(--blue-700, #1d4ed8)", on: "var(--fg-inverse, #fff)" },
  warning: { ink: "var(--amber-700, #b45309)", soft: "var(--amber-50, #fffbeb)", solid: "var(--amber-700, #b45309)", on: "var(--fg-inverse, #fff)" },
  danger: { ink: "var(--red-700, #b91c1c)", soft: "var(--red-50, #fef2f2)", solid: "var(--red-700, #b91c1c)", on: "var(--fg-inverse, #fff)" },
  control: { ink: "var(--control, #6d28d9)", soft: "var(--control-bg, #f5f3ff)", solid: "var(--control, #6d28d9)", on: "var(--fg-inverse, #fff)" },
};
const SIZES = { sm: [32, 16], md: [40, 20], lg: [48, 24], xl: [56, 28] };

/** An icon on a tinted, solid, outlined or ringed tile, to head a dialog, a card or an empty state. Decorative unless it has a `label`. */
export function FeaturedIcon({ iconPath, children, tone = "neutral", variant = "soft", size = "md", shape = "square", label, loading = false, style }) {
  const [box, icon] = SIZES[size] || SIZES.md;
  if (loading) return <Skeleton variant={shape === "circle" ? "circle" : "block"} width={box} height={box} label="Loading icon" style={style} />;
  const t = TONES[tone] || TONES.neutral;
  const look = variant === "solid" ? { background: t.solid, color: t.on }
    : variant === "outline" ? { background: "var(--surface, #fff)", color: t.ink, border: "1px solid var(--border-strong, #d4d4d8)", boxShadow: "var(--shadow-xs, 0 1px 2px rgb(0 0 0 / 0.04))" }
    : variant === "ring" ? { background: t.soft, color: t.ink, boxShadow: `0 0 0 5px var(--surface, #fff), 0 0 0 6px ${t.soft}, inset 0 0 0 1px ${t.soft}`, margin: 6 }
    : { background: t.soft, color: t.ink };
  return (
    <span role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: box, height: box, boxSizing: "border-box", borderRadius: shape === "circle" ? 999 : Math.round(box * 0.2), ...look, ...style }}>
      {children || <svg viewBox="0 0 24 24" width={icon} height={icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={iconPath || "M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 100 8 4 4 0 000-8z"} /></svg>}
    </span>
  );
}
