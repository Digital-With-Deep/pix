import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Button } from "../Button/Button.jsx";
import { Spinner } from "../Spinner/Spinner.jsx";
import { CopyButton, IconButton } from "../IconButton/IconButton.jsx";
import { ensureBasicsStyle, focusables, pixMono, pixSans, refocus, srOnly, usePixId } from "../../internal/basics.jsx";
import { FieldEditor, asText, clean, isEmpty, problem, same } from "../../internal/action-fields.jsx";
const { useEffect, useLayoutEffect, useRef, useState } = React;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const words = (submit, working, done, failed) => ({ submit, working, done, failed });
const KINDS = {
  email: { ...words("Send", "Sending", "Sent", "Not sent"), icon: "M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zM3.5 6.5L12 13l8.5-6.5" },
  event: { ...words("Add to calendar", "Adding", "Added to calendar", "Not added"), icon: "M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1zM8 3v4M16 3v4M4 10h16" },
  question: { ...words("Send answer", "Sending", "Answered", "Not sent"), icon: "M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 114 2c-.9.7-1.5 1.1-1.5 2M12 16.8v.1" },
  checklist: { ...words("Apply", "Applying", "Applied", "Not applied"), icon: "M10 6h10M10 12h10M10 18h10M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17" },
  correction: { ...words("Save", "Saving", "Saved", "Not saved"), icon: "M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" },
  feedback: { ...words("Send feedback", "Sending", "Feedback sent", "Not sent"), icon: "M20 4H4a1 1 0 00-1 1v11a1 1 0 001 1h3v4l5-4h8a1 1 0 001-1V5a1 1 0 00-1-1z" },
  custom: { ...words("Submit", "Submitting", "Submitted", "Not submitted"), icon: "M5 3h10l4 4v14H5zM9 12h6M9 16h6" },
};
const LABELS = {
  drafting: "Writing", dismissed: "Dismissed", stale: "Out of date", edit: "Edit", preview: "Preview", discard: "Discard edits", retry: "Try again",
  copy: "Copy", dismiss: "Dismiss", restore: "Bring back", undo: "Undo", undoing: "Undoing", latest: "Show the latest", details: "Show details", hideDetails: "Hide details",
  showAll: "Show all", showLess: "Show less", edited: "Edited", useOriginal: "Use the original", useNewer: "Use the newer version", why: "What was wrong?", missing: "Not set yet",
  failedMessage: "It did not go through. Your version is still here.", staleMessage: "The agent has moved on, so this can no longer be used.", expiredMessage: "This was not answered in time.",
  staleEdits: "Your edits are kept below, so you can copy them.", undone: "Taken back. You can change it and try again.", undoFailed: "It could not be taken back.",
  unfinished: (text) => `Finish or remove "${text}".`, newer: "The agent changed this after you did.",
};
const CHECK = "M4.5 12.75l6 6 9-13.5", CROSS = "M6 6l12 12M18 6L6 18", CLOCK = "M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z", WARN = "M12 8v5M12 16.5v.1M12 21a9 9 0 100-18 9 9 0 000 18z";
const OPEN = new Set(["ready", "failed", "drafting", "working"]);
const CLAMP = 208;

