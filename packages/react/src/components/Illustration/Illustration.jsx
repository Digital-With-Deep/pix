import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";

const ink = "var(--fg2, #52525b)", line = "var(--border-strong, #d4d4d8)", fill = "var(--surface, #fff)", soft = "var(--bg-muted, #f4f4f5)", accent = "var(--accent, #10b981)", fault = "var(--warning, #f59e0b)";
const card = (x, y, w, h, extra) => <rect x={x} y={y} width={w} height={h} rx="7" fill={fill} stroke={line} strokeWidth="1.5" {...extra} />;
const pen = { fill, stroke: ink, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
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
  chat: () => <>
    <path d="M29 22h70a7 7 0 017 7v22a7 7 0 01-7 7H45l-11 9v-9h-5a7 7 0 01-7-7V29a7 7 0 017-7z" fill={fill} stroke={line} strokeWidth="1.5" strokeLinejoin="round" />{bar(34, 34, 42)}
    <path d="M61 48h70a7 7 0 017 7v26a7 7 0 01-7 7h-5v11l-12-11H61a7 7 0 01-7-7V55a7 7 0 017-7z" {...pen} />{bar(68, 61, 52)}{bar(68, 71, 32, accent)}
  </>,
  approve: () => <>
    {card(42, 16, 76, 24, { opacity: 0.55 })}{card(28, 26, 104, 74, { stroke: ink, strokeWidth: 1.8 })}
    <circle cx="47" cy="45" r="8" fill={soft} /><circle cx="47" cy="43" r="3" fill={line} /><path d="M42 50a5 4 0 0110 0" fill={line} />{bar(62, 38, 46)}{bar(62, 47, 28)}<path d="M28 63h104" stroke={line} strokeWidth="1.5" />
    <rect x="40" y="73" width="40" height="16" rx="8" fill={accent} /><path d="M55 81l4 4 7-7" stroke={fill} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /><rect x="88" y="73" width="32" height="16" rx="8" stroke={line} strokeWidth="1.5" />
  </>,
  calendar: () => <>
    {card(28, 24, 104, 78, { stroke: ink, strokeWidth: 1.8 })}<path d="M28 44h104" stroke={line} strokeWidth="1.5" /><path d="M52 17v14M108 17v14" {...pen} strokeWidth="2.5" />
    {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={39 + c * 17.5} y={52 + r * 15.5} width="11" height="10" rx="3" fill={r === 1 && c === 3 ? accent : soft} />))}
  </>,
  chart: () => <>
    <path d="M36 36h96M36 57h96M36 78h96" stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />
    {[[44, 72], [66, 60], [88, 66]].map(([x, y]) => <path key={x} d={`M${x} 98V${y + 4}a4 4 0 014-4h6a4 4 0 014 4v${94 - y}z`} fill={soft} stroke={line} strokeWidth="1.5" />)}
    <path d="M110 98V38a4 4 0 014-4h6a4 4 0 014 4v60z" fill={accent} /><path d="M28 20v70a8 8 0 008 8h98" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
  </>,
  gallery: () => <>
    {card(48, 16, 84, 60, { opacity: 0.55 })}{card(38, 24, 88, 62, { opacity: 0.8 })}{card(26, 33, 92, 66, { stroke: ink, strokeWidth: 1.8 })}
    <path d="M34 86l20-21 16 16 12-11 26 21H36a2 2 0 01-2-2z" fill={soft} stroke={line} strokeWidth="1.8" strokeLinejoin="round" /><circle cx="94" cy="52" r="7" fill={accent} />
  </>,
  team: () => <>
    {[44, 116].map((x) => <React.Fragment key={x}><circle cx={x} cy="50" r="10" fill={fill} stroke={line} strokeWidth="1.5" /><path d={`M${x - 19} 88v-3a19 19 0 0138 0v3z`} fill={fill} stroke={line} strokeWidth="1.5" strokeLinejoin="round" /></React.Fragment>)}
    <circle cx="80" cy="38" r="14" {...pen} /><path d="M53 94v-7a27 27 0 0154 0v7z" {...pen} />
    <circle cx="107" cy="92" r="11" fill={fill} stroke={accent} strokeWidth="2.5" /><path d="M107 87v10M102 92h10" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
  </>,
  mail: () => <>
    <path d="M28 52l46-32a10 10 0 0112 0l46 32" fill={soft} stroke={line} strokeWidth="1.5" strokeLinejoin="round" />{card(42, 24, 76, 60)}{bar(54, 36, 52)}{bar(54, 46, 34, accent)}
    <path d="M28 52l45 28a13 13 0 0014 0l45-28v42a8 8 0 01-8 8H36a8 8 0 01-8-8z" {...pen} />
  </>,
  upload: () => <>
    <rect x="22" y="42" width="116" height="60" rx="10" stroke={line} strokeWidth="1.8" strokeDasharray="5 5" />
    <path d="M61 16h28l13 13v46a6 6 0 01-6 6H61a6 6 0 01-6-6V22a6 6 0 016-6z" {...pen} /><path d="M89 16v13h13" {...pen} fill="none" />
    <path d="M78.5 66V42M68.5 51l10-10 10 10" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />{bar(58, 89, 44)}
  </>,
  key: () => <>
    {card(34, 22, 92, 76, { opacity: 0.55 })}{bar(46, 32, 34)}{bar(46, 84, 22)}<rect x="16" y="43" width="128" height="34" rx="9" {...pen} />
    <circle cx="35" cy="60" r="7" stroke={ink} strokeWidth="2" /><path d="M42 60h17M54 60v6M59 60v5" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    {[74, 86, 98, 110].map((x) => <circle key={x} cx={x} cy="60" r="3" fill={line} />)}<path d="M122 52v16" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
  </>,
  locked: () => <>
    {card(26, 20, 108, 80)}{bar(38, 32, 18)}{bar(38, 42, 12)}{bar(106, 32, 16)}{bar(38, 84, 14)}{bar(108, 84, 14)}
    <path d="M66 58V47a14 14 0 0128 0v11" stroke={ink} strokeWidth="1.8" /><rect x="57" y="57" width="46" height="36" rx="8" {...pen} />
    <circle cx="80" cy="72" r="4.5" fill={accent} /><path d="M80 73v8" stroke={accent} strokeWidth="3" strokeLinecap="round" />
  </>,
  missing: () => <>
    {card(14, 38, 40, 50)}{bar(23, 49, 20)}{bar(23, 58, 14)}{card(106, 38, 40, 50)}{bar(115, 49, 20)}{bar(115, 58, 14)}
    <rect x="59" y="26" width="42" height="68" rx="8" stroke={ink} strokeWidth="1.8" strokeDasharray="5 5" /><path d="M72.5 54a7.5 7.5 0 1111.5 6.3c-2.7 1.7-4 3.2-4 6.2" stroke={accent} strokeWidth="3" strokeLinecap="round" /><circle cx="80" cy="74" r="2.2" fill={accent} />
  </>,
  offline: () => <>
    <path d="M10 90c18 0 4-26 26-26M150 90c-18 0-4-26-26-26" stroke={line} strokeWidth="2.5" strokeLinecap="round" />
    <rect x="34" y="48" width="26" height="32" rx="7" {...pen} /><path d="M60 57h9M60 71h9" stroke={ink} strokeWidth="3" strokeLinecap="round" /><rect x="100" y="48" width="26" height="32" rx="7" {...pen} /><path d="M100 57h8M100 71h8" stroke={line} strokeWidth="3" strokeLinecap="round" />
    <path d="M84.5 40V26M73 43l-7-11M96 43l7-11" stroke={fault} strokeWidth="3" strokeLinecap="round" />
  </>,
  running: () => <>
    {card(28, 18, 104, 84, { stroke: ink, strokeWidth: 1.8 })}<circle cx="48" cy="37" r="7" fill={soft} /><path d="M45 37l2.5 2.5 4-4.5" stroke={ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />{bar(64, 35, 52)}
    <circle cx="48" cy="60" r="7" stroke={line} strokeWidth="2.5" /><path d="M48 53a7 7 0 017 7" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />{bar(64, 58, 38, ink)}
    <circle cx="48" cy="83" r="7" stroke={line} strokeWidth="1.5" strokeDasharray="3 3" />{bar(64, 81, 46)}
  </>,
  knowledge: () => <>
    <path d="M80 62l46 19-46 19-46-19z" fill={fill} stroke={line} strokeWidth="1.5" strokeLinejoin="round" /><path d="M80 43l46 19-46 19-46-19z" fill={fill} stroke={line} strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M80 24l46 19-46 19-46-19z" {...pen} /><path d="M80 35l19 8-19 8-19-8z" fill={accent} />
  </>,
  billing: () => <>
    {card(18, 46, 124, 44, { opacity: 0.8 })}<path d="M18 58h124" stroke={line} strokeWidth="5" />
    <path d="M57 14h46a7 7 0 017 7v83l-7.5-6-7.5 6-7.5-6-7.5 6-7.5-6-7.5 6-7.5-6-7.5 6V21a7 7 0 017-7z" {...pen} />{bar(60, 28, 40)}{bar(60, 42, 20)}{bar(92, 42, 8)}{bar(60, 52, 24)}{bar(92, 52, 8)}
    <path d="M60 66h40" stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />{bar(60, 76, 16, ink)}{bar(86, 76, 14, accent)}
  </>,
  alerts: () => <>
    <circle cx="80" cy="58" r="44" fill={soft} /><path d="M80 14v8M71 88a9 9 0 0018 0" stroke={ink} strokeWidth="1.8" strokeLinecap="round" fill={fill} />
    <path d="M80 22c-17 0-27 12-27 28v18l-8 14a4 4 0 003.5 6h63a4 4 0 003.5-6l-8-14V50c0-16-10-28-27-28z" {...pen} />{bar(66, 72, 28)}
    <circle cx="105" cy="34" r="9" fill={accent} stroke={fill} strokeWidth="3" />
  </>,
};

/** A small line drawing for empty, error, waiting and success screens. It follows the theme and is decorative unless it has a `label`. */
export function Illustration({ name = "agent", size = 160, label, loading = false, style }) {
  const h = Math.round(size * 0.75);
  if (loading) return <Skeleton width={size} height={h} label="Loading illustration" style={style} />;
  const Scene = SCENES[name] || SCENES.agent;
  return <svg viewBox="0 0 160 120" width={size} height={h} fill="none" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false" style={{ display: "block", ...style }}>{Scene()}</svg>;
}
