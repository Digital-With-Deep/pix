import * as React from "react";
import { createPortal } from "react-dom";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, pixMono, refocus, chain } from "../../internal/basics.jsx";

const CSS = `.pix-cm-item:focus,.pix-cm-item:hover:not([aria-disabled="true"]){background:var(--zinc-100,#f4f4f5);outline:none}.pix-cm-item[data-tone="danger"]:focus,.pix-cm-item[data-tone="danger"]:hover:not([aria-disabled="true"]){background:var(--red-50,#fef2f2)}`;
const isItem = (it) => it && !it.separator && !it.heading;

/** Actions on right-click, on a long press on touch, and on the Menu key or Shift+F10, for the area it wraps. */
export function ContextMenu({ items = [], children, label = "Actions", width = 220, disabled = false, onOpenChange, loading = false, style }) {
  const [at, setAt] = React.useState(null);
  const area = React.useRef(null), panel = React.useRef(null), opener = React.useRef(null), press = React.useRef(0);
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-cm-css", CSS); }, []);
  React.useEffect(() => () => clearTimeout(press.current), []);

  const open = (x, y) => {
    if (disabled || !items.some(isItem)) return;
    opener.current = document.activeElement;
    setAt({ x, y });
    if (onOpenChange) onOpenChange(true);
  };
  const close = React.useCallback((back) => {
    setAt((was) => { if (was && onOpenChange) onOpenChange(false); return null; });
    if (back) refocus(opener.current);
  }, [onOpenChange]);

  const rows = () => (panel.current ? Array.from(panel.current.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])')) : []);
  const openNow = at != null;
  React.useEffect(() => {
    if (!openNow) return;
    // Keep the whole menu on screen, then move focus into it.
    const p = panel.current;
    if (p) {
      const r = p.getBoundingClientRect();
      p.style.left = Math.max(8, Math.min(at.x, window.innerWidth - r.width - 8)) + "px";
      p.style.top = Math.max(8, Math.min(at.y, window.innerHeight - r.height - 8)) + "px";
    }
    refocus(rows()[0]);
    const away = (e) => { if (panel.current && !panel.current.contains(e.target)) close(false); };
    const gone = () => close(false);
    document.addEventListener("pointerdown", away);
    window.addEventListener("resize", gone);
    window.addEventListener("scroll", gone, true);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("resize", gone);
      window.removeEventListener("scroll", gone, true);
    };
  }, [openNow, at, close]);

  const onKey = (e) => {
    const list = rows(), i = list.indexOf(document.activeElement);
    if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === "ArrowDown") { e.preventDefault(); refocus(list[(i + 1) % list.length]); }
    else if (e.key === "ArrowUp") { e.preventDefault(); refocus(list[(i - 1 + list.length) % list.length]); }
    else if (e.key === "Home") { e.preventDefault(); refocus(list[0]); }
    else if (e.key === "End") { e.preventDefault(); refocus(list[list.length - 1]); }
    else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey) {
      const from = [...list.slice(i + 1), ...list.slice(0, i + 1)];
      refocus(from.find((el) => el.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase())));
    }
  };
  const onContext = (e) => {
    if (disabled) return;
    e.preventDefault();
    // The Menu key reports no pointer position, so anchor to the focused element.
    if (!e.clientX && !e.clientY) {
      const r = (e.target.getBoundingClientRect ? e.target : area.current).getBoundingClientRect();
      open(r.left + 12, r.top + Math.min(r.height, 32));
    } else open(e.clientX, e.clientY);
  };

  if (loading) return <Skeleton height={120} label="Loading" style={style} />;
  return (
    <>
      <div ref={area} onContextMenu={onContext}
        onTouchStart={(e) => { const t = e.touches[0]; clearTimeout(press.current); press.current = setTimeout(() => open(t.clientX, t.clientY), 500); }}
        onTouchMove={() => clearTimeout(press.current)} onTouchEnd={() => clearTimeout(press.current)} style={style}>
        {children}
      </div>
      {at && typeof document !== "undefined" ? createPortal(
        <div ref={panel} role="menu" aria-label={label} onKeyDown={onKey} onContextMenu={(e) => e.preventDefault()} className="pix-o-fade"
          style={{ position: "fixed", left: at.x, top: at.y, zIndex: 1100, minWidth: width, maxWidth: "calc(100vw - 16px)", maxHeight: "calc(100vh - 16px)", overflowY: "auto", boxSizing: "border-box", padding: 4,
            border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-lg, 6px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", boxShadow: "var(--shadow-lg, 0 10px 30px rgb(0 0 0 / 0.12))", fontFamily: pixSans }}>
          {items.map((it, i) => {
            if (it.separator) return <div key={"s" + i} role="separator" style={{ height: 1, margin: "4px 0", background: "var(--border, #e4e4e7)" }} />;
            if (it.heading) return <div key={"h" + i} style={{ padding: "6px 8px 4px", font: `600 11px ${pixSans}`, color: "var(--fg3, #6f6f7a)" }}>{it.heading}</div>;
            const danger = it.tone === "danger";
            const run = () => { if (it.disabled) return; close(true); if (it.onSelect) it.onSelect(); };
            return (
              <div key={(it.label || "") + i} role="menuitem" tabIndex={-1} aria-disabled={it.disabled || undefined} data-tone={it.tone} className="pix-cm-item" onClick={run}
                onKeyDown={chain(null, (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } })} onMouseMove={(e) => { if (!it.disabled && document.activeElement !== e.currentTarget) refocus(e.currentTarget); }}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 8px", borderRadius: "var(--radius-md, 4px)", font: `500 13px/1.35 ${pixSans}`, color: danger ? "var(--red-700, #b91c1c)" : "var(--fg1, #18181b)",
                  opacity: it.disabled ? 0.45 : 1, cursor: it.disabled ? "not-allowed" : "pointer" }}>
                {it.icon ? <span aria-hidden="true" style={{ display: "inline-flex" }}>{it.icon}</span>
                  : it.iconPath ? <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0, opacity: 0.75 }}><path d={it.iconPath} /></svg> : null}
                <span style={{ flex: 1, minWidth: 0 }}>{it.label}</span>
                {it.shortcut ? <span style={{ font: `500 11px ${pixMono}`, color: "var(--fg3, #6f6f7a)" }}>{it.shortcut}</span> : null}
              </div>
            );
          })}
        </div>, document.body) : null}
    </>
  );
}
