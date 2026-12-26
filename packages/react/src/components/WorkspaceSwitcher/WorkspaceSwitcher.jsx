import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Avatar } from "../Avatar/Avatar.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, usePixId, useControllable, refocus } from "../../internal/basics.jsx";

// Literal fallbacks follow the zinc neutral, the default theme.
const C = {
  surface: "var(--surface, #fff)", fg1: "var(--fg1, #18181b)", fg2: "var(--fg2, #52525b)", fg3: "var(--fg3, #6f6f7a)",
  border: "var(--border, #e4e4e7)", hover: "var(--bg-muted, #f4f4f5)", shadow: "var(--shadow-lg, 0 10px 30px rgb(0 0 0 / 0.12))",
};
const CSS = `.pix-ws-trigger:hover{background:var(--bg-muted,#f4f4f5)}.pix-ws-action:hover{background:var(--bg-muted,#f4f4f5)}`;
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

const UpDown = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}><path d="M8 9l4-4 4 4M16 15l-4 4-4-4" /></svg>
);
const Check = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M5 13l4 4L19 7" /></svg>
);
const Plus = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" /></svg>
);

/** The workspace's mark: its logo, or its initials on a square tile. */
function Mark({ ws, size }) {
  return <Avatar src={ws.logo} name={ws.name} initials={ws.initials} square size={size} tone={ws.tone || "solid"} />;
}

/**
 * Switch between the workspaces, teams or organizations a person belongs to. The trigger shows
 * the current one; the menu lists the rest with a check on the current, and optional actions
 * such as creating a workspace. Pass `compact` for a logo-only trigger that fits a NavRail.
 */
