// @pix-ui/icons runtime: turns an icon's SVG nodes into a React component.
// No hooks and no context, so icons render in React Server Components too.
import * as React from "react";

const h = React.createElement;

/** The animations an icon can play, and when each plays unless `trigger` says otherwise. */
export const ICON_ANIMATIONS = {
  spin: "loop",
  pulse: "loop",
  beat: "loop",
  bounce: "hover",
  wiggle: "hover",
  nudge: "hover",
  pop: "once",
  draw: "once",
  intent: "hover",
};
const TRIGGERS = { loop: 1, once: 1, hover: 1 };

// Replaced at build time with the minified contents of src/animations.css.
const ICON_CSS = "__PIX_ICON_CSS__";
let injected = false;
const intentsInjected = {};

// An icon's own intent CSS, added once per icon the first time it plays.
function ensureIntentStyles(name, css) {
  if (intentsInjected[name] || typeof document === "undefined") return;
  intentsInjected[name] = true;
  const id = "pix-icon-intent-" + name;
  if (document.getElementById(id)) return;
  const s = document.createElement("style");
  s.id = id;
  s.textContent = css;
  document.head.appendChild(s);
}

/**
 * Add the animation stylesheet to the page once. The icons call this themselves the first time
 * one renders with an `animation` in the browser. Call it yourself only if your icons render
 * where that never happens, or import "@pix-ui/icons/animations.css" instead. No-op on the server.
 */
export function ensureIconStyles() {
  if (injected || typeof document === "undefined") return;
  injected = true;
  if (document.getElementById("pix-icons-css")) return;
  const s = document.createElement("style");
  s.id = "pix-icons-css";
  s.textContent = ICON_CSS;
  document.head.appendChild(s);
}

function renderIcon(name, nodes, intent, props, ref) {
  const {
    size = 20, strokeWidth = 1.75, color = "currentColor", title, animation, trigger, duration,
    loading = false, className, style, children, ...rest
  } = props;
  const dim = size;

  if (loading) {
    // Same footprint as the icon, so nothing shifts when it arrives.
    return h("span", {
      "aria-hidden": "true",
      className: "pix-icon pix-icon-loading" + (className ? " " + className : ""),
      style: {
        display: "inline-block", width: dim, height: dim, flexShrink: 0, verticalAlign: "middle",
        borderRadius: typeof dim === "number" ? Math.max(3, Math.round(dim / 4)) : "25%",
        background: "var(--bg-muted, #f4f4f5)", ...style,
      },
    });
  }

  let anim = animation && Object.prototype.hasOwnProperty.call(ICON_ANIMATIONS, animation) ? animation : null;
  // An icon without an intent of its own falls back to a gentle bounce.
  if (anim === "intent" && !intent) anim = "bounce";
  const when = anim ? (trigger && TRIGGERS[trigger] ? trigger : ICON_ANIMATIONS[anim]) : null;
  if (anim) ensureIconStyles();
  if (anim === "intent") ensureIntentStyles(name, intent);
  const draw = anim === "draw" || anim === "intent";

  let cls = "pix-icon pix-icon-" + name;
  if (anim) cls += " pix-icon--" + anim + " pix-icon--" + when;
  if (className) cls += " " + className;

  const css = duration != null && anim
    ? { "--pix-icon-dur": typeof duration === "number" ? duration + "ms" : duration, ...style }
    : style;

  // Decorative unless named: a `title` (or your own aria-label) makes it an image with that name.
  const a11y = title || rest["aria-label"] || rest["aria-labelledby"]
    ? { role: "img", "aria-label": title || undefined }
    : { "aria-hidden": "true" };

  const shapes = nodes.map(([tag, attrs], i) => h(tag, draw ? { key: i, ...attrs, pathLength: 1 } : { key: i, ...attrs }));

  return h("svg", {
    ref,
    xmlns: "http://www.w3.org/2000/svg",
    width: dim,
    height: dim,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    focusable: "false",
    ...a11y,
    ...rest,
    className: cls,
    style: css,
  }, shapes, children);
}

/**
 * Make an icon component from SVG nodes drawn on a 24 by 24 grid, the way every PIX icon is made.
 * `nodes` is a list of `[tag, attributes]`, such as `[["path", { d: "M20 6 9 17l-5-5" }]]`.
 * `intent` is optional CSS for the icon's own animation, played by `animation="intent"`.
 */
export function createIcon(name, nodes, displayName, intent) {
  const Icon = React.forwardRef(function PixIcon(props, ref) {
    return renderIcon(name, nodes, intent || null, props, ref);
  });
  Icon.displayName = displayName || name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase()) + "Icon";
  return Icon;
}
