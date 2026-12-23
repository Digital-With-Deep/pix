import * as React from "react";
import { createPortal } from "react-dom";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { CloseButton } from "../IconButton/IconButton.jsx";
import { pixSans, ensureBasicsStyle, ensureStyle, usePixId, useIsClient, useControllable, focusables, refocus, chain } from "../../internal/basics.jsx";

const CSS = `@keyframes pix-dw-right{from{transform:translateX(100%)}to{transform:none}}@keyframes pix-dw-left{from{transform:translateX(-100%)}to{transform:none}}@keyframes pix-dw-bottom{from{transform:translateY(100%)}to{transform:none}}
.pix-dw-right{animation:pix-dw-right 220ms var(--ease,cubic-bezier(.4,0,.2,1))}.pix-dw-left{animation:pix-dw-left 220ms var(--ease,cubic-bezier(.4,0,.2,1))}.pix-dw-bottom{animation:pix-dw-bottom 220ms var(--ease,cubic-bezier(.4,0,.2,1))}
@media (prefers-reduced-motion:reduce){.pix-dw-right,.pix-dw-left,.pix-dw-bottom{animation:none}}`;
const WIDTH = { sm: 340, md: 460, lg: 680 };

/** A panel that slides in from an edge, for looking into one item without leaving the list. Modal: it traps focus, closes on Escape and gives focus back. */
export function Drawer({ open: openProp, defaultOpen = false, onOpenChange, trigger, title, description, label, header, children, footer, side = "right", size = "md", closeOnOverlayClick = true, closeLabel = "Close", loading = false, style }) {
  const client = useIsClient();
  const id = usePixId("pix-dw-");
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const panel = React.useRef(null), anchor = React.useRef(null);
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  React.useEffect(() => {
    if (!open || !client) return;
    ensureBasicsStyle(); ensureStyle("pix-dw-css", CSS);
    const active = document.activeElement, opener = active && active !== document.body ? active : anchor.current ? focusables(anchor.current)[0] : null;
    const body = document.body, was = body.style.overflow;
    body.style.overflow = "hidden";
    refocus(panel.current);
    const guard = (e) => {
      const p = panel.current;
      if (!p || p.contains(e.target)) return;
      // Leave a dialog or menu opened from the drawer alone.
      const other = e.target && e.target.closest && e.target.closest("[data-pix-dialog],[role=menu],[role=listbox]");
      if (other && other !== p) return;
      refocus(focusables(p)[0] || p);
    };
    document.addEventListener("focusin", guard);
    return () => { document.removeEventListener("focusin", guard); body.style.overflow = was; refocus(opener); };
  }, [open, client]);
  const onKeyDown = (e) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (e.key !== "Tab" || !panel.current.contains(document.activeElement)) return;
    const list = focusables(panel.current), at = document.activeElement;
    if (!list.length) { e.preventDefault(); return; }
    if (e.shiftKey && (at === list[0] || at === panel.current)) { e.preventDefault(); refocus(list[list.length - 1]); }
    else if (!e.shiftKey && at === list[list.length - 1]) { e.preventDefault(); refocus(list[0]); }
  };
  const bottom = side === "bottom", w = typeof size === "number" ? size : WIDTH[size] || WIDTH.md;
  const edge = "1px solid var(--border, #e4e4e7)";
  const trig = React.isValidElement(trigger)
    ? <span ref={anchor} style={{ display: "inline-flex" }}>{React.cloneElement(trigger, { "aria-haspopup": "dialog", onClick: chain(trigger.props.onClick, () => setOpen(true)) })}</span> : trigger || null;
  const node = (
    <div className="pix-o-fade" onMouseDown={(e) => { if (closeOnOverlayClick && e.target === e.currentTarget) close(); }} style={{ position: "fixed", inset: 0, zIndex: 1000, overflow: "hidden", background: "var(--pix-overlay, rgba(12, 10, 9, 0.45))" }}>
      <div ref={panel} data-pix-dialog="" role="dialog" aria-modal="true" tabIndex={-1} onKeyDown={onKeyDown} aria-labelledby={title ? id + "-t" : undefined} aria-label={title ? undefined : label} aria-describedby={description ? id + "-d" : undefined} className={`pix-dw-${bottom ? "bottom" : side === "left" ? "left" : "right"}`}
        style={{ position: "absolute", display: "flex", flexDirection: "column", boxSizing: "border-box", outline: "none", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", fontFamily: pixSans, boxShadow: "var(--shadow-xl, 0 20px 25px -5px rgb(0 0 0 / 0.1))",
          ...(bottom ? { left: 0, right: 0, bottom: 0, maxHeight: "85vh", borderTop: edge, borderRadius: "12px 12px 0 0" } : { top: 0, bottom: 0, [side === "left" ? "left" : "right"]: 0, width: `min(${w}px, 100vw)`, [side === "left" ? "borderRight" : "borderLeft"]: edge }), ...style }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "16px 20px", borderBottom: edge }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {title ? <h2 id={id + "-t"} style={{ margin: 0, font: `600 17px/1.35 ${pixSans}` }}>{title}</h2> : null}
            {description ? <p id={id + "-d"} style={{ margin: "3px 0 0", font: `400 13px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{description}</p> : null}
            {header}
          </div>
          <CloseButton label={closeLabel} onClick={close} style={{ margin: "-3px -6px 0 0" }} />
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: 20, font: `400 14px/1.55 ${pixSans}` }}>{loading ? <Skeleton variant="text" lines={5} gap={14} label="Loading content" /> : children}</div>
        {footer ? <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: 8, padding: "12px 20px", borderTop: edge, background: "var(--bg-subtle, #fafafa)" }}>{footer}</div> : null}
      </div>
    </div>
  );
  return <>{trig}{client && open ? createPortal(node, document.body) : null}</>;
}
