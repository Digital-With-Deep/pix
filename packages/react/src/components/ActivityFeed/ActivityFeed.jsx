import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Avatar } from "../Avatar/Avatar.jsx";
import { ensureBasicsStyle, pixSans, pixMono } from "../../internal/basics.jsx";
import { safeHref } from "../Markdown/safeHref.js";

const BOT = "M12 3v3M7 6h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V9a3 3 0 013-3zM9 12v1M15 12v1";
const TONES = { neutral: "var(--zinc-400, #9f9fa9)", truth: "var(--truth, #047857)", claim: "var(--claim, #b91c1c)", fault: "var(--fault, #b45309)", info: "var(--info, #3b82f6)" };

function Item({ item, last, line, onSelect }) {
  const href = item.href ? safeHref(item.href) : null;
  const target = item.target != null ? (href || onSelect
    ? React.createElement(href ? "a" : "button", { href: href || undefined, type: href ? undefined : "button", onClick: onSelect ? () => onSelect(item) : undefined, className: "pix-o-focus", style: { padding: 0, border: 0, background: "none", font: "inherit", fontWeight: 600, color: "var(--fg1, #18181b)", textDecoration: "underline", textDecorationColor: "var(--border-field, #8b8b95)", textUnderlineOffset: 3, cursor: "pointer" } }, item.target)
    : <b style={{ fontWeight: 600, color: "var(--fg1, #18181b)" }}>{item.target}</b>) : null;
  return (
    <li style={{ position: "relative", display: "flex", gap: 12, paddingBottom: last ? 0 : 20 }}>
      {line && !last ? <span aria-hidden="true" style={{ position: "absolute", left: 15.5, top: 36, bottom: 4, width: 1, background: "var(--border-strong, #d4d4d8)" }} /> : null}
      <span aria-hidden="true" style={{ position: "relative", flexShrink: 0, width: 32, height: 32 }}>
        {item.icon ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, boxSizing: "border-box", borderRadius: 999, border: "1px solid var(--border-strong, #d4d4d8)", background: "var(--surface, #fff)", color: "var(--fg2, #52525b)" }}>{item.icon}</span>
          : <Avatar size={32} src={item.avatar} initials={item.initials} name={item.actor} square={item.agent} tone={item.agent ? "solid" : "neutral"} iconPath={item.agent && !item.avatar ? BOT : undefined} />}
        {item.tone ? <span style={{ position: "absolute", right: -2, bottom: -2, width: 10, height: 10, borderRadius: 999, background: TONES[item.tone] || TONES.neutral, boxShadow: "0 0 0 2px var(--surface, #fff)" }} /> : null}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "0 8px" }}>
          <span style={{ minWidth: 0, font: `400 14px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}><b style={{ fontWeight: 600, color: "var(--fg1, #18181b)" }}>{item.actor}</b>{item.agent ? <span style={{ marginLeft: 6, padding: "1px 5px", borderRadius: "var(--radius-md, 4px)", background: "var(--bg-muted, #f4f4f5)", font: `500 11px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>Agent</span> : null} {item.action}{target ? <> {target}</> : null}</span>
          {item.time ? <time dateTime={item.dateTime} style={{ font: `400 12px/1.5 ${pixSans}`, color: "var(--fg3, #6f6f7a)", whiteSpace: "nowrap" }}>{item.time}</time> : null}
        </div>
        {item.children ? <div style={{ marginTop: 8 }}>{item.children}</div> : null}
        {item.quote ? <div style={{ marginTop: 8, padding: "9px 12px", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-lg, 6px)", background: "var(--bg-subtle, #fafafa)", font: `400 13px/1.55 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{item.quote}</div> : null}
        {item.file ? <div style={{ display: "inline-flex", alignItems: "center", gap: 8, maxWidth: "100%", marginTop: 8, padding: "7px 11px", boxSizing: "border-box", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-lg, 6px)" }}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0, color: "var(--fg2, #52525b)" }}><path d="M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V7zM14 3v4h4" /></svg>
          <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{item.file.name}</span>{item.file.size ? <span style={{ flexShrink: 0, font: `400 12px/1.4 ${pixMono}`, color: "var(--fg3, #6f6f7a)" }}>{item.file.size}</span> : null}</div> : null}
        {item.actions ? <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>{item.actions}</div> : null}
      </div>
    </li>
  );
}

/** What people and agents did, newest first, with files, quotes and replies in place. Agents get a square mark and the word Agent, so nobody mistakes one for a person. */
export function ActivityFeed({ items = [], label = "Activity", connected = true, emptyMessage = "Nothing has happened yet.", onSelect, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  if (loading) return <Skeleton.List rows={items.length || 4} style={{ border: 0, background: "transparent", ...style }} />;
  // Day headings go in front of the first item of each `group`.
  const groups = [];
  items.forEach((it) => { const g = groups[groups.length - 1]; if (g && g.name === it.group) g.items.push(it); else groups.push({ name: it.group, items: [it] }); });
  if (!items.length) return <p style={{ margin: 0, font: `400 14px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)", ...style }}>{emptyMessage}</p>;
  return (
    <div style={{ fontFamily: pixSans, ...style }}>
      {groups.map((g, i) => (
        <div key={i} style={{ marginTop: i ? 20 : 0 }}>
          {g.name ? <div style={{ marginBottom: 12, font: `600 12px/1.4 ${pixSans}`, color: "var(--fg3, #6f6f7a)" }}>{g.name}</div> : null}
          <ul aria-label={g.name ? `${label}, ${g.name}` : label} style={{ listStyle: "none", margin: 0, padding: 0 }}>{g.items.map((it, j) => <Item key={it.id || j} item={it} last={j === g.items.length - 1} line={connected} onSelect={onSelect} />)}</ul>
        </div>
      ))}
    </div>
  );
}
