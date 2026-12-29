// Where a walkthrough card goes, and what counts as a target on screen. No React and no dependencies,
// so other frameworks can copy this file as it is. Not exported from the package index.

export const GAP = 12; // between the ring and the card
export const MARGIN = 12; // between the card and the edge of the window
export const RING = 6; // between the target and the ring

/** True when `el` is drawn and is not parked outside the left or right edge, like a closed phone sidebar. */
export function isShown(el) {
  if (!el || !el.isConnected || !el.getClientRects().length) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 1 || r.height < 1 || r.right <= 0 || r.left >= window.innerWidth) return false;
  return getComputedStyle(el).visibility !== "hidden";
}

/** The element a step points at, or null: a CSS selector (the first match that is shown), a ref, an element, or a function that returns one. */
export function findTarget(target) {
  if (!target || typeof document === "undefined") return null;
  if (typeof target === "string") {
    try { return Array.from(document.querySelectorAll(target)).find(isShown) || null; } catch (e) { return null; }
  }
  const el = typeof target === "function" ? target() : "current" in target ? target.current : target;
  return isShown(el) ? el : null;
}

/** Scroll `el` to the middle of the window when any part of it is cut off, by the window or by a scrolling parent. Returns true when it scrolled. */
export function bringIntoView(el, smooth) {
  const r = el.getBoundingClientRect();
  let cut = r.top < 0 || r.bottom > window.innerHeight || r.left < 0 || r.right > window.innerWidth;
  for (let p = el.parentElement; p && p !== document.body && !cut; p = p.parentElement) {
    const o = getComputedStyle(p);
    if (!/auto|scroll|hidden|clip/.test(o.overflowX + o.overflowY)) continue;
    const b = p.getBoundingClientRect();
    cut = r.top < b.top - 1 || r.bottom > b.bottom + 1 || r.left < b.left - 1 || r.right > b.right + 1;
  }
  if (cut) el.scrollIntoView({ block: "center", inline: "nearest", behavior: smooth ? "smooth" : "auto" });
  return cut;
}

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" };
const clamp = (n, lo, hi) => Math.max(lo, Math.min(n, Math.max(lo, hi)));

/**
 * Where the card goes. `target` is the rect of the thing it points at (or null), `card` its size, `view` the size of the window.
 * Returns `left`, `top`, the `side` of the target it sits on, and `caret`, the arrow's distance along that edge.
 * With no target it is centered, and when no side has room it sits at the freer end of the window; `side` is null in both cases.
 */
export function placeCard({ target, card, view, placement = "auto" }) {
  const maxLeft = view.width - card.width - MARGIN, maxTop = view.height - card.height - MARGIN;
  const middle = Math.max(MARGIN, (view.width - card.width) / 2);
  if (!target) return { left: middle, top: Math.max(MARGIN, (view.height - card.height) / 2), side: null, caret: 0 };
  const off = RING + GAP;
  const spot = {
    bottom: { top: target.bottom + off, fits: target.bottom + off <= maxTop && target.bottom > 0 },
    top: { top: target.top - off - card.height, fits: target.top - off - card.height >= MARGIN && target.top < view.height },
    right: { left: target.right + off, fits: target.right + off <= maxLeft && target.bottom > 0 && target.top < view.height },
    left: { left: target.left - off - card.width, fits: target.left - off - card.width >= MARGIN && target.bottom > 0 && target.top < view.height },
  };
  const wanted = placement === "auto" ? [] : [placement, OPPOSITE[placement]];
  const side = [...wanted, "bottom", "top", "right", "left"].find((s) => spot[s] && spot[s].fits) || null;
  if (!side) return { left: middle, top: target.top > view.height - target.bottom ? MARGIN : Math.max(MARGIN, maxTop), side: null, caret: 0 };
  const upright = side === "top" || side === "bottom";
  const cx = (Math.max(target.left, 0) + Math.min(target.right, view.width)) / 2, cy = (Math.max(target.top, 0) + Math.min(target.bottom, view.height)) / 2;
  const left = upright ? clamp(cx - card.width / 2, MARGIN, maxLeft) : spot[side].left;
  const top = upright ? spot[side].top : clamp(cy - card.height / 2, MARGIN, maxTop);
  return { left, top, side, caret: upright ? clamp(cx - left, 18, card.width - 18) : clamp(cy - top, 18, card.height - 18) };
}
