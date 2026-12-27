import * as React from "react";
import { FieldSkeleton } from "../../internal/field.jsx";
import { ensureBasicsStyle, pixSans, pixMono, usePixId, useControllable, srOnly, CloseGlyph, refocus } from "../../internal/basics.jsx";

/** A field that holds a list of short values: allowed tools, labels, email addresses. Enter or a comma adds one, Backspace takes the last one back. */
export function TagsInput({ value, defaultValue = [], onChange, label, hint, error, placeholder = "Add and press Enter", max, validate, suggestions, mono = false, separators = [","], disabled = false, required = false, id: idProp, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  const id = usePixId("pix-tags-", idProp);
  const [tags, setTags] = useControllable(value, defaultValue, onChange);
  const [text, setText] = React.useState("");
  const [focus, setFocus] = React.useState(false);
  const [problem, setProblem] = React.useState(null);
  const [said, setSaid] = React.useState("");
  const input = React.useRef(null);
  if (loading) return <FieldSkeleton label={label != null && label !== ""} height={40} style={style} />;
  const list = tags || [];
  const full = max != null && list.length >= max;

  const add = (raw) => {
    const next = [...list], added = [];
    let wrong = null;
    raw.map((t) => t.trim()).filter(Boolean).forEach((t) => {
      if (max != null && next.length >= max) { wrong = `Up to ${max}. Remove one to add another.`; return; }
      if (next.some((x) => x.toLowerCase() === t.toLowerCase())) { wrong = `${t} is already in the list.`; return; }
      const v = validate ? validate(t) : null;
      if (v) { wrong = v; return; }
      next.push(t); added.push(t);
    });
    setProblem(wrong);
    if (added.length) { setTags(next); setSaid(`Added ${added.join(", ")}`); }
    return added.length > 0;
  };
  const remove = (i) => { setTags(list.filter((_, j) => j !== i)); setSaid(`Removed ${list[i]}`); setProblem(null); refocus(input.current); };
  const split = (s) => separators.reduce((parts, sep) => parts.flatMap((p) => p.split(sep)), [s]).flatMap((p) => p.split(/[\n\t]/));
  const type = (v) => {
    if (separators.some((s) => v.includes(s)) || /[\n\t]/.test(v)) { const parts = split(v); const rest = parts.pop(); const ok = add(parts); setText(ok ? rest.trimStart() : v.replace(/[,\n\t]+$/, "")); } else { setText(v); if (problem) setProblem(null); }
  };
  const onKeyDown = (e) => {
    if (e.key === "Enter" && text.trim()) { e.preventDefault(); if (add([text])) setText(""); }
    else if (e.key === "Backspace" && !text && list.length) { e.preventDefault(); remove(list.length - 1); }
  };
  const message = error || problem;
  const border = message ? "var(--danger, #ef4444)" : focus ? "var(--focus-ring, #047857)" : disabled ? "var(--border-strong, #d4d4d8)" : "var(--border-field, #8b8b95)";
  const open = suggestions ? suggestions.filter((s) => !list.includes(s)) : [];
  return (
    <div style={{ fontFamily: pixSans, ...style }}>
      {label != null && label !== "" ? <label htmlFor={id} style={{ display: "block", marginBottom: 6, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}{required ? <span aria-hidden="true" style={{ marginLeft: 2, color: "var(--fg2, #52525b)" }}>*</span> : null}</label> : null}
      <div onMouseDown={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); refocus(input.current); } }}
        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, minHeight: 40, boxSizing: "border-box", padding: "5px 8px", border: `1px solid ${border}`, boxShadow: focus ? `0 0 0 1px ${border}` : "none", borderRadius: "var(--radius-md, 4px)", background: disabled ? "var(--bg-subtle, #fafafa)" : "var(--surface, #fff)", cursor: disabled ? "not-allowed" : "text" }}>
        {list.map((t, i) => (
          <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 4, maxWidth: "100%", padding: disabled ? "3px 8px" : "3px 3px 3px 8px", borderRadius: "var(--radius-md, 4px)", background: "var(--bg-muted, #f4f4f5)", color: "var(--fg1, #18181b)", font: `500 12px/1.5 ${mono ? pixMono : pixSans}` }}>
            <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t}</span>
            {disabled ? null : <button type="button" aria-label={`Remove ${t}`} onClick={() => remove(i)} className="pix-o-focus" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 18, height: 18, padding: 0, border: 0, borderRadius: "var(--radius-sm, 2px)", background: "transparent", color: "var(--fg2, #52525b)", cursor: "pointer" }}><CloseGlyph size={11} /></button>}
          </span>
        ))}
        <input ref={input} id={id} value={text} disabled={disabled} required={required && !list.length} placeholder={list.length ? "" : placeholder} onChange={(e) => type(e.target.value)} onKeyDown={onKeyDown}
          onFocus={() => setFocus(true)} onBlur={() => { setFocus(false); if (text.trim() && add([text])) setText(""); }} aria-invalid={message ? true : undefined} aria-describedby={message || hint ? id + "-msg" : undefined}
          className="pix-f-control" autoComplete="off"
          style={{ flex: "1 1 90px", minWidth: 60, padding: "4px 2px", border: 0, outline: "none", background: "transparent", color: "var(--fg1, #18181b)", font: `400 14px/1.4 ${mono ? pixMono : pixSans}` }} />
        {max != null ? <span aria-hidden="true" style={{ font: `500 11px ${pixMono}`, color: full ? "var(--fault, #b45309)" : "var(--fg3, #6f6f7a)" }}>{list.length}/{max}</span> : null}
      </div>
      {message || hint ? <div id={id + "-msg"} style={{ marginTop: 6, font: `${message ? 500 : 400} 12px/1.45 ${pixSans}`, color: message ? "var(--claim, #b91c1c)" : "var(--fg2, #52525b)" }}>{message || hint}</div> : null}
      {open.length && !disabled && !full ? (
        <div role="group" aria-label="Suggestions" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          {open.map((s) => <button key={s} type="button" onClick={() => add([s])} className="pix-o-focus" style={{ padding: "3px 8px", border: "1px dashed var(--border-field, #8b8b95)", borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg2, #52525b)", font: `500 12px/1.4 ${mono ? pixMono : pixSans}`, cursor: "pointer" }}><span aria-hidden="true">+ </span>{s}</button>)}
        </div>
      ) : null}
      <span role="status" style={srOnly}>{said}</span>
    </div>
  );
}
