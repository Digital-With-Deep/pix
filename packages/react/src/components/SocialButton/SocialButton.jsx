import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans } from "../../internal/basics.jsx";
import { safeHref } from "../Markdown/safeHref.js";

const CSS = `.pix-so{transition:background 150ms,border-color 150ms}.pix-so:not(:disabled):hover{background:var(--bg-subtle,#fafafa)!important;border-color:var(--border-field,#8b8b95)!important}@keyframes pix-so-spin{to{transform:rotate(360deg)}}`;
const VERB = { continue: "Continue with", "sign-in": "Sign in with", "sign-up": "Sign up with", connect: "Connect" };

/**
 * Sign in, sign up or connect through another service. PIX ships no brand logos:
 * pass the provider's own mark as `icon`, from its brand page. Without one, the provider's initial stands in.
 */
export function SocialButton({ provider = "", icon, action = "continue", label, iconOnly = false, fullWidth = false, size = "md", href, onClick, busy = false, disabled = false, loading = false, style, ...rest }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-so-css", CSS); }, []);
  const h = size === "sm" ? 34 : size === "lg" ? 46 : 40;
  if (loading) return <Skeleton width={iconOnly ? h : fullWidth ? "100%" : 220} height={h} label="Loading button" style={style} />;
  const text = label || `${VERB[action] || VERB.continue} ${provider}`.trim();
  const link = href != null && !disabled && !busy ? safeHref(href) : null;
  const Tag = link ? "a" : "button";
  return (
    <Tag {...rest} href={link || undefined} type={link ? undefined : "button"} disabled={link ? undefined : disabled || busy} aria-busy={busy || undefined} onClick={onClick} aria-label={iconOnly ? text : undefined} title={iconOnly ? text : undefined}
      className="pix-so pix-o-focus"
      style={{ display: fullWidth ? "flex" : "inline-flex", alignItems: "center", justifyContent: "center", gap: 10, width: iconOnly ? h : fullWidth ? "100%" : undefined, height: h, boxSizing: "border-box", padding: iconOnly ? 0 : "0 16px",
        border: "1px solid var(--border-strong, #d4d4d8)", borderRadius: "var(--radius-md, 4px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", textDecoration: "none", whiteSpace: "nowrap",
        font: `600 ${size === "sm" ? 13 : 14}px/1 ${pixSans}`, cursor: disabled ? "not-allowed" : busy ? "progress" : "pointer", opacity: disabled ? 0.5 : 1, ...style }}>
      <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 18, height: 18, flexShrink: 0 }}>
        {busy ? <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: "pix-so-spin 800ms linear infinite" }}><path d="M21 12a9 9 0 11-6.2-8.56" /></svg>
          : icon || <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 18, height: 18, borderRadius: "var(--radius-md, 4px)", background: "var(--zinc-900, #18181b)", color: "var(--fg-inverse, #fff)", font: `700 11px/1 ${pixSans}` }}>{(provider[0] || "?").toUpperCase()}</span>}
      </span>
      {iconOnly ? null : text}
    </Tag>
  );
}
