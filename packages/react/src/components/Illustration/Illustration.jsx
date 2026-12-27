import * as React from "react";
import { ensureStyle } from "../../internal/basics.jsx";
import { Skeleton } from "../Skeleton/Skeleton.jsx";

// Hover motion. A part says how it moves with data-il, and where with --m (and --n), --d (delay) and --o (starting opacity).
const CSS = `@keyframes pix-il-move{45%{transform:var(--m)}}@keyframes pix-il-enter{from{opacity:var(--o);transform:var(--m)}}@keyframes pix-il-shake{20%,60%{transform:var(--m)}40%,80%{transform:var(--n)}}@keyframes pix-il-draw{from{stroke-dasharray:1 1;stroke-dashoffset:1;opacity:0}8%{opacity:1}to{stroke-dasharray:1 1;stroke-dashoffset:0}}@keyframes pix-il-spin{to{transform:rotate(360deg)}}
.pix-illustration [data-il]{transform-box:view-box}[data-il=move]{--a:pix-il-move .8s cubic-bezier(.45,0,.4,1)}[data-il=enter]{--a:pix-il-enter .6s cubic-bezier(.22,1,.36,1)}[data-il=shake]{--a:pix-il-shake .7s ease-in-out}[data-il=draw]{--a:pix-il-draw .5s cubic-bezier(.65,0,.35,1)}[data-il=spin]{--a:pix-il-spin 1.4s cubic-bezier(.5,0,.3,1)}
.pix-illustration--hover:hover [data-il],:is(a,button,[role=button]):is(:hover,:focus-visible) .pix-illustration--hover [data-il],.pix-illustration-trigger:is(:hover,:focus-within) .pix-illustration--hover [data-il]{animation:var(--a) var(--d) backwards}
@media (prefers-reduced-motion:reduce){.pix-illustration [data-il]{animation:none!important}}`;
const part = (kind, at, d, vars) => ({ "data-il": kind, style: { transformOrigin: at.replace(/(\d)(?= |$)/g, "$1px"), "--d": `${d}s`, ...vars } });
/** Goes to `m` and comes back. */
const move = (m, at = "80 60", d = 0) => part("move", at, d, { "--m": m });
/** Arrives from `m`. */
const enter = (m, at = "80 60", d = 0, o = 0) => part("enter", at, d, { "--m": m, "--o": o });
const shake = (m, n, at = "80 60", d = 0) => part("shake", at, d, { "--m": m, "--n": n });
/** Draws its line from start to end. */
const draw = (d = 0) => ({ pathLength: 1, "data-il": "draw", style: { "--d": `${d}s` } });
const spin = (at) => part("spin", at, 0);
const g = (attrs, ...kids) => React.createElement("g", attrs, ...kids);

