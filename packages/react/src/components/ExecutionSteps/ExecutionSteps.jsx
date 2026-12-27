import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";

const esSans = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const esMono = "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)";
const esEase = "var(--ease, cubic-bezier(0.4, 0, 0.2, 1))";
const ES_DUR = 240;

const ES_CSS = "@keyframes pixEsSpin{to{transform:rotate(360deg)}}"
  + "@keyframes pixEsPop{0%{transform:scale(.55);opacity:0}60%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:1}}"
  + "@keyframes pixEsDraw{from{stroke-dashoffset:20}to{stroke-dashoffset:0}}"
  + "@keyframes pixEsIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}"
  + "@keyframes pixEsTick{from{opacity:0;transform:translateY(45%)}to{opacity:1;transform:none}}"
  + ".pix-es-spin{animation:pixEsSpin .9s linear infinite;transform-origin:50% 50%}"
  + ".pix-es-pop{animation:pixEsPop 320ms cubic-bezier(.4,0,.2,1) both}"
  + ".pix-es-draw{stroke-dasharray:20;animation:pixEsDraw 260ms 90ms cubic-bezier(.4,0,.2,1) both}"
  + ".pix-es-in{animation:pixEsIn 240ms cubic-bezier(.4,0,.2,1) both}"
  + ".pix-es-tick{display:inline-block;animation:pixEsTick 240ms cubic-bezier(.4,0,.2,1) both}"
  + ".pix-es-toggle:focus-visible{outline:2px solid var(--focus-ring, #047857);outline-offset:-2px}"
  + ".pix-es-toggle:hover .pix-es-chev{color:var(--fg1, #18181b)}"
  + "@media (prefers-reduced-motion:reduce){.pix-es-spin,.pix-es-pop,.pix-es-draw,.pix-es-in,.pix-es-tick{animation:none}.pix-es-body,.pix-es-chev,.pix-es-label{transition:none!important}}";
function esEnsureStyle() {
  if (typeof document === "undefined" || document.getElementById("__pix_execution_steps")) return;
  const s = document.createElement("style"); s.id = "__pix_execution_steps"; s.textContent = ES_CSS; document.head.appendChild(s);
}

const ES_WORDS = { pending: "Not started", running: "In progress", done: "Done", skipped: "Skipped", failed: "Failed" };
const esHidden = { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 };
const esText = (node) => (typeof node === "string" || typeof node === "number" ? String(node) : "");

/** Status glyph. `animate` is read once, when the glyph mounts, so only a status change plays the transition. */
function EsIcon({ status, animate, size = 18 }) {
  const [anim] = React.useState(animate);
  const box = { display: "block", flexShrink: 0, overflow: "visible" };
  const r = size / 2 - 1.25;
  const c = size / 2;
  if (status === "running") {
    const circ = 2 * Math.PI * r;
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={box}>
        <g className="pix-es-spin">
          <circle cx={c} cy={c} r={r} fill="none" stroke="var(--fg1, #18181b)" strokeWidth="1.75" strokeLinecap="round" strokeDasharray={`${circ * 0.72} ${circ}`} />
        </g>
      </svg>
    );
  }
  if (status === "done" || status === "failed") {
    const failed = status === "failed";
    return (
      <svg className={anim ? "pix-es-pop" : undefined} width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" style={box}>
        <circle cx="9" cy="9" r="8.25" fill={failed ? "var(--claim, #b91c1c)" : "var(--fg2, #52525b)"} />
        <path className={anim ? "pix-es-draw" : undefined} d={failed ? "M6.3 6.3l5.4 5.4M11.7 6.3l-5.4 5.4" : "M5.4 9.3l2.4 2.4 4.8-5.1"}
          fill="none" stroke="var(--surface, #fff)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg className={anim ? "pix-es-pop" : undefined} width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" style={box}>
      <circle cx="9" cy="9" r="7.75" fill="none" stroke="var(--border-field, #8b8580)" strokeWidth="1.5" strokeDasharray="2.4 2.4" />
      {status === "skipped" && <path d="M6 9h6" stroke="var(--border-field, #8b8580)" strokeWidth="1.5" strokeLinecap="round" />}
    </svg>
  );
}

/** Remounts on every change of `value` so the new number slides in. */
function EsTick({ value, animate }) {
  const [anim] = React.useState(animate);
  return <span className={anim ? "pix-es-tick" : undefined}>{value}</span>;
}

function EsRow({ step, animate }) {
  const [anim] = React.useState(animate);
  const status = step.status || "pending";
  const running = status === "running";
  const muted = status === "done" || status === "pending" || status === "skipped";
  return (
    <li className={anim ? "pix-es-in" : undefined} aria-current={running ? "step" : undefined}
      style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "5px 0" }}>
      <span style={{ display: "inline-flex", paddingTop: 2 }}>
        <EsIcon key={status} status={status} animate={animate} />
      </span>
      <span className="pix-es-label" style={{
        flex: 1, minWidth: 0, font: `${running ? 600 : 400} 14px/1.5 ${esSans}`, overflowWrap: "anywhere",
        color: muted ? "var(--fg2, #52525b)" : "var(--fg1, #18181b)",
        textDecoration: status === "skipped" ? "line-through" : "none",
        transition: `color 200ms ${esEase}`,
      }}>
        <span style={step.mono ? { fontFamily: esMono, fontSize: 13 } : undefined}>{step.label}</span>
        {step.detail != null && step.detail !== "" && <>: {step.detail}</>}
        {status === "failed" && <span style={{ marginLeft: 8, font: `600 12px ${esSans}`, color: "var(--claim, #b91c1c)" }}>Failed</span>}
        {status !== "failed" && <span style={esHidden}> ({ES_WORDS[status] || ES_WORDS.pending})</span>}
      </span>
    </li>
  );
}

