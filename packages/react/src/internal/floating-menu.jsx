// Internal menu shared by components that open one from inside a scrolling area. Not exported from the package index.
// It renders in a portal so a scroll container can't clip it, follows its anchor, and handles the keyboard, submenus and links.
import * as React from "react";
import { createPortal } from "react-dom";
import { pixSans, pixMono, ensureBasicsStyle, ensureStyle, refocus } from "./basics.jsx";

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;
const CSS = `.pix-fm-item:focus,.pix-fm-item[aria-expanded="true"]{background:var(--zinc-100,#f4f4f5);outline:none}.pix-fm-item[data-tone="danger"]:focus{background:var(--red-50,#fef2f2)}
.pix-fm-item:focus-visible{outline:2px solid var(--focus-ring,#047857);outline-offset:-2px}.pix-fm-item[aria-checked="true"]{box-shadow:inset 0 0 0 1px var(--border-field,#8b8b95)}
@media (hover:none){.pix-fm-item{min-height:40px}}`;
const EXTERNAL = "M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h4";
const isRow = (it) => it && !it.separator && !it.heading;

const Glyph = ({ d, size = 15, muted }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
    style={{ flexShrink: 0, color: muted ? "var(--fg-muted, #8b8b95)" : undefined }}><path d={d} /></svg>
);

