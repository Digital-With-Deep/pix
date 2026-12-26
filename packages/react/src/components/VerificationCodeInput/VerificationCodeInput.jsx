import * as React from "react";
import { FieldSkeleton } from "../../internal/field.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, pixMono, usePixId, useControllable } from "../../internal/basics.jsx";

const CSS = `@keyframes pix-vc-blink{50%{opacity:0}}.pix-vc-caret{animation:pix-vc-blink 1.1s step-end infinite}@media (prefers-reduced-motion:reduce){.pix-vc-caret{animation:none}}.pix-vc::selection{background:transparent}`;
const SIZES = { sm: [36, 44, 18], md: [44, 54, 22], lg: [56, 66, 28] };

/** Boxes for a one-time code. Under them is one real input, so paste, text-message autofill and screen readers all work. */
export function VerificationCodeInput({ length = 6, value, defaultValue = "", onChange, onComplete, label, hint, error, type = "numeric", groupSize, size = "md", autoFocus = false, disabled = false, id: idProp, name, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-vc-css", CSS); }, []);
  const id = usePixId("pix-vc-", idProp);
  const [current, setCurrent] = useControllable(value, defaultValue, onChange);
  const [focus, setFocus] = React.useState(false);
  const input = React.useRef(null);
  const [w, h, fs] = SIZES[size] || SIZES.md;
  if (loading) return <FieldSkeleton label={!!label} height={h} style={{ width: length * (w + 8), maxWidth: "100%", ...style }} />;
  const clean = (s) => String(s || "").replace(type === "numeric" ? /\D/g : /[^a-z0-9]/gi, "").toUpperCase().slice(0, length);
  const code = clean(current);
  // After a wrong code, typing starts a new one instead of being dropped by the full field.
  const set = (raw) => { const all = String(raw || ""), next = clean(error && code.length === length && all.length > length && all.toUpperCase().startsWith(code) ? all.slice(length) : all); if (next === code) return; setCurrent(next); if (next.length === length && onComplete) onComplete(next); };
  const at = Math.min(code.length, length - 1);
  return (
    <div style={{ fontFamily: pixSans, ...style }}>
      {label ? <label htmlFor={id} style={{ display: "block", marginBottom: 8, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}</label> : null}
      <div style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8, maxWidth: "100%", opacity: disabled ? 0.55 : 1 }}>
        {Array.from({ length }, (_, i) => {
          const on = focus && i === at;
          return (
            <React.Fragment key={i}>
              {groupSize && i && i % groupSize === 0 ? <span aria-hidden="true" style={{ width: 10, height: 2, flexShrink: 1, background: "var(--border-field, #8b8b95)" }} /> : null}
              <span aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: `0 1 ${w}px`, minWidth: 0, width: w, height: h, boxSizing: "border-box", borderRadius: "var(--radius-lg, 6px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)",
                border: `1px solid ${error ? "var(--danger, #ef4444)" : on ? "var(--focus-ring, #047857)" : "var(--border-field, #8b8b95)"}`, boxShadow: on ? "0 0 0 1px var(--focus-ring, #047857)" : "none", font: `600 ${fs}px/1 ${pixMono}` }}>
                {code[i] || (on ? <span className="pix-vc-caret" style={{ width: 1.5, height: fs, background: "var(--fg1, #18181b)" }} /> : null)}
              </span>
            </React.Fragment>
          );
        })}
        <input ref={input} id={id} name={name} value={code} onChange={(e) => set(e.target.value)} disabled={disabled} autoFocus={autoFocus} autoComplete="one-time-code" inputMode={type === "numeric" ? "numeric" : "text"} autoCapitalize="characters" spellCheck={false}
          aria-label={label ? undefined : `${length}-character code`} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? id + "-msg" : undefined} className="pix-vc"
          onFocus={(e) => { setFocus(true); const n = e.target.value.length; try { e.target.setSelectionRange(n, n); } catch (x) { /* not a text input */ } }} onBlur={() => setFocus(false)}
          onPaste={(e) => { const t = e.clipboardData && e.clipboardData.getData("text"); if (t) { e.preventDefault(); set(t); } }}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, border: 0, outline: "none", background: "transparent", color: "transparent", caretColor: "transparent", fontSize: 16, letterSpacing: "1em", cursor: disabled ? "not-allowed" : "text" }} />
      </div>
      {error || hint ? <div id={id + "-msg"} role={error ? "alert" : undefined} style={{ marginTop: 8, font: `${error ? 500 : 400} 13px/1.45 ${pixSans}`, color: error ? "var(--claim, #b91c1c)" : "var(--fg2, #52525b)" }}>{error || hint}</div> : null}
    </div>
  );
}
