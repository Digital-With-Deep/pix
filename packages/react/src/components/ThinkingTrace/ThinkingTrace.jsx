import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { TraceIcon } from "../../internal/trace-icons.jsx";
const { useState: useTtState, useEffect: useTtEffect, useRef: useTtRef, useId: useTtId } = React;

const ttFont = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const ttMonoFont = "var(--font-mono, ui-monospace, monospace)";
const ttEase = "var(--ease, cubic-bezier(0.4, 0, 0.2, 1))";
const ttHidden = { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 };

/** What a step does decides its icon, and the icon stays the same while streaming and once done. */
const ttKinds = {
  thought: { icon: "lightbulb", ink: "var(--fg3, #6f6f7a)" },
  tool: { icon: "wrench", ink: "var(--fg2, #52525b)" },
  read: { icon: "book-open", ink: "var(--blue-700, #1d4ed8)", verb: "Read", link: "from" },
  write: { icon: "pencil-line", ink: "var(--amber-700, #b45309)", verb: "Wrote back", link: "to" },
  browser: { icon: "globe", ink: "var(--violet-700, #6d28d9)", verb: "Visited" },
};

/** The kind of system, by name. Anything else is a system of record. */
const ttSystems = [
  [/powerpoint|\.pptx?\b/i, "presentation"],
  [/\bexcel\b|\.xlsx?\b|\bsheets\b/i, "file-spreadsheet"],
  [/\bword\b|\.docx?\b/i, "file-text"],
  [/sharepoint|onedrive|sftp|file ?system|\bnas\b|\bdrive\b/i, "folder"],
  [/outlook|exchange|\bg?mail\b/i, "mail"],
  [/servicenow|\bjira\b|zendesk/i, "ticket"],
  [/salesforce|hubspot|workday/i, "users-round"],
  [/\bs3\b|bucket|\baws\b/i, "archive"],
];
function TtSystemMark({ system, logo }) {
  if (logo) {
    return typeof logo === "string"
      ? <img src={logo} alt="" style={{ width: 16, height: 16, borderRadius: "var(--radius-sm, 2px)", objectFit: "contain", flexShrink: 0, display: "block" }} />
      : logo;
  }
  const match = ttSystems.find(([re]) => re.test(system));
  return <TraceIcon name={match ? match[1] : "database"} size={14} />;
}

/** The site of a web address, and the address itself when it is safe to link. Anything else is shown as written. */
function ttSite(url) {
  try {
    const u = new URL(url);
    if (u.protocol === "https:" || u.protocol === "http:") return { name: u.host.replace(/^www\./, ""), href: u.href };
  } catch { /* not a full address */ }
  return { name: String(url) };
}

const TT_STYLE_ID = "__pix_thinking_trace";
const TT_CSS = "@keyframes ttIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}"
  + "@keyframes ttRail{from{transform:scaleY(0)}to{transform:scaleY(1)}}"
  + "@keyframes ttSpin{to{transform:rotate(360deg)}}"
  + ".pix-tt-in{animation:ttIn 260ms cubic-bezier(.4,0,.2,1)}"
  + ".pix-tt-rail{transform-origin:top;animation:ttRail 300ms cubic-bezier(.4,0,.2,1)}"
  + ".pix-tt-spin{animation:ttSpin .9s linear infinite;transform-origin:50% 50%}"
  + ".pix-tt-btn:hover{color:var(--fg1, #18181b)!important}"
  + ".pix-tt-btn:focus-visible{outline:2px solid var(--focus-ring, #047857);outline-offset:2px}"
  + ".pix-tt-link{text-decoration:underline;text-decoration-color:var(--border-strong, #d4d4d8);text-underline-offset:3px}"
  + ".pix-tt-link:hover{text-decoration-color:currentColor}"
  + ".pix-tt-link:focus-visible{outline:2px solid var(--focus-ring, #047857);outline-offset:2px}"
  + "@media (prefers-reduced-motion:reduce){.pix-tt-in,.pix-tt-rail,.pix-tt-spin{animation:none}.pix-tt-chev{transition:none!important}}";
