import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Markdown } from "../Markdown/Markdown.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, pixMono, usePixId, useControllable, refocus } from "../../internal/basics.jsx";

const CSS = `.pix-me-tool:not(:disabled):hover{background:var(--bg-muted,#f4f4f5);color:var(--fg1,#18181b)}`;
const wrap = (mark) => (sel) => ({ text: mark + (sel || "text") + mark, from: mark.length, len: (sel || "text").length });
const prefix = (mark) => (sel) => { const lines = (sel || "Item").split("\n"); const text = lines.map((l, i) => (typeof mark === "function" ? mark(i) : mark) + l).join("\n"); return { text, from: 0, len: text.length, line: true }; };
const TOOLS = {
  bold: { label: "Bold", key: "b", d: "M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z", run: wrap("**") },
  italic: { label: "Italic", key: "i", d: "M10 5h8M6 19h8M14 5l-4 14", run: wrap("*") },
  heading: { label: "Heading", d: "M6 5v14M18 5v14M6 12h12", run: prefix("## ") },
  list: { label: "Bulleted list", d: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01", run: prefix("- ") },
  ordered: { label: "Numbered list", d: "M10 6h10M10 12h10M10 18h10M4 5l1.5-1v5M4 14.5c0-1.5 2.5-1.5 2.5 0S4 17.5 4 19h2.5", run: prefix((i) => `${i + 1}. `) },
  quote: { label: "Quote", d: "M5 6v12M10 8h10M10 12h10M10 16h6", run: prefix("> ") },
  code: { label: "Code", d: "M8 7l-5 5 5 5M16 7l5 5-5 5", run: (sel) => (sel && sel.includes("\n") ? { text: "```\n" + sel + "\n```", from: 4, len: sel.length } : wrap("`")(sel || "code")) },
  link: { label: "Link", key: "k", d: "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1", run: (sel) => ({ text: `[${sel || "text"}](https://)`, from: (sel || "text").length + 3, len: 8 }) },
};
const ALL = Object.keys(TOOLS);

/**
 * A text editor for instructions, prompts and notes that are stored as Markdown. The toolbar and shortcuts write the marks,
 * Preview renders them, and `variables` inserts placeholders such as {{customer_name}}.
 */
export function MarkdownEditor({ value, defaultValue = "", onChange, label, hint, error, placeholder, rows = 8, maxLength, tools = ALL, variables, actions, mode, defaultMode = "write", onModeChange, readOnly = false, disabled = false, required = false, id: idProp, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-me-css", CSS); }, []);
  const id = usePixId("pix-me-", idProp);
  const [text, setText] = useControllable(value, defaultValue, onChange);
  const [view, setView] = useControllable(mode, defaultMode, onModeChange);
  const [focus, setFocus] = React.useState(false);
  const [stop, setStop] = React.useState(0);
  const area = React.useRef(null), bar = React.useRef(null), next = React.useRef(null);
  const src = text == null ? "" : String(text);

  // Restore the selection after the text a tool wrote has rendered.
  React.useEffect(() => {
    if (!next.current || !area.current) return;
    const { from, to } = next.current; next.current = null;
    refocus(area.current); area.current.setSelectionRange(from, to);
  });
  if (loading) return <Skeleton label="Loading editor" style={style}>{label ? <Skeleton width={90} height={9} style={{ marginBottom: 8 }} /> : null}<Skeleton height={rows * 21 + 58} /></Skeleton>;

  const locked = readOnly || disabled;
  const insert = (make) => {
    const el = area.current;
    if (!el || locked) return;
    let a = el.selectionStart, b = el.selectionEnd;
    const probe = make("");
    if (probe.line) { a = src.lastIndexOf("\n", a - 1) + 1; const end = src.indexOf("\n", b); b = end < 0 ? src.length : end; }
    const r = make(src.slice(a, b));
    const out = src.slice(0, a) + r.text + src.slice(b);
    if (maxLength != null && out.length > maxLength) return;
    next.current = { from: a + r.from, to: a + r.from + r.len };
    setText(out);
  };
  const onKeyDown = (e) => {
    if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
    const t = tools.map((k) => TOOLS[k]).find((x) => x && x.key === e.key.toLowerCase());
    if (t) { e.preventDefault(); insert(t.run); }
  };
  const writing = view !== "preview";
  const shown = writing && !locked ? tools.filter((k) => TOOLS[k]) : [];
  const onBarKey = (e) => {
    const list = Array.from(bar.current.querySelectorAll("button"));
    const i = list.indexOf(document.activeElement);
    const to = e.key === "ArrowRight" ? (i + 1) % list.length : e.key === "ArrowLeft" ? (i - 1 + list.length) % list.length : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : -1;
    if (to >= 0) { e.preventDefault(); setStop(to); refocus(list[to]); }
  };
  const border = error ? "var(--danger, #ef4444)" : focus ? "var(--focus-ring, #047857)" : disabled ? "var(--border-strong, #d4d4d8)" : "var(--border-field, #8b8b95)";
  const tab = (key, name) => (
    <button key={key} type="button" aria-pressed={(key === "write") === writing} onClick={() => setView(key)} className="pix-o-focus"
      style={{ padding: "5px 10px", border: 0, borderRadius: "var(--radius-md, 4px)", background: (key === "write") === writing ? "var(--bg-muted, #f4f4f5)" : "transparent", color: (key === "write") === writing ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)", font: `500 13px/1.3 ${pixSans}`, cursor: "pointer" }}>{name}</button>
  );
  return (
    <div style={{ fontFamily: pixSans, ...style }}>
      {label != null && label !== "" ? <label htmlFor={id} style={{ display: "block", marginBottom: 6, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}{required ? <span aria-hidden="true" style={{ marginLeft: 2, color: "var(--fg2, #52525b)" }}>*</span> : null}</label> : null}
      <div style={{ border: `1px solid ${border}`, boxShadow: focus ? `0 0 0 1px ${border}` : "none", borderRadius: "var(--radius-md, 4px)", background: disabled ? "var(--bg-subtle, #fafafa)" : "var(--surface, #fff)", overflow: "hidden" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, padding: 5, borderBottom: "1px solid var(--border, #e4e4e7)" }}>
          <div role="group" aria-label="View" style={{ display: "inline-flex", gap: 2 }}>{tab("write", "Write")}{tab("preview", "Preview")}</div>
          {shown.length ? (
            <div ref={bar} role="toolbar" aria-label="Formatting" aria-controls={id} onKeyDown={onBarKey} style={{ display: "inline-flex", flexWrap: "wrap", gap: 1, paddingLeft: 6, borderLeft: "1px solid var(--border, #e4e4e7)" }}>
              {shown.map((k, i) => {
                const t = TOOLS[k];
                return <button key={k} type="button" tabIndex={i === Math.min(stop, shown.length - 1) ? 0 : -1} aria-label={t.label} title={t.label + (t.key ? ` (Ctrl or Cmd + ${t.key.toUpperCase()})` : "")} onMouseDown={(e) => e.preventDefault()} onFocus={() => setStop(i)} onClick={() => insert(t.run)} className="pix-me-tool pix-o-focus"
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, padding: 0, border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg2, #52525b)", cursor: "pointer" }}>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={t.d} /></svg></button>;
              })}
            </div>
          ) : null}
          {actions ? <div style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6 }}>{actions}</div> : null}
        </div>
        {writing ? (
          <textarea ref={area} id={id} value={src} rows={rows} maxLength={maxLength} placeholder={placeholder} disabled={disabled} readOnly={readOnly} required={required} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown}
            onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? id + "-msg" : undefined} aria-label={label ? undefined : "Markdown text"} className="pix-f-control"
            style={{ display: "block", width: "100%", boxSizing: "border-box", minHeight: 80, padding: "10px 12px", border: 0, outline: "none", resize: "vertical", background: "transparent", color: "var(--fg1, #18181b)", font: `400 13px/1.6 ${pixMono}` }} />
        ) : (
          <div id={id} role="region" aria-label="Preview" tabIndex={0} className="pix-o-focus" style={{ minHeight: rows * 21 + 20, boxSizing: "border-box", padding: "10px 14px", overflowX: "auto" }}>
            {src.trim() ? <Markdown text={src} /> : <span style={{ fontSize: 13, color: "var(--fg2, #52525b)" }}>Nothing to preview yet.</span>}
          </div>
        )}
        {(variables && variables.length && writing && !locked) || maxLength != null ? (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, padding: "6px 8px", borderTop: "1px solid var(--border, #e4e4e7)" }}>
            {variables && variables.length && writing && !locked ? <>
              <span style={{ font: `500 12px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>Insert</span>
              {variables.map((v) => { const n = typeof v === "string" ? v : v.name; return (
                <button key={n} type="button" title={typeof v === "string" ? undefined : v.description} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(() => ({ text: `{{${n}}}`, from: n.length + 4, len: 0 }))} className="pix-me-tool pix-o-focus"
                  style={{ padding: "2px 6px", border: "1px solid var(--border-strong, #d4d4d8)", borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg2, #52525b)", font: `500 11px/1.5 ${pixMono}`, cursor: "pointer" }}>{n}</button>); })}
            </> : null}
            {maxLength != null ? <span style={{ marginLeft: "auto", font: `500 11px ${pixMono}`, color: src.length >= maxLength ? "var(--fault, #b45309)" : "var(--fg2, #52525b)" }}>{src.length}/{maxLength}</span> : null}
          </div>
        ) : null}
      </div>
      {error || hint ? <div id={id + "-msg"} style={{ marginTop: 6, font: `${error ? 500 : 400} 12px/1.45 ${pixSans}`, color: error ? "var(--claim, #b91c1c)" : "var(--fg2, #52525b)" }}>{error || hint}</div> : null}
    </div>
  );
}
