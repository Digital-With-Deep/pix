import * as React from "react";
import { createPortal } from "react-dom";
import { Button } from "../Button/Button.jsx";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, ensureBasicsStyle, ensureStyle, usePixId, useIsClient, useControllable, focusables, refocus } from "../../internal/basics.jsx";
import { RING, findTarget, bringIntoView, placeCard } from "../../internal/walkthrough.js";

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;
const Z = 1050; // above Dialog and Drawer, below menus
const CSS = `@media (prefers-reduced-motion:no-preference){.pix-wt-move>*{transition:left 240ms var(--ease,cubic-bezier(.4,0,.2,1)),top 240ms var(--ease,cubic-bezier(.4,0,.2,1)),width 240ms var(--ease,cubic-bezier(.4,0,.2,1)),height 240ms var(--ease,cubic-bezier(.4,0,.2,1))}}
@media (hover:none){.pix-wt-btn{min-height:40px}}`;
// The arrow is a turned square; these are the two borders on its outer corner, and where it sits.
const CARET = {
  bottom: { edge: { top: -6 }, along: "left", borders: ["Top", "Left"] },
  top: { edge: { bottom: -6 }, along: "left", borders: ["Bottom", "Right"] },
  right: { edge: { left: -6 }, along: "top", borders: ["Bottom", "Left"] },
  left: { edge: { right: -6 }, along: "top", borders: ["Top", "Right"] },
};
const reducedMotion = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const count = (n, total) => `${n} of ${total}`;

/**
 * A floating card that points at one part of the screen at a time, with Next, Back and Skip.
 * Renders into `document.body` after mount (nothing on the server). It scrolls each target into view, follows it when the page moves,
 * and takes focus while `spotlight` is on. Escape skips. Focus goes back to whatever opened it.
 */
