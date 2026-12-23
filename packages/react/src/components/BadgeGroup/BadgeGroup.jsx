import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans } from "../../internal/basics.jsx";
import { safeHref } from "../Markdown/safeHref.js";

const TONES = {
  neutral: { ink: "var(--fg1, #18181b)", tag: "var(--zinc-100, #f4f4f5)", dot: "var(--zinc-500, #71717b)" },
  accent: { ink: "var(--accent-fg, #047857)", tag: "var(--accent-bg, #ecfdf5)", dot: "var(--accent, #10b981)" },
  info: { ink: "var(--blue-700, #1d4ed8)", tag: "var(--blue-50, #eff6ff)", dot: "var(--info, #3b82f6)" },
  warning: { ink: "var(--amber-700, #b45309)", tag: "var(--amber-50, #fffbeb)", dot: "var(--warning, #f59e0b)" },
  danger: { ink: "var(--red-700, #b91c1c)", tag: "var(--red-50, #fef2f2)", dot: "var(--danger, #ef4444)" },
};
const CSS = `.pix-bg-link{transition:border-color 150ms,background 150ms}.pix-bg-link:hover{border-color:var(--border-field,#8b8b95)!important;background:var(--bg-subtle,#fafafa)!important}`;

/** A short tag and one line of news in a single pill, such as a new model or a policy change. With `href` or `onClick` the whole pill is the link. */
export function BadgeGroup({ badge, children, tone = "neutral", dot = false, size = "md", badgePosition = "start", href, onClick, arrow, loading = false, style, ...rest }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-bg-css", CSS); }, []);
  if (loading) return <Skeleton width={260} height={size === "sm" ? 24 : 28} label="Loading announcement" style={{ borderRadius: 999, maxWidth: "100%", ...style }} />;
  const t = TONES[tone] || TONES.neutral;
  const sm = size === "sm";
  const link = href != null ? safeHref(href) : null;
  const interactive = !!link || !!onClick;
  const Tag = link ? "a" : onClick ? "button" : "span";
  const showArrow = arrow != null ? arrow : interactive;
  const tag = badge != null ? (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, flexShrink: 0, padding: sm ? "1px 7px" : "2px 9px", borderRadius: 999, background: t.tag, color: t.ink, font: `600 ${sm ? 11 : 12}px/1.5 ${pixSans}` }}>
      {dot ? <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 999, background: t.dot }} /> : null}{badge}
    </span>
  ) : null;
  return (
    <Tag {...rest} href={link || undefined} type={Tag === "button" ? "button" : undefined} onClick={onClick} className={interactive ? "pix-o-focus pix-bg-link" : undefined}
      style={{ display: "inline-flex", alignItems: "center", gap: 8, maxWidth: "100%", boxSizing: "border-box", minHeight: sm ? 24 : 30,
        padding: badgePosition === "end" ? (sm ? "2px 3px 2px 10px" : "3px 4px 3px 12px") : (sm ? "2px 10px 2px 3px" : "3px 12px 3px 4px"),
        border: "1px solid var(--border-strong, #d4d4d8)", borderRadius: 999, background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", textDecoration: "none",
        cursor: interactive ? "pointer" : "default", textAlign: "left", font: `500 ${sm ? 12 : 13}px/1.4 ${pixSans}`, ...style }}>
      {badgePosition === "end" ? null : tag}
      <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{children}</span>
      {showArrow ? <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0, color: "var(--fg3, #71717a)" }}><path d="M5 12h14M13 6l6 6-6 6" /></svg> : null}
      {badgePosition === "end" ? tag : null}
    </Tag>
  );
}