function Panel({ id, items, label, row, width, anchor, side, align, arg, initialFocus = true, onClose, onBack }) {
  const panel = React.useRef(null);
  const [sub, setSub] = React.useState(null); // { index, focus }
  const rowsRef = React.useRef([]);
  const wait = React.useRef(0);
  React.useEffect(() => () => clearTimeout(wait.current), []);

  // Below the anchor (above when there is no room), or beside it for a submenu (under it when neither side has room).
  const place = React.useCallback(() => {
    const p = panel.current, a = anchor && anchor.getBoundingClientRect();
    if (!p || !a) return;
    const w = p.offsetWidth, hgt = p.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    let left, top;
    if (side) {
      const fitsRight = a.right + 4 + w <= vw - 8, fitsLeft = a.left - 4 - w >= 8;
      left = fitsRight ? a.right + 4 : fitsLeft ? a.left - 4 - w : a.left + 16;
      top = fitsRight || fitsLeft ? a.top - 5 : a.bottom + 2;
    } else {
      left = align === "start" ? a.left : a.right - w;
      top = a.bottom + 6 + hgt <= vh - 8 || a.top - 6 - hgt < 8 ? a.bottom + 6 : a.top - 6 - hgt;
    }
    p.style.left = Math.max(8, Math.min(left, vw - w - 8)) + "px";
    p.style.top = Math.max(8, Math.min(top, vh - hgt - 8)) + "px";
  }, [anchor, side, align]);

  const rows = () => rowsRef.current.filter((el) => el && el.getAttribute("aria-disabled") !== "true");
  useIsoLayoutEffect(() => { place(); }, [place, items]);
  React.useEffect(() => { if (initialFocus) refocus(rows()[0]); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    const follow = (e) => {
      if (e.type === "scroll" && panel.current && panel.current.contains(e.target)) return;
      const a = anchor.getBoundingClientRect();
      if (!side && (a.bottom < 0 || a.top > window.innerHeight)) onClose(false);
      else place();
    };
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, true);
    return () => { window.removeEventListener("resize", follow); window.removeEventListener("scroll", follow, true); };
  }, [anchor, place, side, onClose]);

  const run = (it) => { if (it.disabled) return; onClose(true); if (it.onSelect) it.onSelect(arg); };
  const onKey = (e) => {
    e.stopPropagation();
    const list = rows(), i = list.indexOf(document.activeElement);
    const next = row ? "ArrowRight" : "ArrowDown", prev = row ? "ArrowLeft" : "ArrowUp";
    const index = Number(document.activeElement && document.activeElement.getAttribute("data-index"));
    const it = items[index];
    if (e.key === "Escape") { e.preventDefault(); if (onBack) onBack(); else onClose(true); }
    else if (e.key === "Tab") { e.preventDefault(); onClose(true); }
    else if (e.key === next) { e.preventDefault(); refocus(list[(i + 1) % list.length]); }
    else if (e.key === prev) { e.preventDefault(); refocus(list[(i - 1 + list.length) % list.length]); }
    else if (e.key === "Home") { e.preventDefault(); refocus(list[0]); }
    else if (e.key === "End") { e.preventDefault(); refocus(list[list.length - 1]); }
    else if (e.key === "ArrowRight" && it && it.items) { e.preventDefault(); setSub({ index, focus: true }); }
    else if (e.key === "ArrowLeft" && onBack) { e.preventDefault(); onBack(); }
    else if ((e.key === "Enter" || e.key === " ") && it) {
      if (it.href && !it.disabled) { if (e.key === " ") { e.preventDefault(); document.activeElement.click(); } return; }
      e.preventDefault();
      if (it.items) setSub({ index, focus: true }); else run(it);
    } else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !row) {
      const from = [...list.slice(i + 1), ...list.slice(0, i + 1)];
      refocus(from.find((el) => el.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase())));
    }
  };

  const hasIcons = items.some((it) => it.iconPath);
  const subItem = sub && items[sub.index];
  return (
    <React.Fragment>
      {createPortal(
        <div ref={panel} role="menu" aria-label={label} aria-orientation={row ? "horizontal" : undefined} data-pix-menu={id} onKeyDown={onKey} className="pix-o-fade"
          style={{ position: "fixed", left: 0, top: 0, zIndex: 1100, display: row ? "flex" : "block", flexWrap: "wrap", gap: 2, minWidth: row ? undefined : width, maxWidth: "calc(100vw - 16px)", maxHeight: "calc(100vh - 16px)", overflowY: "auto",
            boxSizing: "border-box", padding: 4, border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-lg, 6px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)",
            boxShadow: "var(--shadow-lg, 0 10px 30px rgb(0 0 0 / 0.12))", fontFamily: pixSans, textAlign: "left" }}>
          {items.map((it, i) => {
            if (it.separator) return <div key={"s" + i} role="separator" style={{ height: 1, margin: "4px 0", background: "var(--border, #e4e4e7)" }} />;
            if (it.heading) return <div key={"h" + i} role="presentation" style={{ padding: "6px 8px 4px", font: `600 11px ${pixSans}`, color: "var(--fg3, #6f6f7a)" }}>{it.heading}</div>;
            const Tag = it.href && !it.disabled ? "a" : "div";
            const danger = it.tone === "danger";
            const common = {
              ref: (el) => { rowsRef.current[i] = el; }, tabIndex: -1, "data-index": i, "data-tone": it.tone, "aria-disabled": it.disabled || undefined, className: "pix-fm-item",
              onPointerMove: (e) => {
                if (e.pointerType === "touch" || it.disabled) return;
                if (document.activeElement !== e.currentTarget && !(sub && sub.index === i)) refocus(e.currentTarget);
                clearTimeout(wait.current);
                if (sub ? sub.index !== i : it.items) wait.current = setTimeout(() => setSub(it.items ? { index: i, focus: false } : null), 120);
              },
            };
            if (row) return (
              <div key={it.label} {...common} role="menuitemcheckbox" aria-checked={!!it.checked} aria-label={it.label} title={it.label} onClick={() => run(it)}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 34, minHeight: 34, borderRadius: "var(--radius-md, 4px)", font: `400 18px/1 ${pixSans}`, cursor: "pointer" }}>{it.glyph}</div>
            );
            return (
              <Tag key={(it.label || "") + i} {...common} role="menuitem" {...(Tag === "a" ? { href: it.href, target: "_blank", rel: "noopener noreferrer" } : null)}
                aria-haspopup={it.items ? "menu" : undefined} aria-expanded={it.items ? !!(sub && sub.index === i) : undefined}
                onClick={() => (it.items ? !it.disabled && setSub({ index: i, focus: true }) : run(it))}
                style={{ display: "flex", alignItems: "center", gap: 8, boxSizing: "border-box", padding: "7px 8px", borderRadius: "var(--radius-md, 4px)", font: `500 13px/1.35 ${pixSans}`, textDecoration: "none",
                  color: danger ? "var(--red-700, #b91c1c)" : "var(--fg1, #18181b)", opacity: it.disabled ? 0.45 : 1, cursor: it.disabled ? "not-allowed" : "pointer" }}>
                {it.iconPath ? <Glyph d={it.iconPath} /> : hasIcons ? <span aria-hidden="true" style={{ width: 15, flexShrink: 0 }} /> : null}
                <span style={{ flex: 1, minWidth: 0 }}>{it.label}</span>
                {it.shortcut && !it.items ? <span style={{ font: `500 11px ${pixMono}`, color: "var(--fg3, #6f6f7a)" }}>{it.shortcut}</span> : null}
                {it.items ? <Glyph d="M9 5l7 7-7 7" size={13} muted /> : Tag === "a" ? <Glyph d={EXTERNAL} size={13} muted /> : null}
              </Tag>
            );
          })}
        </div>, document.body)}
      {subItem && subItem.items && rowsRef.current[sub.index] && (
        <Panel key={sub.index + (sub.focus ? "f" : "")} id={id} items={subItem.items} label={subItem.label} width={width} anchor={rowsRef.current[sub.index]} side arg={arg} initialFocus={sub.focus}
          onClose={onClose} onBack={() => { const el = rowsRef.current[sub.index]; setSub(null); refocus(el); }} />
      )}
    </React.Fragment>
  );
}

/**
 * A menu anchored to `anchor` (an element). `items` take `label`, `iconPath`, `shortcut`, `onSelect`, `href`, `disabled`, `tone`, `items`, `separator` and `heading`.
 * With `row`, items are glyph buttons side by side (`glyph`, `label`, `checked`). `onClose(restoreFocus)` runs on Escape, Tab, a choice, or a press outside.
 */
export function FloatingMenu({ anchor, items = [], label, width = 200, align = "end", row = false, arg, onClose }) {
  const id = React.useId();
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-fm-css", CSS); }, []);
  const done = React.useRef(onClose);
  done.current = onClose;
  const close = React.useCallback((restore) => { if (restore) refocus(anchor); done.current(); }, [anchor]);
  React.useEffect(() => {
    const away = (e) => {
      const inside = e.target.closest && e.target.closest("[data-pix-menu]");
      if ((inside && inside.getAttribute("data-pix-menu") === id) || (anchor && anchor.contains(e.target))) return;
      close(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [anchor, id, close]);
  if (typeof document === "undefined" || !anchor || !items.some(isRow)) return null;
  return <Panel id={id} items={items} label={label} row={row} width={width} anchor={anchor} align={align} arg={arg} onClose={close} />;
}