export function WorkspaceSwitcher({
  workspaces = [], value, defaultValue, onChange, onCreate, createLabel = "Create workspace", actions = [],
  label = "Workspace", heading = "Workspaces", compact = false, open, defaultOpen = false, onOpenChange,
  align = "start", menuWidth = 280, width, loading = false, disabled = false, style,
}) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-ws-css", CSS); }, []);
  const id = usePixId("pix-ws-");
  const first = workspaces[0];
  const [currentId, setCurrent] = useControllable(value, defaultValue !== undefined ? defaultValue : first && first.id, onChange);
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [active, setActive] = React.useState(0);
  const [pos, setPos] = React.useState(null);
  const host = React.useRef(null), trigger = React.useRef(null), pop = React.useRef(null), list = React.useRef(null);
  const userOpened = React.useRef(false);
  const current = workspaces.find((w) => w.id === currentId) || first;

  const close = (back) => { setOpen(false); if (back) refocus(trigger.current); };
  const pick = (ws) => {
    if (!ws || ws.disabled) return;
    if (ws.id !== currentId) setCurrent(ws.id, ws);
    close(true);
  };

  // The menu sits in the top layer (the popover API) at fixed coordinates taken from the trigger,
  // so a rail or panel with overflow: hidden never clips it.
  const place = () => {
    if (typeof window === "undefined" || !trigger.current) return;
    const r = trigger.current.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight;
    const w = (pop.current && pop.current.offsetWidth) || menuWidth;
    const h = (pop.current && pop.current.offsetHeight) || 0;
    const below = vh - r.bottom - 12;
    // In a rail the trigger is narrow, so the menu opens to its right; otherwise below it.
    const beside = compact;
    const left = beside ? r.right + 8 : align === "end" ? r.right - w : r.left;
    const top = beside ? Math.min(r.top, vh - h - 12) : below >= h || below >= r.top ? r.bottom + 6 : Math.max(12, r.top - h - 6);
    const next = { left: Math.round(Math.max(12, Math.min(left, vw - w - 12))), top: Math.round(Math.max(12, top)) };
    setPos((p) => (p && p.left === next.left && p.top === next.top ? p : next));
  };

  useIsoLayoutEffect(() => {
    if (!isOpen) { setPos(null); return; }
    setActive(Math.max(0, workspaces.findIndex((w) => w.id === currentId)));
    const el = pop.current;
    if (el && typeof el.showPopover === "function") try { if (!el.matches(":popover-open")) el.showPopover(); } catch (e) { /* fixed position still applies */ }
    place();
    requestAnimationFrame(place);
    if (userOpened.current) { userOpened.current = false; refocus(list.current); }
  }, [isOpen]);
  React.useEffect(() => {
    if (!isOpen) return;
    const away = (e) => { if (host.current && !host.current.contains(e.target)) close(false); };
    let frame = 0;
    const follow = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; place(); }); };
    document.addEventListener("pointerdown", away);
    window.addEventListener("scroll", follow, { capture: true, passive: true });
    window.addEventListener("resize", follow, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("scroll", follow, { capture: true });
      window.removeEventListener("resize", follow);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [isOpen]);

  const openMenu = () => { if (disabled || !workspaces.length) return; userOpened.current = true; setOpen(true); };
  const onListKey = (e) => {
    const len = workspaces.length;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % len); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + len) % len); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(len - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(workspaces[active]); }
  };
  const onMenuKey = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); } };
  // Close when focus leaves the menu and the trigger, e.g. by tabbing past the last action.
  const onBlur = (e) => { if (host.current && e.relatedTarget && !host.current.contains(e.relatedTarget)) close(false); };

  if (loading) {
    return compact
      ? <Skeleton variant="block" width={32} height={32} label="Loading workspace" style={style} />
      : <Skeleton variant="block" width={width || 220} height={44} label="Loading workspace" style={{ maxWidth: "100%", ...style }} />;
  }
  if (!current) return null;

  const allActions = [...(onCreate ? [{ id: "__create", label: createLabel, icon: <Plus />, onSelect: onCreate }] : []), ...actions];
  const activeId = isOpen ? `${id}-o${active}` : undefined;

  return (
    <div ref={host} onBlur={onBlur} style={{ position: "relative", display: compact ? "inline-block" : "block", width: compact ? undefined : width, fontFamily: pixSans, ...style }}>
      <button ref={trigger} type="button" className="pix-o-focus pix-ws-trigger" disabled={disabled} onClick={() => (isOpen ? close(true) : openMenu())}
        onKeyDown={(e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openMenu(); } }}
        aria-haspopup="listbox" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-list` : undefined} aria-label={`${label}: ${current.name}`} title={compact ? current.name : undefined}
        style={compact
          ? { display: "inline-grid", placeItems: "center", padding: 2, border: 0, borderRadius: "var(--radius-xl, 8px)", background: "transparent", cursor: disabled ? "not-allowed" : "pointer" }
          : { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "6px 8px", boxSizing: "border-box", border: 0, borderRadius: "var(--radius-xl, 8px)", background: isOpen ? C.hover : "transparent",
              cursor: disabled ? "not-allowed" : "pointer", textAlign: "left", color: C.fg1 }}>
        <Mark ws={current} size={compact ? 32 : 32} />
        {compact ? null : (
          <>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `600 14px/1.3 ${pixSans}`, color: C.fg1 }}>{current.name}</span>
              {current.description ? <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `400 12px/1.35 ${pixSans}`, color: C.fg3 }}>{current.description}</span> : null}
            </span>
            <span style={{ color: C.fg3, display: "inline-flex" }}><UpDown /></span>
          </>
        )}
      </button>

      {isOpen ? (
        <div ref={pop} popover="manual" onKeyDown={onMenuKey} className="pix-o-fade"
          style={{ position: "fixed", inset: "auto", margin: 0, left: pos ? pos.left : -9999, top: pos ? pos.top : -9999, width: menuWidth, maxWidth: "calc(100vw - 24px)", boxSizing: "border-box",
            padding: 4, border: `1px solid ${C.border}`, borderRadius: "var(--radius-xl, 8px)", background: C.surface, color: C.fg1, boxShadow: C.shadow, zIndex: 50, overflow: "visible" }}>
          {heading ? <div id={`${id}-h`} style={{ padding: "8px 10px 4px", font: `600 11px ${pixSans}`, color: C.fg3 }}>{heading}</div> : null}
          <div ref={list} id={`${id}-list`} role="listbox" tabIndex={0} aria-labelledby={heading ? `${id}-h` : undefined} aria-label={heading ? undefined : label}
            aria-activedescendant={activeId} onKeyDown={onListKey} className="pix-o-focus"
            style={{ maxHeight: 320, overflowY: "auto", outline: "none", borderRadius: "var(--radius-md, 4px)" }}>
            {workspaces.map((ws, i) => {
              const on = ws.id === current.id, hot = i === active;
              return (
                <div key={ws.id} id={`${id}-o${i}`} role="option" aria-selected={on} aria-disabled={ws.disabled || undefined}
                  onMouseMove={() => { if (!hot) setActive(i); }} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(ws)}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 8px", borderRadius: "var(--radius-lg, 6px)", cursor: ws.disabled ? "default" : "pointer", opacity: ws.disabled ? 0.55 : 1, background: hot ? C.hover : "transparent" }}>
                  <Mark ws={ws} size={28} />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `${on ? 600 : 500} 13px/1.35 ${pixSans}`, color: C.fg1 }}>{ws.name}</span>
                    {ws.description ? <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `400 12px/1.35 ${pixSans}`, color: C.fg3 }}>{ws.description}</span> : null}
                  </span>
                  {ws.badge != null ? <span style={{ font: `500 11px ${pixSans}`, color: C.fg2, padding: "0 6px", borderRadius: 999, border: `1px solid ${C.border}` }}>{ws.badge}</span> : null}
                  <span style={{ display: "inline-flex", color: C.fg1, visibility: on ? "visible" : "hidden" }}><Check /></span>
                </div>
              );
            })}
          </div>
          {allActions.length ? (
            <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 4, paddingTop: 4 }}>
              {allActions.map((a) => (
                <button key={a.id || a.label} type="button" disabled={a.disabled} className="pix-o-focus pix-ws-action"
                  onClick={() => { close(true); if (a.onSelect) a.onSelect(); }}
                  style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "8px", border: 0, borderRadius: "var(--radius-lg, 6px)", background: "transparent", color: C.fg2,
                    cursor: a.disabled ? "not-allowed" : "pointer", font: `500 13px ${pixSans}`, textAlign: "left" }}>
                  {a.icon ? <span aria-hidden="true" style={{ display: "inline-flex", width: 28, justifyContent: "center" }}>{a.icon}</span> : null}
                  {a.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