export function Walkthrough({ steps = [], open: openProp, defaultOpen = false, onOpenChange, step: stepProp, defaultStep = 0, onStepChange, onFinish, onSkip,
  spotlight = true, width = 320, nextLabel = "Next", backLabel = "Back", skipLabel = "Skip", doneLabel = "Done", formatProgress = count, loading = false, style }) {
  const client = useIsClient();
  const id = usePixId("pix-wt-");
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const [innerStep, setInnerStep] = React.useState(defaultStep);
  const [hidden, setHidden] = React.useState(""); // indexes of optional steps whose target is not on screen, joined
  const [side, setSide] = React.useState(null);
  const root = React.useRef(null), hole = React.useRef(null), card = React.useRef(null), caret = React.useRef(null);
  const live = open && client && (loading || steps.length > 0);

  const gone = hidden ? hidden.split(",").map(Number) : [];
  const shown = steps.map((_, i) => i).filter((i) => !gone.includes(i));
  const asked = Math.max(0, Math.min(stepProp !== undefined ? stepProp : innerStep, steps.length - 1));
  // A step that was left out hands over to the next one, or to the last one there is.
  const at = shown.includes(asked) ? asked : shown.find((i) => i > asked) ?? shown[shown.length - 1] ?? -1;
  const nth = shown.indexOf(at), first = nth <= 0, last = nth === shown.length - 1;
  const current = loading ? {} : steps[at] || {};
  const active = live && (loading || at >= 0);

  const latest = React.useRef(null);
  latest.current = { steps, current };

  // Put the ring around the target and the card beside it. Writes styles directly, so following a scroll does not re-render.
  const place = React.useCallback(() => {
    const c = card.current, h = hole.current;
    if (!c || !h) return;
    const { steps: all, current: now } = latest.current;
    setHidden(all.map((s, i) => (s.optional && !findTarget(s.target) ? i : -1)).filter((i) => i >= 0).join(","));
    const el = findTarget(now.target), r = el && el.getBoundingClientRect();
    const view = { width: document.documentElement.clientWidth, height: window.innerHeight };
    const spot = placeCard({ target: r, card: { width: c.offsetWidth, height: c.offsetHeight }, view, placement: now.placement });
    c.style.left = Math.round(spot.left) + "px";
    c.style.top = Math.round(spot.top) + "px";
    h.style.left = (r ? r.left - RING : view.width / 2) + "px";
    h.style.top = (r ? r.top - RING : view.height / 2) + "px";
    h.style.width = (r ? r.width + 2 * RING : 0) + "px";
    h.style.height = (r ? r.height + 2 * RING : 0) + "px";
    h.style.borderWidth = r ? "2px" : "0px";
    if (caret.current && spot.side) caret.current.style[CARET[spot.side].along] = Math.round(spot.caret) - 6 + "px";
    setSide(spot.side);
  }, []);
  useIsoLayoutEffect(() => { if (active) place(); });

  // Bring each step's target into view. When nothing has to scroll, the ring and the card glide there instead.
  const before = React.useRef(-1), sought = React.useRef(null);
  useIsoLayoutEffect(() => {
    if (!active) { before.current = -1; return; }
    const from = before.current, el = findTarget(current.target);
    before.current = at;
    sought.current = el;
    const scrolled = !!el && bringIntoView(el, !reducedMotion());
    if (from < 0 || from === at || scrolled || !root.current) return;
    const r = root.current;
    r.classList.add("pix-wt-move");
    const t = setTimeout(() => r.classList.remove("pix-wt-move"), 280);
    return () => { clearTimeout(t); r.classList.remove("pix-wt-move"); };
  }, [active, at]);

  // Follow the target while the page scrolls, resizes, loads or moves, and wait for one that is not there yet.
  React.useEffect(() => {
    if (!active) return;
    ensureBasicsStyle();
    ensureStyle("pix-wt-css", CSS);
    let frame = 0;
    const follow = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const el = findTarget(latest.current.current.target);
        if (el && el !== sought.current) { sought.current = el; bringIntoView(el, !reducedMotion()); if (sizes) sizes.observe(el); }
        place();
      });
    };
    const outside = (list) => { if (list.some((m) => !(root.current && root.current.contains(m.target)))) follow(); };
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(follow);
    const changes = typeof MutationObserver === "undefined" ? null : new MutationObserver(outside);
    if (sizes) [card.current, document.body, sought.current].forEach((el) => el && sizes.observe(el));
    if (changes) changes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden", "open", "aria-expanded"] });
    window.addEventListener("resize", follow);
    window.addEventListener("scroll", follow, true);
    document.addEventListener("transitionend", follow, true);
    document.addEventListener("animationend", follow, true);
    return () => {
      cancelAnimationFrame(frame);
      if (sizes) sizes.disconnect();
      if (changes) changes.disconnect();
      window.removeEventListener("resize", follow);
      window.removeEventListener("scroll", follow, true);
      document.removeEventListener("transitionend", follow, true);
      document.removeEventListener("animationend", follow, true);
    };
  }, [active, at, place]);

  // Focus the main button on open, so Enter walks through; give focus back at the end.
  const main = () => card.current && (card.current.querySelector("[data-pix-wt-next]") || card.current);
  React.useEffect(() => {
    if (!active) return;
    const opener = document.activeElement;
    refocus(main());
    return () => {
      const at = document.activeElement;
      if (!at || at === document.body || !document.contains(at)) refocus(opener);
    };
  }, [active]);
  // When the focused button goes away, like Back on the first step, the main button takes over.
  const held = React.useRef(null);
  useIsoLayoutEffect(() => {
    if (!active || !held.current || held.current.isConnected) return;
    held.current = null;
    if (!document.activeElement || document.activeElement === document.body) refocus(main());
  });
  React.useEffect(() => { if (active && !loading && document.activeElement === card.current) refocus(main()); }, [active, loading]);
  React.useEffect(() => {
    if (!active || !spotlight) return;
    const guard = (e) => {
      if (!card.current || card.current.contains(e.target)) return;
      const other = e.target && e.target.closest && e.target.closest("[data-pix-dialog]");
      if (!other) refocus(main());
    };
    document.addEventListener("focusin", guard);
    return () => document.removeEventListener("focusin", guard);
  }, [active, spotlight]);
  React.useEffect(() => { if (!open) setInnerStep(defaultStep); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!active || typeof document === "undefined") return null;

  const go = (i) => {
    if (i === undefined) return;
    if (stepProp === undefined) setInnerStep(i);
    if (onStepChange) onStepChange(i);
  };
  const skip = () => { setOpen(false); if (onSkip) onSkip(Math.max(at, 0)); };
  const next = () => { if (!last) go(shown[nth + 1]); else { setOpen(false); if (onFinish) onFinish(); } };
  const onKeyDown = (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); skip(); return; }
    if (e.key !== "Tab" || !spotlight) return;
    const list = focusables(card.current);
    if (!list.length) { e.preventDefault(); return; }
    const from = document.activeElement, end = e.shiftKey ? list[0] : list[list.length - 1];
    if (from === end || from === card.current) { e.preventDefault(); refocus(e.shiftKey ? list[list.length - 1] : list[0]); }
  };

  const titleId = id + "-title", bodyId = id + "-body";
  const arrow = side && CARET[side];
  const line = "1px solid var(--border, #e7e5e4)";
  return createPortal(
    <div ref={root} data-pix-walkthrough="" style={{ display: "contents" }}>
      {spotlight && <div aria-hidden="true" onMouseDown={(e) => e.preventDefault()} style={{ position: "fixed", inset: 0, zIndex: Z }} />}
      <div ref={hole} aria-hidden="true" className="pix-o-fade"
        style={{ position: "fixed", zIndex: Z, boxSizing: "border-box", pointerEvents: "none", border: "2px solid var(--focus-ring, #047857)", borderRadius: "var(--radius-lg, 6px)",
          boxShadow: spotlight ? "0 0 0 200vmax var(--pix-overlay, rgba(12, 10, 9, 0.55))" : undefined }} />
      <div ref={card} role="dialog" data-pix-dialog="" aria-modal={spotlight || undefined} tabIndex={-1} onKeyDown={onKeyDown} className="pix-o-fade"
        onFocus={(e) => { held.current = e.target; }} onBlur={() => { held.current = null; }}
        aria-labelledby={loading ? undefined : titleId} aria-label={loading ? "Loading walkthrough" : undefined} aria-describedby={current.body ? bodyId : undefined}
        style={{ position: "fixed", left: 0, top: 0, zIndex: Z, width, maxWidth: "calc(100vw - 24px)", maxHeight: "calc(100vh - 24px)", boxSizing: "border-box", display: "flex", flexDirection: "column", outline: "none",
          background: "var(--surface, #fff)", border: line, borderRadius: "var(--radius-lg, 6px)", boxShadow: "var(--shadow-xl, 0 20px 25px -5px rgba(0,0,0,.10))", fontFamily: pixSans, color: "var(--fg1, #1c1917)", textAlign: "left", ...style }}>
        {arrow && (
          <span ref={caret} aria-hidden="true" style={{ position: "absolute", ...arrow.edge, width: 10, height: 10, boxSizing: "border-box", transform: "rotate(45deg)", background: "inherit",
            ["border" + arrow.borders[0]]: line, ["border" + arrow.borders[1]]: line }} />
        )}
        <div style={{ position: "relative", flex: 1, minHeight: 0, overflowY: "auto", padding: "16px 16px 0" }}>
          {loading ? <Skeleton variant="text" lines={3} label="Loading walkthrough" /> : (
            <div aria-live="polite" aria-atomic="true">
              {current.media && <div style={{ marginBottom: 12 }}>{current.media}</div>}
              {shown.length > 1 && <div style={{ marginBottom: 4, font: `500 12px/1.4 ${pixSans}`, fontVariantNumeric: "tabular-nums", color: "var(--fg3, #6f6f7a)" }}>{formatProgress(nth + 1, shown.length)}</div>}
              <h2 id={titleId} style={{ margin: 0, font: `600 16px/1.35 ${pixSans}`, letterSpacing: "normal", color: "var(--fg1, #1c1917)" }}>{current.title}</h2>
              {current.body && <div id={bodyId} style={{ marginTop: 4, font: `400 14px/1.5 ${pixSans}`, color: "var(--fg2, #57534e)" }}>{current.body}</div>}
            </div>
          )}
        </div>
        <div style={{ position: "relative", display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, padding: "14px 16px 16px" }}>
          {(!last || loading) && <Button size="sm" variant="ghost" className="pix-wt-btn pix-o-focus" onClick={skip} style={{ marginLeft: -10 }}>{skipLabel}</Button>}
          <span style={{ flex: 1 }} />
          {!first && !loading && <Button size="sm" variant="outline" className="pix-wt-btn pix-o-focus" onClick={() => go(shown[nth - 1])}>{backLabel}</Button>}
          {!loading && <Button size="sm" className="pix-wt-btn pix-o-focus" data-pix-wt-next="" onClick={next}>{current.nextLabel || (last ? doneLabel : nextLabel)}</Button>}
        </div>
      </div>
    </div>,
    document.body
  );
}