const ink = "var(--fg2, #52525b)", line = "var(--border-strong, #d4d4d8)", fill = "var(--surface, #fff)", soft = "var(--bg-muted, #f4f4f5)", accent = "var(--accent, #10b981)", fault = "var(--warning, #f59e0b)";
const card = (x, y, w, h, extra) => <rect x={x} y={y} width={w} height={h} rx="7" fill={fill} stroke={line} strokeWidth="1.5" {...extra} />;
const pen = { fill, stroke: ink, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
const edge = { stroke: ink, strokeWidth: 1.8 };
const bar = (x, y, w, c = line, extra) => <rect x={x} y={y} width={w} height="4" rx="2" fill={c} {...extra} />;
/** A bar that is written in from the left. */
const write = (x, y, w, c, d) => bar(x, y, w, c, enter("scaleX(0)", `${x} ${y}`, d, 1));

const person = (c, r, f, s) => { const x = 28 + c * 26, y = 26 + r * 32; return <React.Fragment key={`${c}${r}`}><circle cx={x} cy={y} r="5.5" fill={f} stroke={s} strokeWidth="1.5" /><path d={`M${x - 9.5} ${y + 17}a9.5 8.5 0 0119 0z`} fill={f} stroke={s} strokeWidth="1.5" strokeLinejoin="round" /></React.Fragment>; };

// Each scene is drawn on a 160 by 120 grid from cards, bars and one accent mark, and acts out what it shows on hover.
const SCENES = {
  agent: () => <>
    <path d="M44 74H26M116 74h18M80 34V18" stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />
    <circle cx="80" cy="14" r="5" fill={fill} stroke={line} strokeWidth="1.5" /><circle cx="21" cy="74" r="5" fill={fill} stroke={line} strokeWidth="1.5" /><circle cx="139" cy="74" r="5" fill={fill} stroke={accent} strokeWidth="2" {...move("scale(1.4)", "139 74", 0.35)} />
    <rect x="44" y="36" width="72" height="58" rx="14" {...edge} fill={fill} />
    <rect x="54" y="50" width="52" height="24" rx="12" fill={soft} />{g(move("translateX(7px)"), <circle cx="69" cy="62" r="4" fill={ink} />, <circle cx="91" cy="62" r="4" fill={ink} />)}
    <path d="M71 84h18" stroke={accent} strokeWidth="3" strokeLinecap="round" {...move("scaleX(1.35)", "80 84", 0.35)} />
  </>,
  inbox: () => <>
    {card(38, 20, 84, 34, { opacity: 0.55 })}{g(enter("translateY(-12px)"), card(30, 34, 100, 34, { opacity: 0.8 }), bar(42, 45, 40), <circle cx="116" cy="47" r="5" fill={accent} {...enter("scale(0)", "116 47", 0.4, 1)} />)}
    <path d="M22 62h34l7 12h34l7-12h34v30a8 8 0 01-8 8H30a8 8 0 01-8-8z" fill={fill} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
  </>,
  search: () => <>
    {card(24, 22, 78, 24)}{card(24, 52, 78, 24)}{card(24, 82, 78, 18)}{bar(34, 32, 42)}{bar(34, 62, 30)}{bar(34, 89, 36)}
    {g(move("translate(-16px,-14px)"), <circle cx="106" cy="62" r="24" fill={fill} stroke={ink} strokeWidth="2" />, <path d="M123 79l16 16" stroke={ink} strokeWidth="4" strokeLinecap="round" />, <path d="M97 62h18M106 53v18" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />)}
  </>,
  documents: () => <>
    {g(move("rotate(-6deg)", "70 96"), <g transform="rotate(-9 58 60)">{card(34, 26, 48, 64)}</g>)}{g(move("rotate(6deg)", "90 96"), <g transform="rotate(9 104 60)">{card(78, 26, 48, 64)}</g>)}
    <path d="M56 20h36l14 14v58a7 7 0 01-7 7H56a7 7 0 01-7-7V27a7 7 0 017-7z" fill={fill} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" /><path d="M92 20v14h14" fill="none" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
    {bar(60, 48, 34)}{bar(60, 58, 28)}{write(60, 68, 34, accent, 0.25)}{bar(60, 78, 20)}
  </>,
  connect: () => <>
    {g(enter("translateX(-10px)", "80 60", 0, 1), card(18, 40, 42, 42), <circle cx="39" cy="61" r="9" fill={soft} />, <path d="M60 61h12" stroke={ink} strokeWidth="2" strokeLinecap="round" />)}
    {g(enter("translateX(10px)", "80 60", 0, 1), card(100, 40, 42, 42, edge), <path d="M112 54h18M112 61h18M112 68h11" stroke={line} strokeWidth="3" strokeLinecap="round" />, <path d="M88 61h12" stroke={ink} strokeWidth="2" strokeLinecap="round" />)}
    <circle cx="80" cy="61" r="8" fill={fill} stroke={accent} strokeWidth="2.5" {...move("scale(1.3)", "80 61", 0.25)} />
  </>,
  secure: () => <>
    <path d="M80 14l40 14v30c0 24-17 40-40 48-23-8-40-24-40-48V28z" fill={fill} stroke={ink} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M80 27l27 10v21c0 16-11 27-27 34-16-7-27-18-27-34V37z" fill={soft} {...enter("scale(.7)", "80 58")} /><path d="M67 60l9 9 18-19" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" {...draw(0.25)} />
  </>,
  error: () => <>
    {card(24, 26, 112, 72, edge)}<path d="M24 42h112" stroke={line} strokeWidth="1.5" /><circle cx="34" cy="34" r="2.5" fill={line} /><circle cx="42" cy="34" r="2.5" fill={line} /><circle cx="50" cy="34" r="2.5" fill={line} />
    {g(shake("rotate(9deg)", "rotate(-9deg)", "80 85"), <path d="M80 52v18" stroke={fault} strokeWidth="5" strokeLinecap="round" />, <circle cx="80" cy="82" r="3.2" fill={fault} />)}
    <path d="M46 62l8 8-8 8" fill="none" stroke={line} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...move("translateX(-5px)")} /><path d="M114 62l-8 8 8 8" fill="none" stroke={line} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...move("translateX(5px)")} />
  </>,
  done: () => <>
    <circle cx="80" cy="60" r="36" fill={soft} /><circle cx="80" cy="60" r="26" fill={fill} stroke={ink} strokeWidth="1.8" /><path d="M69 60l8 8 15-16" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" {...draw()} />
    <path d="M80 10v8M80 102v8M30 60h8M122 60h8M45 25l6 6M109 89l6 6M115 25l-6 6M51 89l-6 6" stroke={line} strokeWidth="2.5" strokeLinecap="round" {...enter("scale(.72)", "80 60", 0.35)} />
  </>,
  chat: () => <>
    <path d="M29 22h70a7 7 0 017 7v22a7 7 0 01-7 7H45l-11 9v-9h-5a7 7 0 01-7-7V29a7 7 0 017-7z" fill={fill} stroke={line} strokeWidth="1.5" strokeLinejoin="round" />{bar(34, 34, 42)}
    {g(enter("translateY(10px)"), <path d="M61 48h70a7 7 0 017 7v26a7 7 0 01-7 7h-5v11l-12-11H61a7 7 0 01-7-7V55a7 7 0 017-7z" {...pen} />, write(68, 61, 52, line, 0.2), write(68, 71, 32, accent, 0.4))}
  </>,
  approve: () => <>
    {card(42, 16, 76, 24, { opacity: 0.55 })}{card(28, 26, 104, 74, edge)}
    <circle cx="47" cy="45" r="8" fill={soft} /><circle cx="47" cy="43" r="3" fill={line} /><path d="M42 50a5 4 0 0110 0" fill={line} />{bar(62, 38, 46)}{bar(62, 47, 28)}<path d="M28 63h104" stroke={line} strokeWidth="1.5" />
    {g(move("scale(.88)", "60 81"), <rect x="40" y="73" width="40" height="16" rx="8" fill={accent} />, <path d="M55 81l4 4 7-7" stroke={fill} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...draw(0.35)} />)}<rect x="88" y="73" width="32" height="16" rx="8" stroke={line} strokeWidth="1.5" />
  </>,
  calendar: () => <>
    {card(28, 24, 104, 78, edge)}<path d="M28 44h104" stroke={line} strokeWidth="1.5" /><path d="M52 17v14M108 17v14" {...pen} strokeWidth="2.5" />
    {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={39 + c * 17.5} y={52 + r * 15.5} width="11" height="10" rx="3" fill={soft} />))}
    <rect x="91.5" y="67.5" width="11" height="10" rx="3" fill={accent} {...enter("translateX(-52.5px)", "80 60", 0, 1)} />
  </>,
  chart: () => <>
    <path d="M36 36h96M36 57h96M36 78h96" stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />
    {[[44, 72], [66, 60], [88, 66]].map(([x, y], i) => <path key={x} d={`M${x} 98V${y + 4}a4 4 0 014-4h6a4 4 0 014 4v${94 - y}z`} fill={soft} stroke={line} strokeWidth="1.5" {...enter("scaleY(.15)", "80 98", i * 0.08, 1)} />)}
    <path d="M110 98V38a4 4 0 014-4h6a4 4 0 014 4v60z" fill={accent} {...enter("scaleY(.08)", "80 98", 0.24, 1)} /><path d="M28 20v70a8 8 0 008 8h98" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
  </>,
  gallery: () => <>
    {card(48, 16, 84, 60, { opacity: 0.55, ...move("translate(6px,-5px)") })}{card(38, 24, 88, 62, { opacity: 0.8, ...move("translate(3px,-2px)") })}{card(26, 33, 92, 66, edge)}
    <circle cx="94" cy="52" r="7" fill={accent} {...enter("translate(-14px,24px)", "80 60", 0.1)} /><path d="M34 86l20-21 16 16 12-11 26 21H36a2 2 0 01-2-2z" fill={soft} stroke={line} strokeWidth="1.8" strokeLinejoin="round" />
  </>,
  team: () => <>
    {[44, 116].map((x) => <g key={x} {...enter(`translateX(${x < 80 ? 14 : -14}px)`)}><circle cx={x} cy="50" r="10" fill={fill} stroke={line} strokeWidth="1.5" /><path d={`M${x - 19} 88v-3a19 19 0 0138 0v3z`} fill={fill} stroke={line} strokeWidth="1.5" strokeLinejoin="round" /></g>)}
    <circle cx="80" cy="38" r="14" {...pen} /><path d="M53 94v-7a27 27 0 0154 0v7z" {...pen} />
    {g(enter("rotate(-90deg) scale(.5)", "107 92", 0.3), <circle cx="107" cy="92" r="11" fill={fill} stroke={accent} strokeWidth="2.5" />, <path d="M107 87v10M102 92h10" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />)}
  </>,
  mail: () => <>
    <path d="M28 52l46-32a10 10 0 0112 0l46 32" fill={soft} stroke={line} strokeWidth="1.5" strokeLinejoin="round" />{g(enter("translateY(16px)", "80 60", 0, 1), card(42, 24, 76, 60), bar(54, 36, 52), write(54, 46, 34, accent, 0.35))}
    <path d="M28 52l45 28a13 13 0 0014 0l45-28v42a8 8 0 01-8 8H36a8 8 0 01-8-8z" {...pen} />
  </>,
  upload: () => <>
    <rect x="22" y="42" width="116" height="60" rx="10" stroke={line} strokeWidth="1.8" strokeDasharray="5 5" />
    {g(move("translateY(-5px)"), <path d="M61 16h28l13 13v46a6 6 0 01-6 6H61a6 6 0 01-6-6V22a6 6 0 016-6z" {...pen} />, <path d="M89 16v13h13" {...pen} fill="none" />, <path d="M78.5 66V42M68.5 51l10-10 10 10" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" {...enter("translateY(14px)", "80 60", 0.1)} />)}{write(58, 89, 44, line, 0.15)}
  </>,
  key: () => <>
    {card(34, 22, 92, 76, { opacity: 0.55 })}{bar(46, 32, 34)}{bar(46, 84, 22)}<rect x="16" y="43" width="128" height="34" rx="9" {...pen} />
    <circle cx="35" cy="60" r="7" stroke={ink} strokeWidth="2" /><path d="M42 60h17M54 60v6M59 60v5" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    {[74, 86, 98, 110].map((x, i) => <circle key={x} cx={x} cy="60" r="3" fill={line} {...enter("scale(0)", `${x} 60`, 0.05 + i * 0.12)} />)}<path d="M122 52v16" stroke={accent} strokeWidth="2.5" strokeLinecap="round" {...enter("translateX(-52px)", "80 60", 0, 1)} />
  </>,
  locked: () => <>
    {card(26, 20, 108, 80)}{bar(38, 32, 18)}{bar(38, 42, 12)}{bar(106, 32, 16)}{bar(38, 84, 14)}{bar(108, 84, 14)}
    <path d="M66 58V47a14 14 0 0128 0v11" stroke={ink} strokeWidth="1.8" {...enter("translateY(-7px)", "80 60", 0, 1)} />{g(shake("translateX(2.5px)", "translateX(-2.5px)", "80 60", 0.2), <rect x="57" y="57" width="46" height="36" rx="8" {...pen} />, <circle cx="80" cy="72" r="4.5" fill={accent} />, <path d="M80 73v8" stroke={accent} strokeWidth="3" strokeLinecap="round" />)}
  </>,
  missing: () => <>
    {g(move("translateX(-5px)"), card(14, 38, 40, 50), bar(23, 49, 20), bar(23, 58, 14))}{g(move("translateX(5px)"), card(106, 38, 40, 50), bar(115, 49, 20), bar(115, 58, 14))}
    <rect x="59" y="26" width="42" height="68" rx="8" stroke={ink} strokeWidth="1.8" strokeDasharray="5 5" />{g(shake("rotate(12deg)", "rotate(-12deg)", "80 60"), <path d="M72.5 54a7.5 7.5 0 1111.5 6.3c-2.7 1.7-4 3.2-4 6.2" stroke={accent} strokeWidth="3" strokeLinecap="round" />, <circle cx="80" cy="74" r="2.2" fill={accent} />)}
  </>,
  offline: () => <>
    {g(move("translateX(12px)"), <path d="M10 90c18 0 4-26 26-26" stroke={line} strokeWidth="2.5" strokeLinecap="round" />, <rect x="34" y="48" width="26" height="32" rx="7" {...pen} />, <path d="M60 57h9M60 71h9" stroke={ink} strokeWidth="3" strokeLinecap="round" />)}
    {g(move("translateX(-12px)"), <path d="M150 90c-18 0-4-26-26-26" stroke={line} strokeWidth="2.5" strokeLinecap="round" />, <rect x="100" y="48" width="26" height="32" rx="7" {...pen} />, <path d="M100 57h8M100 71h8" stroke={line} strokeWidth="3" strokeLinecap="round" />)}
    <path d="M84.5 40V26M73 43l-7-11M96 43l7-11" stroke={fault} strokeWidth="3" strokeLinecap="round" {...enter("scale(.4)", "84 54", 0.35)} />
  </>,
  running: () => <>
    {card(28, 18, 104, 84, edge)}<circle cx="48" cy="37" r="7" fill={soft} /><path d="M45 37l2.5 2.5 4-4.5" stroke={ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />{bar(64, 35, 52)}
    <circle cx="48" cy="60" r="7" stroke={line} strokeWidth="2.5" /><path d="M48 53a7 7 0 017 7" stroke={accent} strokeWidth="2.5" strokeLinecap="round" {...spin("48 60")} />{write(64, 58, 38, ink, 0.1)}
    <circle cx="48" cy="83" r="7" stroke={line} strokeWidth="1.5" strokeDasharray="3 3" />{bar(64, 81, 46)}
  </>,
  knowledge: () => <>
    <path d="M80 62l46 19-46 19-46-19z" fill={fill} stroke={line} strokeWidth="1.5" strokeLinejoin="round" {...move("translateY(7px)")} /><path d="M80 43l46 19-46 19-46-19z" fill={fill} stroke={line} strokeWidth="1.5" strokeLinejoin="round" />
    {g(move("translateY(-7px)"), <path d="M80 24l46 19-46 19-46-19z" {...pen} />, <path d="M80 35l19 8-19 8-19-8z" fill={accent} {...move("scale(1.25)", "80 43", 0.15)} />)}
  </>,
  billing: () => <>
    {card(18, 46, 124, 44, { opacity: 0.8 })}<path d="M18 58h124" stroke={line} strokeWidth="5" />
    <path d="M57 14h46a7 7 0 017 7v83l-7.5-6-7.5 6-7.5-6-7.5 6-7.5-6-7.5 6-7.5-6-7.5 6V21a7 7 0 017-7z" {...pen} />{bar(60, 28, 40)}{write(60, 42, 20, line, 0)}{write(92, 42, 8, line, 0.1)}{write(60, 52, 24, line, 0.2)}{write(92, 52, 8, line, 0.3)}
    <path d="M60 66h40" stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />{write(60, 76, 16, ink, 0.4)}{write(86, 76, 14, accent, 0.5)}
  </>,
  alerts: () => <>
    <circle cx="80" cy="58" r="44" fill={soft} /><path d="M71 88a9 9 0 0018 0" stroke={ink} strokeWidth="1.8" strokeLinecap="round" fill={fill} {...shake("translateX(-6px)", "translateX(6px)")} />
    {g(shake("rotate(8deg)", "rotate(-8deg)", "80 16"), <path d="M80 14v8" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />, <path d="M80 22c-17 0-27 12-27 28v18l-8 14a4 4 0 003.5 6h63a4 4 0 003.5-6l-8-14V50c0-16-10-28-27-28z" {...pen} />, bar(66, 72, 28))}
    <circle cx="105" cy="34" r="9" fill={accent} stroke={fill} strokeWidth="3" {...enter("scale(0)", "105 34", 0.3)} />
  </>,
  "sign-on": () => <>
    <path d="M80 72V60M80 60H37a6 6 0 00-6 6v18M80 60h43a6 6 0 016 6v18M80 60v24" stroke={line} strokeWidth="1.5" />
    {g(move("translateY(3px)"), <rect x="42" y="14" width="76" height="36" rx="9" {...pen} />, <circle cx="60" cy="32" r="8" fill={soft} />, <circle cx="60" cy="30" r="3" fill={line} />, <path d="M55 37a5 4 0 0110 0" fill={line} />, write(76, 25, 30, line, 0), write(76, 35, 20, accent, 0.15))}
    {[31, 80, 129].map((x, i) => <g key={x} {...enter("translateY(-14px)", "80 60", 0.25 + i * 0.1)}>{card(x - 16, 80, 32, 28, { stroke: i === 1 ? ink : line })}<rect x={x - 6} y="88" width="12" height="12" rx="4" fill={i === 1 ? ink : line} /></g>)}
  </>,
  roles: () => <>
    {card(22, 18, 116, 84, edge)}<path d="M22 46h116M22 74h116" stroke={line} strokeWidth="1.5" />
    {[32, 60, 88].map((y) => <React.Fragment key={y}><circle cx="38" cy={y} r="7" fill={soft} /><circle cx="38" cy={y - 2} r="2.6" fill={line} /><path d={`M33.5 ${y + 4.5}a4.5 3.5 0 019 0`} fill={line} />{bar(52, y - 2, y === 60 ? 24 : 30)}</React.Fragment>)}
    {[[96, 32, 1], [118, 32, 1], [96, 60, 1], [96, 88, 0], [118, 88, 0]].map(([x, y, on]) => <rect key={`${x}${y}`} x={x - 5.5} y={y - 5.5} width="11" height="11" rx="3" fill={on ? line : soft} />)}
    <rect x="112.5" y="54.5" width="11" height="11" rx="3" fill={soft} />{g(enter("scale(0)", "118 60", 0.1), <rect x="111" y="53" width="14" height="14" rx="4" fill={accent} />)}<path d="M114.5 60l2.5 2.5 4.5-5" stroke={fill} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(0.35)} />
  </>,
  audit: () => <>
    {card(24, 14, 112, 92)}<path d="M44 28v64" stroke={line} strokeWidth="1.5" />
    {[[30, 46, 22], [50, 58, 16], [70, 40, 26], [90, 52, 18]].map(([y, w, t], i) => <g key={y} {...enter("translateY(-10px)", "80 60", i * 0.12)}><circle cx="44" cy={y} r={i === 3 ? 6 : 4.5} fill={fill} stroke={i === 3 ? accent : ink} strokeWidth={i === 3 ? 2.5 : 1.8} />{bar(58, y - 2, w * 0.7, i === 3 ? ink : line)}{bar(124 - t * 0.6, y - 2, t * 0.6)}</g>)}
  </>,
  approvals: () => <>
    <path d="M44 48h18M98 48h18" stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />
    {[28, 80, 132].map((x, i) => <React.Fragment key={x}><circle cx={x} cy="48" r="18" {...(i === 1 ? pen : { fill, stroke: line, strokeWidth: 1.5 })} /><circle cx={x} cy="43" r="5" fill={i === 1 ? ink : line} /><path d={`M${x - 9} 57a9 7 0 0118 0z`} fill={i === 1 ? ink : line} /></React.Fragment>)}
    {[28, 80].map((x, i) => <g key={x} {...enter("scale(0)", `${x} 82`, i * 0.3)}><circle cx={x} cy="82" r="10" fill={i ? accent : soft} /><path d={`M${x - 4.5} 82l3.5 3.5 6-6.5`} stroke={i ? fill : ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" {...draw(i * 0.3 + 0.2)} /></g>)}<circle cx="132" cy="82" r="9" stroke={line} strokeWidth="1.5" strokeDasharray="3 3" />
  </>,
  policy: () => <>
    {card(52, 14, 66, 84, { opacity: 0.55 })}{card(38, 20, 74, 86, edge)}
    {[36, 56, 76].map((y, i) => <React.Fragment key={y}><path d={`M48 ${y}l3 3 6-6`} stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(0.1 + i * 0.18)} />{bar(65, y - 2, [36, 28, 34][i])}</React.Fragment>)}{bar(48, 92, 22)}
    <path d="M28 66h94" stroke={accent} strokeWidth="2.5" strokeLinecap="round" {...enter("translateY(-38px)", "80 60", 0, 1)} />
  </>,
  region: () => <>
    <circle cx="74" cy="64" r="42" {...pen} /><path d="M32 64h84M39 42h70M39 86h70" stroke={line} strokeWidth="1.5" /><ellipse cx="74" cy="64" rx="19" ry="42" stroke={line} strokeWidth="1.5" /><ellipse cx="96" cy="52" rx="9" ry="3.5" fill={soft} stroke={ink} strokeWidth="1.5" />
    {g(enter("translateY(-14px)", "80 60", 0.05), <path d="M96 52c-11-12-15-18-15-25a15 15 0 0130 0c0 7-4 13-15 25z" fill={accent} />, <circle cx="96" cy="27" r="5.5" fill={fill} />)}
  </>,
  integrations: () => <>
    {[[30, 28, -10, -5], [130, 28, 10, -5], [30, 92, -10, 5], [130, 92, 10, 5]].map(([x, y, dx, dy], i) => <g key={`${x}${y}`} {...enter(`translate(${dx}px,${dy}px)`, "80 60", i * 0.08)}><path d={`M${x} ${y}L80 60`} stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />{card(x - 15, y - 13, 30, 26)}{[<circle key="a" cx={x} cy={y} r="5" fill={line} />, <rect key="b" x={x - 5} y={y - 5} width="10" height="10" rx="3" fill={line} />, <path key="c" d={`M${x} ${y - 6}l6.5 11h-13z`} fill={line} />, <path key="d" d={`M${x} ${y - 6.5}l6.5 6.5-6.5 6.5-6.5-6.5z`} fill={line} />][i]}</g>)}
    {g(move("scale(1.1)", "80 60", 0.3), <rect x="60" y="40" width="40" height="40" rx="11" {...pen} />, <path d="M80 51v18M71 60h18" stroke={accent} strokeWidth="3" strokeLinecap="round" />)}
  </>,
  org: () => <>
    {[["M80 40v14H34a4 4 0 00-4 4v14", 0], ["M80 54v18", 0], ["M80 54h46a4 4 0 014 4v14", 0]].map(([d]) => <path key={d} d={d} stroke={line} strokeWidth="1.5" />)}
    <rect x="54" y="14" width="52" height="28" rx="8" {...pen} /><circle cx="68" cy="28" r="5" fill={accent} {...move("scale(1.35)", "68 28")} />{bar(79, 26, 18)}
    {[30, 80, 130].map((x, i) => <g key={x} {...enter("translateY(-16px)", "80 60", 0.1 + i * 0.1)}>{card(x - 19, 72, 38, 28)}<circle cx={x - 9} cy="86" r="4" fill={line} />{bar(x - 1, 84, 12)}</g>)}
  </>,
  budget: () => <>
    <path d="M32 84a48 48 0 0196 0" stroke={line} strokeWidth="9" strokeLinecap="round" /><path d="M32 84a48 48 0 0168-43.7" stroke={accent} strokeWidth="9" strokeLinecap="round" {...draw()} />
    {g(enter("rotate(-105deg)", "80 84", 0, 1), <path d="M80 84l16-34" stroke={ink} strokeWidth="3" strokeLinecap="round" />)}<circle cx="80" cy="84" r="7" {...pen} /><path d="M112 34l7-9" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />{bar(62, 101, 36)}
  </>,
  servers: () => <>
    {[18, 48, 78].map((y, i) => <React.Fragment key={y}><rect x="34" y={y} width="92" height="24" rx="7" fill={fill} stroke={i === 1 ? ink : line} strokeWidth={i === 1 ? 1.8 : 1.5} />{bar(46, y + 10, 26)}<circle cx="100" cy={y + 12} r="3" fill={line} /><circle cx="112" cy={y + 12} r={i === 1 ? 4.5 : 3} fill={i === 1 ? accent : line} {...enter("scale(0)", `112 ${y + 12}`, i * 0.18, 1)} /></React.Fragment>)}
    <path d="M80 42v6M80 72v6" stroke={ink} strokeWidth="1.8" />
  </>,
  uptime: () => <>
    {card(22, 18, 116, 74, edge)}<path d="M66 106h28M80 92v14" stroke={ink} strokeWidth="1.8" strokeLinecap="round" /><path d="M34 40h92M34 73h92" stroke={line} strokeWidth="1.5" strokeDasharray="3 4" />
    <path d="M34 57h24l7-14 12 28 9-20 5 6h35" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength={1} data-il="draw" style={{ "--d": "0s", animationDuration: "1s" }} />
  </>,
  rollout: () => <>
    {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => person(c, r, fill, line)))}
    {[[1, 0], [0, 1], [2, 1], [1, 2]].map(([c, r], i) => <g key={i} {...enter("scale(.5)", `${28 + c * 26} ${34 + r * 32}`, 0.15 + i * 0.1)}>{person(c, r, ink, ink)}</g>)}{g(move("translateY(-4px)"), person(1, 1, accent, accent))}
  </>,
};

/** A small line drawing for empty, error, waiting and success screens. It follows the theme, acts out what it shows on hover, and is decorative unless it has a `label`. */
export function Illustration({ name = "agent", size = 160, animation = "hover", label, loading = false, style }) {
  React.useEffect(() => ensureStyle("pix-illustration-css", CSS), []);
  const h = Math.round(size * 0.75);
  if (loading) return <Skeleton width={size} height={h} label="Loading illustration" style={style} />;
  const Scene = SCENES[name] || SCENES.agent;
  return <svg className={animation === "hover" ? "pix-illustration pix-illustration--hover" : "pix-illustration"} viewBox="0 0 160 120" width={size} height={h} fill="none" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false" style={{ display: "block", ...style }}>{Scene()}</svg>;
}
