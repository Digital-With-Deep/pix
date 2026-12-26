import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { IconButton } from "../IconButton/IconButton.jsx";
import { Drawer } from "../Drawer/Drawer.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, useControllable } from "../../internal/basics.jsx";
import { useWidth } from "../../internal/chart.jsx";
import { safeHref } from "../Markdown/safeHref.js";

const CSS = `.pix-hn-i:hover{color:var(--fg1,#18181b)!important;background:var(--bg-muted,#f4f4f5)!important}`;

/** An app header with the main places across the top, for apps with few areas. Under `collapseAt` the links move into a drawer behind a menu button. */
export function HeaderNav({ brand, items = [], activeKey, defaultActiveKey, onNavigate, actions, subItems, activeSubKey, onSubNavigate, label = "Main", subLabel = "Section", collapseAt = 720, maxWidth, linkAs, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-hn-css", CSS); }, []);
  const [box, width] = useWidth(1200);
  const [current, setCurrent] = useControllable(activeKey, defaultActiveKey, onNavigate);
  const [open, setOpen] = React.useState(false);
  if (loading) return <Skeleton label="Loading navigation" style={{ display: "flex", alignItems: "center", gap: 20, height: 60, padding: "0 20px", borderBottom: "1px solid var(--border, #e4e4e7)", ...style }}><Skeleton width={110} height={18} /><span style={{ flex: 1, display: "flex", gap: 16 }}>{[60, 70, 54].map((w) => <Skeleton key={w} width={w} height={12} />)}</span><Skeleton variant="circle" width={32} height={32} /></Skeleton>;
  const small = width < collapseAt;
  const link = (it, on, go, tall) => {
    const href = it.href ? safeHref(it.href) : null, Tag = href ? linkAs || "a" : "button";
    return (
      <Tag href={href || undefined} type={href ? undefined : "button"} disabled={href ? undefined : it.disabled} aria-current={on ? "page" : undefined} onClick={(e) => { if (it.disabled) { e.preventDefault(); return; } go(it.key != null ? it.key : it.label, it); setOpen(false); }} className="pix-hn-i pix-o-focus"
        style={{ display: "flex", alignItems: "center", gap: 8, width: tall ? "100%" : undefined, boxSizing: "border-box", padding: tall ? "10px 12px" : "7px 11px", border: 0, borderRadius: "var(--radius-lg, 6px)", background: on ? "var(--bg-muted, #f4f4f5)" : "transparent", color: on ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)", textDecoration: "none", whiteSpace: "nowrap", font: `${on ? 600 : 500} 14px/1.3 ${pixSans}`, cursor: it.disabled ? "not-allowed" : "pointer", opacity: it.disabled ? 0.5 : 1 }}>
        {it.iconPath ? <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={it.iconPath} /></svg> : null}
        {it.label}
        {it.badge != null ? <span style={{ marginLeft: tall ? "auto" : 0, padding: "0 6px", borderRadius: 999, background: on ? "var(--surface, #fff)" : "var(--bg-muted, #f4f4f5)", font: `600 11px/1.7 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{it.badge}</span> : null}
      </Tag>
    );
  };
  const list = (its, now, go, tall) => <ul style={{ display: "flex", flexDirection: tall ? "column" : "row", gap: 2, listStyle: "none", margin: 0, padding: 0 }}>{its.map((it) => <li key={it.key || it.label}>{link(it, now === (it.key != null ? it.key : it.label), go, tall)}</li>)}</ul>;
  const inner = { maxWidth, margin: "0 auto", boxSizing: "border-box", padding: "0 20px" };
  return (
    <header ref={box} style={{ background: "var(--surface, #fff)", borderBottom: "1px solid var(--border, #e4e4e7)", fontFamily: pixSans, ...style }}>
      <div style={{ ...inner, display: "flex", alignItems: "center", gap: 20, height: 60 }}>
        {small ? <IconButton label="Open the menu" tooltip={false} iconPath="M4 7h16M4 12h16M4 17h16" aria-haspopup="dialog" onClick={() => setOpen(true)} style={{ marginLeft: -8, marginRight: -10 }} /> : null}
        <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 8, font: `600 16px/1.3 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{brand}</div>
        <div style={{ flex: 1, minWidth: 0 }}>{small ? null : <nav aria-label={label}>{list(items, current, setCurrent)}</nav>}</div>
        {actions ? <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 8 }}>{actions}</div> : null}
      </div>
      {subItems && subItems.length ? <div style={{ borderTop: "1px solid var(--border, #e4e4e7)" }}><nav aria-label={subLabel} style={{ ...inner, padding: "6px 12px", overflowX: "auto" }}>{list(subItems, activeSubKey, (k, it) => onSubNavigate && onSubNavigate(k, it))}</nav></div> : null}
      {small ? <Drawer open={open} onOpenChange={setOpen} side="left" size="sm" title={brand} label="Menu"><nav aria-label={label}>{list(items, current, setCurrent, true)}</nav></Drawer> : null}
    </header>
  );
}
