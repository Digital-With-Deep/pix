import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";

const ink = "var(--fg2, #52525b)", line = "var(--border-strong, #d4d4d8)", fill = "var(--surface, #fff)", soft = "var(--bg-muted, #f4f4f5)", accent = "var(--accent, #10b981)", fault = "var(--warning, #f59e0b)";
const card = (x, y, w, h, extra) => <rect x={x} y={y} width={w} height={h} rx="7" fill={fill} stroke={line} strokeWidth="1.5" {...extra} />;
const bar = (x, y, w, c = line) => <rect x={x} y={y} width={w} height="4" rx="2" fill={c} />;

// Each scene is drawn on a 160 by 120 grid from cards, bars and one accent mark.
const SCENES = {
  agent: () => <>
    <path d="M44 74H26M116 74h18M80 34V18" stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />
    <circle cx="80" cy="14" r="5" fill={fill} stroke={line} strokeWidth="1.5" /><circle cx="21" cy="74" r="5" fill={fill} stroke={line} strokeWidth="1.5" /><circle cx="139" cy="74" r="5" fill={fill} stroke={accent} strokeWidth="2" />
    <rect x="44" y="36" width="72" height="58" rx="14" fill={fill} stroke={ink} strokeWidth="1.8" />
    <rect x="54" y="50" width="52" height="24" rx="12" fill={soft} /><circle cx="69" cy="62" r="4" fill={ink} /><circle cx="91" cy="62" r="4" fill={ink} />
    <path d="M71 84h18" stroke={accent} strokeWidth="3" strokeLinecap="round" />
  </>,
  inbox: () => <>
    {card(38, 20, 84, 34, { opacity: 0.55 })}{card(30, 34, 100, 34, { opacity: 0.8 })}
    <path d="M22 62h34l7 12h34l7-12h34v30a8 8 0 01-8 8H30a8 8 0 01-8-8z" fill={fill} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
    {bar(42, 45, 40)}<circle cx="116" cy="47" r="5" fill={accent} />
  </>,
  search: () => <>
    {card(24, 22, 78, 24)}{card(24, 52, 78, 24)}{card(24, 82, 78, 18)}{bar(34, 32, 42)}{bar(34, 62, 30)}{bar(34, 89, 36)}
    <circle cx="106" cy="62" r="24" fill={fill} stroke={ink} strokeWidth="2" /><path d="M123 79l16 16" stroke={ink} strokeWidth="4" strokeLinecap="round" />
    <path d="M97 62h18M106 53v18" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
  </>,
  documents: () => <>
    <g transform="rotate(-9 58 60)">{card(34, 26, 48, 64)}</g><g transform="rotate(9 104 60)">{card(78, 26, 48, 64)}</g>
    <path d="M56 20h36l14 14v58a7 7 0 01-7 7H56a7 7 0 01-7-7V27a7 7 0 017-7z" fill={fill} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" /><path d="M92 20v14h14" fill="none" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
    {bar(60, 48, 34)}{bar(60, 58, 28)}{bar(60, 68, 34, accent)}{bar(60, 78, 20)}
  </>,
  connect: () => <>
    {card(18, 40, 42, 42)}{card(100, 40, 42, 42, { stroke: ink, strokeWidth: 1.8 })}
    <path d="M60 61h12M88 61h12" stroke={ink} strokeWidth="2" strokeLinecap="round" /><circle cx="80" cy="61" r="8" fill={fill} stroke={accent} strokeWidth="2.5" />
    <circle cx="39" cy="61" r="9" fill={soft} /><path d="M112 54h18M112 61h18M112 68h11" stroke={line} strokeWidth="3" strokeLinecap="round" />
  </>,
  secure: () => <>
    <path d="M80 14l40 14v30c0 24-17 40-40 48-23-8-40-24-40-48V28z" fill={fill} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M80 27l27 10v21c0 16-11 27-27 34-16-7-27-18-27-34V37z" fill={soft} /><path d="M67 60l9 9 18-19" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </>,
  error: () => <>
    {card(24, 26, 112, 72, { stroke: ink, strokeWidth: 1.8 })}<path d="M24 42h112" stroke={line} strokeWidth="1.5" /><circle cx="34" cy="34" r="2.5" fill={line} /><circle cx="42" cy="34" r="2.5" fill={line} /><circle cx="50" cy="34" r="2.5" fill={line} />
    <path d="M80 52v18" stroke={fault} strokeWidth="5" strokeLinecap="round" /><circle cx="80" cy="82" r="3.2" fill={fault} />
    <path d="M46 62l8 8-8 8M114 62l-8 8 8 8" fill="none" stroke={line} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </>,
  done: () => <>
    <circle cx="80" cy="60" r="36" fill={soft} /><circle cx="80" cy="60" r="26" fill={fill} stroke={ink} strokeWidth="1.8" /><path d="M69 60l8 8 15-16" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M80 10v8M80 102v8M30 60h8M122 60h8M45 25l6 6M109 89l6 6M115 25l-6 6M51 89l-6 6" stroke={line} strokeWidth="2.5" strokeLinecap="round" />
  </>,
};

/** A small line drawing for empty, error and success screens. It follows the theme and is decorative unless it has a `label`. */
export function Illustration({ name = "agent", size = 160, label, loading = false, style }) {
  const h = Math.round(size * 0.75);
  if (loading) return <Skeleton width={size} height={h} label="Loading illustration" style={style} />;
  const Scene = SCENES[name] || SCENES.agent;
  return <svg viewBox="0 0 160 120" width={size} height={h} fill="none" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false" style={{ display: "block", ...style }}>{Scene()}</svg>;
}