function ttEnsureStyles() {
  if (typeof document === "undefined" || document.getElementById(TT_STYLE_ID)) return;
  const s = document.createElement("style");
  s.id = TT_STYLE_ID;
  s.textContent = TT_CSS;
  document.head.appendChild(s);
}

/** The line to the next row. Every icon sits in a 20px box, so the line always starts and ends 3px from one. */
const ttRail = <span aria-hidden="true" className="pix-tt-rail" style={{ position: "absolute", top: 23, bottom: 3, left: 9.5, width: 1, background: "var(--border-strong, #d4d4d8)" }} />;
const ttNode = { width: 20, height: 20, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" };

function TtStep({ step: s, active, rail }) {
  const name = s.kind || (s.tool ? "tool" : "thought");
  const kind = ttKinds[name] || ttKinds.thought;
  const thought = kind === ttKinds.thought;
  // A name such as get_invoice is an identifier; a sentence reads better in the text face.
  const identifier = !thought && typeof s.label === "string" && !/\s/.test(s.label.trim());
  const detail = !thought && s.detail;
  const site = kind === ttKinds.browser && s.url ? ttSite(s.url) : null;
  const target = s.system || (site && site.name);
  return (
    <li className="pix-tt-in" aria-current={active ? "step" : undefined}
      style={{ position: "relative", display: "flex", gap: 10, paddingBottom: rail ? 14 : 0 }}>
      <span style={{ ...ttNode, color: kind.ink }}><TraceIcon name={kind.icon} /></span>
      {rail && ttRail}
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{ display: "block", overflowWrap: "anywhere", font: `${thought ? 400 : 500} 13px/20px ${identifier ? ttMonoFont : ttFont}`,
          color: thought && !active ? "var(--fg2, #52525b)" : "var(--fg1, #18181b)" }}>
          {name === "tool" && <span style={ttHidden}>Tool: </span>}
          {s.label}
        </span>
        {(kind.verb || detail) && (
          <span style={{ display: "block", marginTop: 2, overflowWrap: "anywhere", font: `400 12px/18px ${ttFont}`, color: "var(--fg3, #6f6f7a)" }}>
            {kind.verb && <span style={{ fontWeight: 500, color: kind.ink }}>{s.verb || kind.verb}</span>}
            {kind.verb && target && <>
              {kind.link ? " " + kind.link + " " : " "}
              {(kind.link || s.logo) && <span style={{ display: "inline-block", verticalAlign: "-3px", marginRight: 4 }}><TtSystemMark system={target} logo={s.logo} /></span>}
              {site && site.href
                ? <a className="pix-tt-link" href={site.href} target="_blank" rel="noreferrer" style={{ color: "var(--fg2, #52525b)" }}>{target}</a>
                : <span style={{ color: "var(--fg2, #52525b)" }}>{target}</span>}
            </>}
            {kind.verb && detail && <span style={{ marginRight: 6 }}>{" "}</span>}
            {detail && <span style={{ display: "inline-block", maxWidth: "100%", fontFamily: ttMonoFont }}>{detail}</span>}
          </span>
        )}
        {(s.lines || []).length > 0 && (
          <span style={{ display: "grid", gap: 4, marginTop: 4, paddingLeft: 10, borderLeft: "1px solid var(--border-strong, #d4d4d8)", font: `400 12px/18px ${ttFont}`, color: "var(--fg3, #6f6f7a)" }}>
            {s.lines.map((l, i) => <span key={i}>{l}</span>)}
          </span>
        )}
      </span>
      {s.duration && <span style={{ flexShrink: 0, font: `400 11px/20px ${ttMonoFont}`, fontVariantNumeric: "tabular-nums", color: "var(--fg3, #6f6f7a)" }}>{s.duration}</span>}
    </li>
  );
}

