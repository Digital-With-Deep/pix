import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { IconButton } from "../IconButton/IconButton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, pixMono, usePixId } from "../../internal/basics.jsx";

const CSS = `.pix-fu-zone:hover{border-color:var(--fg2,#52525b)!important;background:var(--bg-subtle,#fafafa)}.pix-fu-zone:focus-within{outline:2px solid var(--focus-ring,#047857);outline-offset:2px}
@keyframes pix-fu-slide{0%{left:-35%}100%{left:100%}}.pix-fu-ind{position:absolute;top:0;height:100%;width:35%;animation:pix-fu-slide 1.4s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.pix-fu-ind{animation-duration:4s}}`;
const STATE = {
  uploading: { text: "Uploading", ink: "var(--fg2, #52525b)" }, reading: { text: "Reading", ink: "var(--blue-700, #1d4ed8)" },
  ready: { text: "Ready", ink: "var(--truth, #047857)" }, failed: { text: "Failed", ink: "var(--claim, #b91c1c)" },
};
const bytes = (n) => (n == null ? null : n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1)} MB`);
const fits = (file, accept) => !accept || accept.split(",").map((a) => a.trim().toLowerCase()).filter(Boolean).some((a) => (a.startsWith(".") ? file.name.toLowerCase().endsWith(a) : a.endsWith("/*") ? file.type.startsWith(a.slice(0, -1)) : file.type === a));

/**
 * Drop files or choose them, then follow each one from upload to ready. `reading` is the state in between,
 * while an agent splits and indexes a document. The app does the uploading: this shows the files it is given.
 */
export function FileUpload({ files = [], onAdd, onRemove, onRetry, accept, maxSize, multiple = true, label, title = "Drop files here", hint, buttonLabel = "Choose files", compact = false, disabled = false, id: idProp, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-fu-css", CSS); }, []);
  const id = usePixId("pix-fu-", idProp);
  const [over, setOver] = React.useState(false);
  const [refused, setRefused] = React.useState([]);
  const depth = React.useRef(0);
  if (loading) return <Skeleton height={compact ? 64 : 150} label="Loading upload" style={{ borderRadius: "var(--radius-xl, 8px)", ...style }} />;
  const take = (list) => {
    const all = Array.from(list || []).slice(0, multiple ? undefined : 1), ok = [], no = [];
    all.forEach((f) => { if (!fits(f, accept)) no.push(`${f.name} isn't a type this takes.`); else if (maxSize && f.size > maxSize) no.push(`${f.name} is over ${bytes(maxSize)}.`); else ok.push(f); });
    setRefused(no);
    if (ok.length && onAdd) onAdd(ok);
  };
  const drop = (e) => { e.preventDefault(); depth.current = 0; setOver(false); if (!disabled) take(e.dataTransfer.files); };
  return (
    <div style={{ fontFamily: pixSans, minWidth: 0, ...style }}>
      {label ? <div id={id + "-l"} style={{ marginBottom: 6, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}</div> : null}
      <label htmlFor={id} className={disabled ? undefined : "pix-fu-zone"} onDragEnter={(e) => { e.preventDefault(); depth.current++; if (!disabled) setOver(true); }} onDragOver={(e) => e.preventDefault()} onDragLeave={() => { if (--depth.current <= 0) { depth.current = 0; setOver(false); } }} onDrop={drop}
        style={{ position: "relative", display: "flex", flexDirection: compact ? "row" : "column", alignItems: "center", justifyContent: compact ? "flex-start" : "center", gap: compact ? 14 : 6, boxSizing: "border-box", padding: compact ? "14px 16px" : "26px 20px", borderRadius: "var(--radius-xl, 8px)", textAlign: compact ? "left" : "center",
          border: `1.5px dashed ${over ? "var(--focus-ring, #047857)" : "var(--border-field, #8b8b95)"}`, background: over ? "var(--accent-bg, #ecfdf5)" : undefined, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.55 : 1, transition: "background 120ms, border-color 120ms" }}>
        <input id={id} type="file" multiple={multiple} accept={accept} disabled={disabled} onChange={(e) => { take(e.target.files); e.target.value = ""; }} aria-label={typeof label === "string" ? `${label}: ${buttonLabel}` : buttonLabel} aria-describedby={hint ? id + "-h" : undefined} style={{ position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" }} />
        <svg viewBox="0 0 24 24" width={compact ? 22 : 26} height={compact ? 22 : 26} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0, color: "var(--fg2, #52525b)" }}><path d="M12 15V4M8 8l4-4 4 4M4 15v3a2 2 0 002 2h12a2 2 0 002-2v-3" /></svg>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: "block", font: `500 14px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{over ? "Drop to add" : <>{title}, or <span style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>{buttonLabel.charAt(0).toLowerCase() + buttonLabel.slice(1)}</span></>}</span>
          {hint ? <span id={id + "-h"} style={{ display: "block", marginTop: 2, font: `400 13px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{hint}</span> : null}
        </span>
      </label>
      <div role="alert">{refused.map((t) => <p key={t} style={{ margin: "8px 0 0", font: `500 13px/1.45 ${pixSans}`, color: "var(--claim, #b91c1c)" }}>{t}</p>)}</div>
      {files.length ? (
        <ul aria-label="Files" style={{ listStyle: "none", margin: "12px 0 0", padding: 0, display: "grid", gap: 8 }}>
          {files.map((f, i) => {
            const s = STATE[f.status] || STATE.ready, busy = f.status === "uploading" || f.status === "reading", known = f.progress != null;
            const ext = (/\.([a-z0-9]{1,5})$/i.exec(f.name) || [])[1];
            return (
              <li key={f.id || i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", border: `1px solid ${f.status === "failed" ? "var(--red-200, #fecaca)" : "var(--border, #e4e4e7)"}`, borderRadius: "var(--radius-lg, 6px)", background: "var(--surface, #fff)" }}>
                <span aria-hidden="true" style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", width: 32, height: 38, flexShrink: 0, boxSizing: "border-box", paddingBottom: 5, borderRadius: "var(--radius-md, 4px)", border: "1px solid var(--border-strong, #d4d4d8)", background: "var(--bg-subtle, #fafafa)", font: `600 9px/1 ${pixMono}`, color: "var(--fg2, #52525b)" }}>{ext ? ext.toUpperCase().slice(0, 4) : "FILE"}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `500 13px/1.45 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{f.name}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0 8px", font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{f.size != null ? <span style={{ fontFamily: pixMono }}>{typeof f.size === "number" ? bytes(f.size) : f.size}</span> : null}<span role="status" style={{ color: s.ink, fontWeight: 500 }}>{f.statusText || s.text}{busy && known ? ` ${Math.round(f.progress)}%` : ""}</span>{f.detail ? <span>{f.detail}</span> : null}</div>
                  {busy ? <div role="progressbar" aria-label={`${s.text} ${f.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={known ? Math.round(f.progress) : undefined} style={{ position: "relative", height: 4, marginTop: 6, borderRadius: "var(--radius-md, 4px)", overflow: "hidden", background: "var(--zinc-200, #e4e4e7)" }}>{known ? <div style={{ width: `${f.progress}%`, height: "100%", borderRadius: "var(--radius-md, 4px)", background: s.ink, transition: "width 200ms" }} /> : <div className="pix-fu-ind" style={{ borderRadius: "var(--radius-md, 4px)", background: s.ink }} />}</div> : null}
                </div>
                {f.status === "failed" && onRetry ? <button type="button" onClick={() => onRetry(f)} className="pix-o-focus" style={{ padding: "5px 10px", border: "1px solid var(--border-strong, #d4d4d8)", borderRadius: "var(--radius-md, 4px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", font: `500 12px/1.4 ${pixSans}`, cursor: "pointer" }}>Try again</button> : null}
                {onRemove ? <IconButton size="sm" tooltip={false} label={`Remove ${f.name}`} iconPath="M6 6l12 12M18 6L6 18" onClick={() => onRemove(f)} /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