function ExecutionStepsBase({
  steps = [], title, meta, label = "Steps", open, defaultOpen = true, onOpenChange,
  showCurrentWhenCollapsed = true, bare = false, style,
}) {
  React.useEffect(esEnsureStyle, []);
  const mounted = React.useRef(false);
  React.useEffect(() => { mounted.current = true; }, []);
  const animate = mounted.current;

  const [own, setOwn] = React.useState(defaultOpen);
  const isOpen = open != null ? open : own;
  const toggle = () => { const next = !isOpen; if (open == null) setOwn(next); if (onOpenChange) onOpenChange(next); };
  const uid = React.useId();
  const bodyId = "pix-es-body" + uid.replace(/:/g, "");

  const total = steps.length;
  const doneN = steps.filter((s) => s.status === "done").length;
  const failedN = steps.filter((s) => s.status === "failed").length;
  const runIdx = steps.findIndex((s) => s.status === "running");
  const failIdx = steps.findIndex((s) => s.status === "failed");
  const current = runIdx >= 0 ? steps[runIdx] : null;

  const heading = title != null ? title : (
    <>
      <EsTick key={doneN} value={doneN} animate={animate} /> of {total} {total === 1 ? "step" : "steps"} done
      {failedN > 0 && <span style={{ color: "var(--claim, #b91c1c)" }}>, {failedN} failed</span>}
    </>
  );

  let live = "";
  if (current) live = "Step " + (runIdx + 1) + " of " + total + (esText(current.label) ? ": " + esText(current.label) : "");
  else if (failIdx >= 0) live = "Step " + (failIdx + 1) + " failed" + (esText(steps[failIdx].label) ? ": " + esText(steps[failIdx].label) : "");
  else if (total > 0 && doneN === total) live = "All " + total + " steps done";

  const peek = !isOpen && showCurrentWhenCollapsed && current;

  return (
    <div className="pix-es" style={{ ...(bare ? null : { background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))", overflow: "hidden" }), fontFamily: esSans, color: "var(--fg1, #18181b)", ...style }}>
      <button type="button" className="pix-es-toggle" aria-expanded={isOpen} aria-controls={bodyId} onClick={toggle}
        style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", boxSizing: "border-box", padding: bare ? "0 0 10px" : "14px 16px", border: 0, background: "transparent", cursor: "pointer", textAlign: "left", color: "var(--fg2, #52525b)", borderRadius: "var(--radius-md, 4px)" }}>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", font: `500 14px/1.5 ${esSans}`, color: "var(--fg2, #52525b)", fontVariantNumeric: "tabular-nums" }}>{heading}</span>
          {peek && (
            <span className="pix-es-in" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, minWidth: 0 }}>
              <EsIcon status="running" size={14} />
              <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `600 13px/1.4 ${esSans}`, color: "var(--fg1, #18181b)" }}>{current.label}</span>
            </span>
          )}
        </span>
        {meta != null && <span style={{ flexShrink: 0, font: `400 12px ${esMono}`, color: "var(--fg2, #52525b)" }}>{meta}</span>}
        <svg className="pix-es-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          style={{ flexShrink: 0, color: "var(--fg2, #52525b)", transform: isOpen ? "none" : "rotate(-90deg)", transition: `transform ${ES_DUR}ms ${esEase}, color 150ms ${esEase}` }}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div id={bodyId} className="pix-es-body" style={{
        display: "grid", gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0,
        visibility: isOpen ? "visible" : "hidden",
        transition: `grid-template-rows ${ES_DUR}ms ${esEase}, opacity ${ES_DUR}ms ${esEase}, visibility 0s linear ${isOpen ? "0s" : ES_DUR + "ms"}`,
      }}>
        <div style={{ overflow: "hidden", minHeight: 0 }}>
          {total === 0
            ? <p style={{ margin: 0, padding: bare ? 0 : "0 16px 14px", font: `400 13px ${esSans}`, color: "var(--fg2, #52525b)" }}>No steps yet.</p>
            : (
              <ol aria-label={label} style={{ listStyle: "none", margin: 0, padding: bare ? 0 : "0 16px 12px" }}>
                {steps.map((s, i) => <EsRow key={s.id != null ? s.id : i} step={s} animate={animate} />)}
              </ol>
            )}
        </div>
      </div>
      <div aria-live="polite" style={esHidden}>{live}</div>
    </div>
  );
}

/** A collapsible checklist of the steps an agent is running, with a done count in the header. With `loading`, renders a skeleton in its own footprint. */
export function ExecutionSteps(props) {
  if (props.loading) return <Skeleton.List rows={(props.steps || []).length || 4} glyph twoLine={false} style={props.style} />;
  return <ExecutionStepsBase {...props} />;
}
