import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureStyle, pixSans, usePixId, useControllable, srOnly } from "../../internal/basics.jsx";

const CSS = `.pix-rt input:focus-visible+span{outline:2px solid var(--focus-ring,#047857);outline-offset:2px;border-radius:var(--radius-md,4px)}`;
const STAR = "M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.45L12 17.45 6.2 20.5l1.1-6.45-4.7-4.6 6.5-.95z";
const SIZES = { sm: 16, md: 22, lg: 30 };

function Star({ share, size, id }) {
  const on = "var(--amber-500, #f59e0b)", off = "var(--zinc-300, #d4d4d8)";
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" style={{ display: "block" }}>
      {share > 0 && share < 1 ? <defs><linearGradient id={id}><stop offset={share} stopColor={on} /><stop offset={share} stopColor={off} /></linearGradient></defs> : null}
      <path d={STAR} fill={share >= 1 ? on : share <= 0 ? off : `url(#${id})`} />
    </svg>
  );
}

/** Stars from 1 to `max`. Pickable by default, for rating an answer or a run; `readOnly` shows an average with part stars and an optional count. */
export function Rating({ value, defaultValue = 0, onChange, max = 5, readOnly = false, disabled = false, label = "Rating", descriptions, count, showValue = false, size = "md", name, loading = false, style }) {
  React.useEffect(() => ensureStyle("pix-rt-css", CSS), []);
  const id = usePixId("pix-rt-");
  const [current, setCurrent] = useControllable(value, defaultValue, onChange);
  const [hover, setHover] = React.useState(0);
  const px = typeof size === "number" ? size : SIZES[size] || SIZES.md;
  if (loading) return <Skeleton width={px * max + 4 * (max - 1)} height={px} label="Loading rating" style={style} />;
  const now = Number(current) || 0;
  const wrap = { display: "inline-flex", alignItems: "center", gap: 10, fontFamily: pixSans, ...style };
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  if (readOnly) {
    const text = `${Math.round(now * 10) / 10}`;
    return (
      <span style={wrap}>
        <span role="img" aria-label={`${label}: ${text} out of ${max}${count != null ? `, ${count} ratings` : ""}`} style={{ display: "inline-flex", gap: 2 }}>
          {stars.map((n) => <Star key={n} id={`${id}-${n}`} size={px} share={Math.max(0, Math.min(1, now - (n - 1)))} />)}
        </span>
        {showValue || count != null ? <span aria-hidden="true" style={{ font: `500 13px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{showValue ? <b style={{ fontWeight: 600, color: "var(--fg1, #18181b)" }}>{text}</b> : null}{showValue && count != null ? " " : ""}{count != null ? `(${count.toLocaleString ? count.toLocaleString("en-US") : count})` : null}</span> : null}
      </span>
    );
  }
  const shown = hover || now;
  return (
    <fieldset disabled={disabled} className="pix-rt" onMouseLeave={() => setHover(0)} style={{ ...wrap, margin: 0, padding: 0, border: 0, opacity: disabled ? 0.5 : 1 }}>
      <legend style={srOnly}>{label}</legend>
      <span style={{ display: "inline-flex" }}>
        {stars.map((n) => (
          <label key={n} onMouseEnter={() => !disabled && setHover(n)} style={{ position: "relative", display: "inline-flex", padding: 2, cursor: disabled ? "not-allowed" : "pointer" }}>
            <input type="radio" name={name || id} value={n} checked={now === n} onChange={() => setCurrent(n)} aria-label={`${n} of ${max}${descriptions && descriptions[n - 1] ? `, ${descriptions[n - 1]}` : ""}`} style={{ position: "absolute", inset: 0, opacity: 0, margin: 0, cursor: "inherit" }} />
            <span style={{ display: "inline-flex" }}><Star id={`${id}-${n}`} size={px} share={n <= shown ? 1 : 0} /></span>
          </label>
        ))}
      </span>
      {descriptions ? <span aria-hidden="true" style={{ minWidth: 0, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{descriptions[shown - 1] || ""}</span> : null}
    </fieldset>
  );
}
