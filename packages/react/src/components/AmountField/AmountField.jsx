import * as React from "react";
import { FieldSkeleton } from "../../internal/field.jsx";
import { pixSans, pixMono, usePixId, useControllable, ensureBasicsStyle } from "../../internal/basics.jsx";
import { currencyDigits, currencySymbol, formatAmount } from "../../internal/money.js";

/** Reads what a person typed or pasted: "1,200.50", "$1200" and "1200.5" are all numbers. */
function parse(text, digits) {
  const clean = String(text).replace(/[^0-9.]/g, "");
  if (!clean || clean === ".") return null;
  const [whole, ...rest] = clean.split(".");
  const n = Number(`${whole || "0"}.${rest.join("").slice(0, digits) || "0"}`);
  return Number.isFinite(n) ? n : null;
}

/** Type an amount of money. It keeps only digits and one decimal point, adds the separators when you leave, and can offer amounts to pick. */
export function AmountField(props) {
  if (props.loading) return <FieldSkeleton label={props.label != null} height={props.size === "lg" ? 60 : 38} style={props.style} />;
  const { loading, ...rest } = props;
  return <AmountFieldBase {...rest} />;
}

function AmountFieldBase({ label, hint, error, value, defaultValue = null, onChange, currency = "USD", locale = "en-US", presets = [], size = "md", placeholder, disabled = false, required = false, id: idProp, inputRef, style, ...rest }) {
  React.useEffect(ensureBasicsStyle, []);
  const id = usePixId("pix-amount-", idProp);
  const digits = currencyDigits(currency, locale);
  const grouped = (n) => (n == null ? "" : Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? digits : 0, maximumFractionDigits: digits }));
  const [current, setCurrent] = useControllable(value, defaultValue, onChange);
  const [draft, setDraft] = React.useState(null); // what is being typed; null shows the value
  const [hover, setHover] = React.useState(false);
  const focus = draft != null;
  const large = size === "lg";
  const border = error ? "var(--danger, #ef4444)" : focus ? "var(--focus-ring, #047857)" : disabled ? "var(--border-strong, #d6d3d1)" : hover ? "var(--border-field-hover, #57534e)" : "var(--border-field, #8b8580)";
  const noteId = id + "-note";
  const font = large ? `600 30px/1.2 ${pixMono}` : `400 14px/1.4 ${pixMono}`;
  return (
    <div style={{ fontFamily: pixSans, opacity: disabled ? 0.7 : 1, ...style }}>
      {label != null && label !== "" ? (
        <label htmlFor={id} style={{ display: "block", marginBottom: 6, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>
          {label}{required ? <span aria-hidden="true" style={{ marginLeft: 2, color: "var(--fg2, #52525b)" }}>*</span> : null}
        </label>
      ) : null}
      <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
        style={{ display: "flex", alignItems: "baseline", gap: large ? 8 : 6, padding: large ? "10px 14px" : "8px 10px", boxSizing: "border-box", borderRadius: "var(--radius-md, 4px)", border: `1px solid ${border}`, boxShadow: focus ? `0 0 0 1px ${border}` : "none",
          background: disabled ? "var(--bg-subtle, #fafafa)" : "var(--surface, #fff)", transition: "border-color 150ms, box-shadow 150ms" }}>
        <span aria-hidden="true" style={{ font, color: "var(--fg3, #6f6f7a)" }}>{currencySymbol(currency, locale)}</span>
        <input {...rest} id={id} ref={inputRef} type="text" inputMode="decimal" autoComplete="off" className="pix-f-control" disabled={disabled} required={required} placeholder={placeholder != null ? placeholder : digits ? "0.00" : "0"}
          value={focus ? draft : grouped(current)} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? noteId : undefined}
          onFocus={(e) => { setDraft(current == null ? "" : String(current)); if (rest.onFocus) rest.onFocus(e); }}
          onBlur={(e) => { setDraft(null); if (rest.onBlur) rest.onBlur(e); }}
          onChange={(e) => { const text = e.target.value.replace(/[^0-9.,]/g, ""); setDraft(text); setCurrent(parse(text, digits)); }}
          style={{ flex: 1, minWidth: 0, margin: 0, padding: 0, border: 0, outline: "none", background: "transparent", font, letterSpacing: large ? "-0.02em" : undefined, fontVariantNumeric: "tabular-nums", color: "var(--fg1, #18181b)" }} />
        <span style={{ font: `500 12px/1.4 ${pixMono}`, color: "var(--fg3, #6f6f7a)" }}>{currency}</span>
      </div>
      {presets.length ? (
        <div role="group" aria-label="Amounts to pick" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
          {presets.map((p) => {
            const item = typeof p === "number" ? { value: p } : p, on = current === item.value;
            return (
              <button key={item.value} type="button" className="pix-o-focus" disabled={disabled} aria-pressed={on} onClick={() => { setDraft(null); setCurrent(item.value); }}
                style={{ padding: "4px 10px", minHeight: 28, borderRadius: "var(--radius-md, 4px)", cursor: disabled ? "not-allowed" : "pointer", font: `500 12px/1.4 ${pixSans}`,
                  border: `1px solid ${on ? "var(--fg1, #18181b)" : "var(--border-field, #8b8b95)"}`, background: on ? "var(--bg-muted, #f4f4f5)" : "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
                {item.label || formatAmount(item.value, { currency, locale, cents: item.value % 1 !== 0 })}
              </button>
            );
          })}
        </div>
      ) : null}
      {error ? <div id={noteId} style={{ marginTop: 6, font: `500 12px/1.45 ${pixSans}`, color: "var(--claim, #b91c1c)" }}>{error}</div>
        : hint ? <div id={noteId} style={{ marginTop: 6, font: `400 12px/1.45 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{hint}</div> : null}
    </div>
  );
}
