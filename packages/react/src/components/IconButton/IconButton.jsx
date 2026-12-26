import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Tooltip } from "../Tooltip/Tooltip.jsx";
import { ensureBasicsStyle, ensureStyle, srOnly } from "../../internal/basics.jsx";

const CSS = `.pix-ib{transition:background 150ms,color 150ms,border-color 150ms}.pix-ib:not(:disabled):hover{background:var(--bg-muted,#f4f4f5);color:var(--fg1,#18181b)}.pix-ib[data-v="outline"]:not(:disabled):hover{border-color:var(--border-field,#8b8b95)}
.pix-ib[data-v="solid"]:not(:disabled):hover{background:var(--zinc-800,#27272a);color:var(--fg-inverse,#fff)}.pix-ib[data-v="danger"]:not(:disabled):hover{background:var(--red-50,#fef2f2);color:var(--red-700,#b91c1c)}
.pix-ib svg{display:block}@keyframes pix-ib-spin{to{transform:rotate(360deg)}}`;
const SIZES = { xs: [24, 14], sm: [30, 15], md: [36, 17], lg: [42, 19] };
const LOOK = {
  ghost: { background: "transparent", color: "var(--fg2, #52525b)", border: "1px solid transparent" },
  outline: { background: "var(--surface, #fff)", color: "var(--fg2, #52525b)", border: "1px solid var(--border-strong, #d4d4d8)" },
  solid: { background: "var(--zinc-900, #18181b)", color: "var(--fg-inverse, #fff)", border: "1px solid transparent" },
  danger: { background: "transparent", color: "var(--fg2, #52525b)", border: "1px solid transparent" },
};
const Glyph = ({ d, size }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>;

/** A square button with only an icon. `label` is required: it is the accessible name and, unless `tooltip` is false, the tooltip. */
export const IconButton = React.forwardRef(function IconButton({ label, iconPath, children, variant = "ghost", size = "md", tooltip = true, tooltipPlacement = "top", pressed, busy = false, disabled = false, loading = false, style, className, ...rest }, ref) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-ib-css", CSS); }, []);
  const [box, icon] = SIZES[size] || SIZES.md;
  if (loading) return <Skeleton width={box} height={box} label="Loading button" style={style} />;
  const button = (
    <button ref={ref} type="button" {...rest} aria-label={label} aria-pressed={pressed} aria-busy={busy || undefined} disabled={disabled || busy} data-v={variant}
      className={"pix-ib pix-o-focus" + (className ? " " + className : "")}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: box, height: box, padding: 0, boxSizing: "border-box", borderRadius: "var(--radius-md, 4px)",
        cursor: disabled ? "not-allowed" : busy ? "progress" : "pointer", opacity: disabled ? 0.45 : 1, ...(LOOK[variant] || LOOK.ghost),
        ...(pressed ? { background: "var(--bg-muted, #f4f4f5)", color: "var(--fg1, #18181b)" } : null), ...style }}>
      {busy ? <span aria-hidden="true" style={{ display: "inline-flex", animation: "pix-ib-spin 800ms linear infinite" }}><Glyph d="M21 12a9 9 0 11-6.2-8.56" size={icon} /></span>
        : children || (iconPath ? <Glyph d={iconPath} size={icon} /> : null)}
    </button>
  );
  if (tooltip === false || !label) return button;
  return <Tooltip content={tooltip === true ? label : tooltip} placement={tooltipPlacement}>{button}</Tooltip>;
});

/** Copies `text` and confirms with a check for two seconds. The result is announced to screen readers. */
export function CopyButton({ text, label = "Copy", copiedLabel = "Copied", failedLabel = "Copy failed", onCopy, loading, ...rest }) {
  const [state, setState] = React.useState("idle");
  const timer = React.useRef(0);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    const value = typeof text === "function" ? text() : text == null ? "" : String(text);
    let next = "failed";
    try { await navigator.clipboard.writeText(value); next = "copied"; if (onCopy) onCopy(value); } catch (e) { /* clipboard blocked: say so */ }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  };
  const shown = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label;
  return (
    <span style={{ display: "inline-flex" }}>
      <IconButton {...rest} loading={loading} label={shown} onClick={copy}
        iconPath={state === "copied" ? "M5 13l4 4L19 7" : state === "failed" ? "M6 6l12 12M18 6L6 18" : "M9 9h10a1 1 0 011 1v10a1 1 0 01-1 1H9a1 1 0 01-1-1V10a1 1 0 011-1zM5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1"} />
      <span role="status" style={srOnly}>{state === "idle" ? "" : shown}</span>
    </span>
  );
}

/** The dismiss button for panels, banners and dialogs. */
export function CloseButton({ label = "Close", size = "sm", ...rest }) {
  return <IconButton label={label} size={size} tooltip={false} iconPath="M6 6l12 12M18 6L6 18" {...rest} />;
}