const Ico = ({ d, size = 15 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ display: "block", flexShrink: 0 }}><path d={d} /></svg>;
const quiet = { padding: 0, border: 0, background: "none", font: `500 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)", textDecoration: "underline", textUnderlineOffset: 3, cursor: "pointer", borderRadius: "var(--radius-sm, 2px)" };
const Quiet = (p) => <button type="button" className="pix-o-focus" {...p} style={{ ...quiet, ...p.style }} />;
const EditedMark = ({ children }) => <span style={{ marginLeft: 8, font: `500 11px/1.6 ${pixSans}`, color: "var(--fg3, #6f6f7a)", whiteSpace: "nowrap" }}>{children}</span>;

/** Long text, cut to a few lines with a way to see the rest. */
function LongText({ text, labels }) {
  const box = useRef(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  useIsoLayoutEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const measure = () => setLong(el.scrollHeight > CLAMP + 40);
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);
  const cut = long && !open;
  const fade = cut ? "linear-gradient(#000 70%, transparent)" : undefined;
  return (
    <div>
      <div ref={box} style={{ maxHeight: open ? undefined : cut ? CLAMP : CLAMP + 40, overflow: "hidden", WebkitMaskImage: fade, maskImage: fade, font: `400 14px/1.6 ${pixSans}`, color: "var(--fg1, #18181b)", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{text}</div>
      {long && <Quiet aria-expanded={open} onClick={() => setOpen(!open)} style={{ marginTop: 6 }}>{open ? labels.showLess : labels.showAll}</Quiet>}
    </div>
  );
}

/** The proposal as it will go out: short values in rows, long text under them. */
function Preview({ fields, values, edits, labels, locale }) {
  const shown = fields.filter((f) => !isEmpty(values[f.name]) || f.required);
  const rows = shown.filter((f) => f.type !== "textarea"), texts = shown.filter((f) => f.type === "textarea");
  const text = (f) => (f.format ? f.format(values[f.name]) : asText(f, values[f.name], locale));
  return (
    <div>
      {rows.length > 0 && (
        <dl style={{ margin: 0 }}>
          {rows.map((f, i) => (
            <div key={f.name} style={{ display: "flex", gap: 12, padding: "8px 0", borderTop: i ? "1px solid var(--divider, #f4f4f5)" : 0, font: `400 13px/1.5 ${pixSans}` }}>
              <dt style={{ width: 84, flexShrink: 0, color: "var(--fg3, #6f6f7a)" }}>{f.label}</dt>
              <dd style={{ flex: 1, minWidth: 0, margin: 0, color: "var(--fg1, #18181b)", overflowWrap: "anywhere", ...(f.mono ? { fontFamily: pixMono } : null) }}>
                {isEmpty(values[f.name]) ? <span style={{ color: "var(--fault, #b45309)" }}>{labels.missing}</span> : text(f)}
                {edits[f.name] && <EditedMark>{labels.edited}</EditedMark>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {texts.map((f, i) => (
        <div key={f.name} style={{ padding: "12px 0 4px", borderTop: rows.length || i ? "1px solid var(--divider, #f4f4f5)" : 0 }}>
          <div style={f.showLabel || edits[f.name] ? { marginBottom: 4, font: `400 13px/1.5 ${pixSans}`, color: "var(--fg3, #6f6f7a)" } : srOnly}>{f.label}{edits[f.name] && <EditedMark>{labels.edited}</EditedMark>}</div>
          {isEmpty(values[f.name]) ? <span style={{ font: `400 13px/1.5 ${pixSans}`, color: "var(--fault, #b45309)" }}>{labels.missing}</span> : <LongText text={text(f)} labels={labels} />}
        </div>
      ))}
    </div>
  );
}

function ActionFormBase({ kind = "custom", title, agent, description, icon, fields = [], layout = "review", preview, notice, defaultEditing = false,
  status: statusProp, message: messageProp, expiresAt, onSubmit, onDismiss, onRestore, dismissReasons, onDismissReason, onUndo, undoFor, onShowLatest, onEditsChange, secondaryActions = [],
  copy, submitLabel, labels: labelsProp, locale = "en-US", style }) {
  useEffect(ensureBasicsStyle, []);
  const look = KINDS[kind] || KINDS.custom;
  const labels = { ...LABELS, ...look, ...labelsProp };
  if (submitLabel) labels.submit = submitLabel;
  const uid = usePixId("pix-af-");
  const card = useRef(null), inside = useRef(false), flying = useRef(false), wantFocus = useRef(null);
  const [state, setState] = useState({ status: "ready", message: null });
  const [edits, setEdits] = useState({}); // name -> { value, from }, over the agent's values
  const [editing, setEditing] = useState(layout === "form" || defaultEditing);
  const [touched, setTouched] = useState({});
  const [half, setHalf] = useState({}); // text typed into a list field and not added yet
  const [sent, setSent] = useState(null);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(null);
  const [lapsed, setLapsed] = useState(false);
  const [undoOver, setUndoOver] = useState(false);

  const form = layout === "form";
  let status = statusProp || state.status;
  if (lapsed && (status === "ready" || status === "failed")) status = "stale";
  const isOpen = OPEN.has(status), locked = status === "working" || status === "drafting";
  const message = messageProp !== undefined ? messageProp : statusProp && statusProp !== state.status ? null : state.message;

  // The agent's values, with the person's on top. A field nobody touched follows the agent.
  const live = {}, original = {}, changed = {};
  fields.forEach((f) => {
    original[f.name] = clean(f, f.value);
    const e = edits[f.name];
    live[f.name] = e ? clean(f, e.value) : original[f.name];
    if (!form && e && !same(f, e.value, f.value)) changed[f.name] = { from: original[f.name], to: live[f.name] };
  });
  const frozen = sent && (status === "working" || status === "done");
  const values = frozen ? sent.values : live, marks = frozen ? sent.edits : changed;
  const errors = {};
  fields.forEach((f) => { const p = problem(f, edits[f.name] ? edits[f.name].value : f.value, live); if (p) errors[f.name] = p; });

  useEffect(() => {
    if (!expiresAt) { setLapsed(false); return undefined; }
    let t;
    const tick = () => { const left = new Date(expiresAt).getTime() - Date.now(); setLapsed(left <= 0); if (left > 0) t = setTimeout(tick, Math.min(left, 2 ** 30)); };
    tick();
    return () => clearTimeout(t);
  }, [expiresAt]);
  useEffect(() => {
    setUndoOver(false);
    if (status !== "done" || undoFor === undefined) return undefined;
    const t = setTimeout(() => setUndoOver(true), undoFor * 1000);
    return () => clearTimeout(t);
  }, [status, undoFor]);

  // When the state changes, the control that had focus is often gone. Keep a keyboard user on the card.
  const before = useRef(status);
  useEffect(() => {
    if (before.current === status) return;
    before.current = status;
    if (inside.current && !wantFocus.current) refocus(card.current);
  }, [status]);
  useEffect(() => {
    const want = wantFocus.current;
    if (!want || !card.current) return;
    const root = want === "edit" ? card.current.querySelector("[data-pix-edit]") : card.current.querySelector(`[data-pix-field="${CSS.escape(want)}"]`);
    if (!root) return; // not drawn yet: the render that shows it runs this again
    wantFocus.current = null;
    const inputs = want === "edit" ? [root] : focusables(root);
    const el = inputs.find((x) => x.matches('input, textarea, select, [role="combobox"]')) || inputs[0];
    if (el) { el.focus({ preventScroll: true }); (want === "edit" ? el : root).scrollIntoView({ block: "nearest" }); }
  });

  const setValue = (f, v) => {
    const next = { ...edits, [f.name]: { value: v, from: edits[f.name] ? edits[f.name].from : original[f.name] } };
    if (!form && same(f, v, f.value)) delete next[f.name];
    setEdits(next);
    if (half[f.name]) setHalf({ ...half, [f.name]: undefined });
    if (state.message && state.status === "ready") setState({ status: "ready", message: null });
    if (onEditsChange) onEditsChange(Object.fromEntries(fields.filter((x) => next[x.name]).map((x) => [x.name, clean(x, next[x.name].value)])));
  };
  const takeAgents = (f) => { const next = { ...edits }; delete next[f.name]; setEdits(next); wantFocus.current = f.name; if (onEditsChange) onEditsChange(Object.fromEntries(Object.entries(next).map(([k, e]) => [k, e.value]))); };
  const startEditing = () => { setEditing(true); const first = fields.find((f) => !f.readOnly); if (first) wantFocus.current = (fields.find((f) => errors[f.name]) || first).name; };
  const stopEditing = () => { setEditing(false); wantFocus.current = "edit"; };
  const discard = () => { setEdits({}); setTouched({}); setHalf({}); setState({ status: state.status === "failed" ? "failed" : "ready", message: state.status === "failed" ? state.message : null }); stopEditing(); if (onEditsChange) onEditsChange({}); };

  // Runs a handler that may return a promise, and shows what became of it.
  const run = (call, done, failed) => {
    let out;
    try { out = call(); } catch (e) { failed(e); return; }
    if (out && typeof out.then === "function") {
      flying.current = true;
      out.then((r) => { flying.current = false; done(r); }, (e) => { flying.current = false; failed(e); });
    } else done(out);
  };
  const said = (e, fallback) => (typeof e === "string" ? e : e && e.message) || fallback;

  const submit = () => {
    if (flying.current || locked || !isOpen) return;
    // A name typed into a list field and never added would be lost without a word.
    const loose = {};
    if (editing) fields.filter((f) => f.type === "emails").forEach((f) => { const el = card.current.querySelector(`[data-pix-field="${CSS.escape(f.name)}"] input`); if (el && el.value.trim()) loose[f.name] = el.value.trim(); });
    setHalf(loose);
    const bad = fields.find((f) => loose[f.name] || errors[f.name]);
    if (bad) {
      setTouched(Object.fromEntries(fields.map((f) => [f.name, true])));
      setEditing(true);
      wantFocus.current = bad.name;
      return;
    }
    const snapshot = { values: live, edits: changed };
    setSent(snapshot);
    setOpen(false);
    setState({ status: "working", message: null });
    if (!form) setEditing(false);
    if (!onSubmit) { setState({ status: "done", message: null }); return; }
    run(() => onSubmit(live, { edited: Object.keys(changed).length > 0, edits: changed, original }),
      (r) => setState({ status: "done", message: typeof r === "string" ? r : null }),
      (e) => setState({ status: "failed", message: said(e, labels.failedMessage) }));
  };
  const undo = () => {
    if (flying.current) return;
    const back = state.message;
    setState({ status: "done", message: back, undoing: true });
    run(() => onUndo(sent ? sent.values : live), () => setState({ status: "ready", message: labels.undone }), (e) => setState({ status: "done", message: said(e, labels.undoFailed) }));
  };
  const dismiss = () => { setState({ status: "dismissed", message: null }); setReason(null); if (onDismiss) onDismiss(); };
  const latest = useRef(submit);
  latest.current = submit;
  const onKeyDown = (e) => {
    if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || !isOpen) return;
    e.preventDefault();
    // Leaving the field adds what was typed into a list, so submit after that has landed.
    if (document.activeElement && card.current.contains(document.activeElement)) document.activeElement.blur();
    inside.current = true;
    setTimeout(() => latest.current(), 0);
  };

  const copyButton = () => {
    if (copy === false || (copy === undefined && form)) return null;
    const text = () => (typeof copy === "function" ? copy(values) : [
      ...fields.filter((f) => f.type !== "textarea" && !isEmpty(values[f.name])).map((f) => `${f.label}: ${asText(f, values[f.name], locale)}`),
      ...fields.filter((f) => f.type === "textarea" && !isEmpty(values[f.name])).map((f) => `\n${values[f.name]}`)].join("\n"));
    return <CopyButton text={text} label={labels.copy} size="sm" />;
  };
  const name = title || labels.submit;
  const word = { drafting: labels.drafting, working: labels.working, done: labels.done, failed: labels.failed, dismissed: labels.dismissed, stale: labels.stale }[status];
  const shownMessage = message || (status === "failed" ? labels.failedMessage : status === "stale" ? (lapsed && !statusProp ? labels.expiredMessage : labels.staleMessage) : null);
  const hasEdits = Object.keys(marks).length > 0;
  const warn = isOpen && status !== "drafting" && (typeof notice === "function" ? notice(values) : notice);
  const view = typeof preview === "function" ? preview(values) : preview;
  const shell = { position: "relative", boxSizing: "border-box", width: "100%", maxWidth: 560, border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-lg, 6px))", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", fontFamily: pixSans, ...style };
  const root = {
    ref: card, tabIndex: -1, className: "pix-o-focus", "aria-labelledby": `${uid}-t`, "aria-busy": status === "working" || undefined, "data-status": status, style: shell,
    onFocus: () => { inside.current = true; },
    onBlur: (e) => { if (e.relatedTarget && !card.current.contains(e.relatedTarget)) inside.current = false; },
    onKeyDown,
  };
  // Said once the state changes, and not when an old card is first drawn.
  const news = [word, typeof (shownMessage || message) === "string" ? shownMessage || message : ""].filter(Boolean).join(". ");
  const drawn = useRef(news);
  const [spoken, setSpoken] = useState("");
  useEffect(() => { if (drawn.current !== news) { drawn.current = news; setSpoken(news); } }, [news]);
  const announcer = <span role="status" style={srOnly}>{spoken}</span>;

  if (!isOpen) {
    const ink = status === "done" ? "var(--truth, #047857)" : status === "stale" ? "var(--fault, #b45309)" : "var(--fg3, #6f6f7a)";
    const details = open || (status === "stale" && hasEdits);
    return (
      <section {...root}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "10px 14px" }}>
          <span style={{ marginTop: 3, color: ink }}><Ico d={status === "done" ? CHECK : status === "stale" ? CLOCK : CROSS} /></span>
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexWrap: "wrap", gap: "4px 16px" }}>
          <div style={{ flex: "1 1 200px", minWidth: 0 }}>
            <div style={{ font: `400 13px/1.6 ${pixSans}`, color: "var(--fg2, #52525b)", overflowWrap: "anywhere" }}>
              <span style={{ fontWeight: 600, color: ink }}>{word}</span>{" "}
              <span id={`${uid}-t`} style={{ color: "var(--fg1, #18181b)" }}>{name}</span>
              {status === "done" && hasEdits && <EditedMark>{labels.edited}</EditedMark>}
            </div>
            {shownMessage && <div style={{ font: `400 13px/1.6 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{shownMessage}{status === "stale" && hasEdits ? ` ${labels.staleEdits}` : null}</div>}
            {status === "dismissed" && dismissReasons && dismissReasons.length > 0 && (
              <div role="group" aria-label={labels.why} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: 6 }}>
                <span style={{ font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{labels.why}</span>
                {dismissReasons.map((r) => (
                  <button key={r} type="button" className="pix-o-focus" aria-pressed={reason === r} onClick={() => { setReason(r); if (onDismissReason) onDismissReason(r); }}
                    style={{ padding: "3px 9px", border: `1px solid ${reason === r ? "var(--zinc-900, #18181b)" : "var(--border-field, #8b8b95)"}`, borderRadius: "var(--radius-full, 9999px)", background: reason === r ? "var(--zinc-900, #18181b)" : "transparent", color: reason === r ? "var(--fg-inverse, #fff)" : "var(--fg1, #18181b)", font: `500 12px/1.4 ${pixSans}`, cursor: "pointer" }}>{r}</button>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", alignSelf: "flex-start", gap: "2px 12px", paddingTop: 1 }}>
            {status === "done" && onUndo && !undoOver && (state.undoing ? <span style={{ font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{labels.undoing}</span> : <Quiet onClick={undo}>{labels.undo}</Quiet>)}
            {status === "dismissed" && !statusProp && <Quiet onClick={() => { setState({ status: "ready", message: null }); if (onRestore) onRestore(); }}>{labels.restore}</Quiet>}
            {status === "stale" && onShowLatest && <Quiet onClick={onShowLatest}>{labels.latest}</Quiet>}
            {status !== "dismissed" && fields.length > 0 && !(status === "stale" && hasEdits) && <Quiet aria-expanded={details} onClick={() => setOpen(!open)}>{details ? labels.hideDetails : labels.details}</Quiet>}
            {status === "stale" && hasEdits && copyButton()}
          </div>
          </div>
        </div>
        {details && status !== "dismissed" && <div style={{ padding: "4px 14px 12px", borderTop: "1px solid var(--divider, #f4f4f5)" }}><Preview fields={fields} values={values} edits={marks} labels={labels} locale={locale} /></div>}
        {announcer}
      </section>
    );
  }

  return (
    <section {...root}>
      <header style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "12px 10px 8px 14px" }}>
        <span style={{ marginTop: 3, color: "var(--fg2, #52525b)" }}><Ico d={icon || look.icon} /></span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div id={`${uid}-t`} style={{ font: `600 14px/1.5 ${pixSans}`, overflowWrap: "anywhere" }}>{name}</div>
          {agent && <div style={{ font: `400 12px/1.5 ${pixSans}`, color: "var(--fg3, #6f6f7a)" }}>From <span style={{ fontFamily: pixMono }}>{agent}</span></div>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 2, marginTop: -4 }}>
          {status === "drafting" && <Spinner size="sm" label={labels.drafting} />}
          {status !== "drafting" && copyButton()}
          {onDismiss && <IconButton label={labels.dismiss} iconPath={CROSS} size="sm" disabled={status === "working"} onClick={dismiss} />}
        </div>
      </header>
      <div style={{ padding: "0 14px" }}>
        {description && <div style={{ padding: "0 0 10px", font: `400 13px/1.6 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{description}</div>}
        {view && <div style={{ padding: "4px 0 10px" }}>{view}</div>}
        {editing ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, padding: "4px 0" }}>
            {fields.map((f) => {
              const e = edits[f.name], newer = !form && e && !same(f, e.from, f.value) && !same(f, e.value, f.value);
              return (
                <div key={f.name} data-pix-field={f.name} style={{ flex: f.half ? "1 1 calc(50% - 6px)" : "1 1 100%", minWidth: f.half ? "min(100%, 120px)" : 0, scrollMargin: "96px 0 16px" }}
                  onBlur={(ev) => { if (!ev.currentTarget.contains(ev.relatedTarget) && e) setTouched((t) => ({ ...t, [f.name]: true })); }}>
                  <FieldEditor field={f} id={`${uid}-${f.name}`} value={e ? e.value : f.value} onChange={(v) => setValue(f, v)} disabled={locked} error={half[f.name] ? labels.unfinished(half[f.name]) : touched[f.name] ? errors[f.name] : undefined} />
                  {changed[f.name] && !locked && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0 10px", marginTop: 4, font: `400 12px/1.5 ${pixSans}`, color: newer ? "var(--fault, #b45309)" : "var(--fg3, #6f6f7a)" }}>
                      <span>{newer ? labels.newer : labels.edited}</span>
                      <Quiet aria-label={`${newer ? labels.useNewer : labels.useOriginal}: ${f.label}`} onClick={() => takeAgents(f)}>{newer ? labels.useNewer : labels.useOriginal}</Quiet>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : <Preview fields={fields} values={values} edits={marks} labels={labels} locale={locale} />}
        {warn && (
          <div role="note" style={{ display: "flex", gap: 8, marginTop: 8, padding: "8px 10px", borderRadius: "var(--radius-md, 4px)", background: "var(--fault-bg, #fffbeb)", font: `400 13px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)" }}>
            <span style={{ marginTop: 2, color: "var(--fault, #b45309)" }}><Ico d={WARN} /></span><span style={{ minWidth: 0 }}>{warn}</span>
          </div>
        )}
        {status === "failed" && (
          <div style={{ display: "flex", gap: 8, marginTop: 8, padding: "8px 10px", borderRadius: "var(--radius-md, 4px)", background: "var(--claim-bg, #fef2f2)", font: `400 13px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)" }}>
            <span style={{ marginTop: 2, color: "var(--claim, #b91c1c)" }}><Ico d={WARN} /></span>
            <span style={{ minWidth: 0 }}><span style={{ fontWeight: 600, color: "var(--claim, #b91c1c)" }}>{labels.failed}.</span> {shownMessage}</span>
          </div>
        )}
      </div>
      <footer style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "12px 14px 14px" }}>
        {!form && (editing
          ? <Button size="sm" variant="outline" className="pix-o-focus" disabled={locked} onClick={stopEditing}>{labels.preview}</Button>
          : <Button size="sm" variant="outline" className="pix-o-focus" disabled={locked} data-pix-edit="" onClick={startEditing}>{labels.edit}</Button>)}
        {!form && editing && hasEdits && <Button size="sm" variant="ghost" className="pix-o-focus" disabled={locked} onClick={discard}>{labels.discard}</Button>}
        {!(editing && !form) && secondaryActions.map((a) => <Button key={a.label} size="sm" variant={form ? "outline" : "ghost"} className="pix-o-focus" disabled={locked || a.disabled} onClick={() => a.onSelect && a.onSelect(live)}>{a.label}</Button>)}
        <span style={{ flex: 1, minWidth: 0, font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{status === "ready" ? message : null}</span>
        <Button size="sm" className="pix-o-focus" disabled={status === "drafting"} loading={status === "working"} loadingLabel={labels.working} aria-keyshortcuts="Control+Enter Meta+Enter" onClick={submit}>{status === "failed" ? labels.retry : labels.submit}</Button>
      </footer>
      {announcer}
    </section>
  );
}

/**
 * What an agent wants to do, as a form a person can read, change and act on inside the conversation: an email to send,
 * time to block, a question to answer, a list to confirm. It keeps the person's edits apart from the agent's draft, and
 * shows what became of the press: working, done, failed, dismissed or out of date.
 */
export function ActionForm(props) {
  if (props.loading) return <Skeleton.Panel lines={6} style={{ width: "100%", maxWidth: 560, ...props.style }} />;
  return <ActionFormBase {...props} />;
}