function ThinkingTraceBase({
  steps = [], title = "Thinking it through…", status = "streaming",
  workingLabel = "Working on it…", doneLabel, interval = 900, defaultOpen = true,
  revealed, onComplete, onReplay, replayLabel = "Replay", action, style,
}) {
  ttEnsureStyles();
  const controlled = typeof revealed === "number";
  const [open, setOpen] = useTtState(defaultOpen);
  const [count, setCount] = useTtState(controlled ? revealed : status === "done" ? steps.length : 1);
  const done = useTtRef(false);
  const listId = "pix-tt" + useTtId().replace(/:/g, "");

  useTtEffect(() => { done.current = false; }, [steps]);

  useTtEffect(() => {
    if (controlled || status === "done") { setCount(controlled ? revealed : steps.length); return; }
    if (count >= steps.length) {
      if (!done.current && onComplete) { done.current = true; onComplete(); }
      return;
    }
    const t = setTimeout(() => setCount(c => c + 1), interval);
    return () => clearTimeout(t);
  }, [count, steps.length, status, interval, controlled, revealed]);

  const shown = steps.slice(0, Math.max(0, Math.min(steps.length, controlled ? revealed : count)));
  const streaming = status !== "done";
  const marked = shown.some((s) => s.state === "active");

  return (
    <div style={{ fontFamily: ttFont, ...style }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0 }}>
        <button type="button" className="pix-tt-btn" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={open ? listId : undefined}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0, padding: "2px 0", border: 0, borderRadius: "var(--radius-sm, 2px)", background: "transparent", cursor: "pointer", textAlign: "left",
            font: `500 13px/20px ${ttFont}`, color: "var(--fg2, #52525b)" }}>
          <span>{streaming ? title : (doneLabel || "Thought it through")}</span>
          <span className="pix-tt-chev" style={{ display: "flex", transform: open ? "none" : "rotate(-90deg)", transition: `transform 220ms ${ttEase}` }}>
            <TraceIcon name="chevron-down" size={14} />
          </span>
        </button>
        {!streaming && onReplay && (
          <button type="button" className="pix-tt-btn pix-tt-in" onClick={onReplay} title={replayLabel} aria-label={replayLabel}
            style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 24, height: 24, padding: 0, border: 0, borderRadius: "var(--radius-md, 4px)",
              background: "transparent", color: "var(--fg3, #6f6f7a)", cursor: "pointer" }}>
            <TraceIcon name="rotate-ccw" size={14} />
          </button>
        )}
        {!streaming && action}
      </div>

      {open && shown.length > 0 && (
        <ol id={listId} style={{ listStyle: "none", margin: "8px 0 0", padding: 0 }}>
          {shown.map((s, i) => {
            const last = i === shown.length - 1;
            const active = streaming && (marked ? s.state === "active" : last && s.state !== "done");
            return <TtStep key={(s.label || "") + i} step={s} active={active} rail={!last || streaming} />;
          })}
        </ol>
      )}

      {streaming && (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 10, marginTop: open && shown.length > 0 ? 0 : 6 }}>
          <span style={ttNode}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ display: "block", overflow: "visible" }}>
              <circle className="pix-tt-spin" cx="8" cy="8" r="6.75" fill="none" stroke="var(--fg1, #18181b)" strokeWidth="1.75" strokeLinecap="round" strokeDasharray="30.5 42.4" />
            </svg>
          </span>
          <span style={{ font: `500 13px/20px ${ttFont}`, color: "var(--fg1, #18181b)" }}>{workingLabel}</span>
        </div>
      )}
    </div>
  );
}

/** With `loading`, renders a skeleton in this component's own footprint instead of its content. */
export function ThinkingTrace(props) {
  if (props.loading) return <Skeleton.List rows={4} glyph twoLine style={props.style} />;
  return <ThinkingTraceBase {...props} />;
}
