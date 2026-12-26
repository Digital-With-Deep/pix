import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
const bcSans = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const bcMono = "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)";
const BC_CHEVRON = "M9 6l6 6-6 6";

/** The mark between two items. Decorative: hidden from assistive tech, which already hears a list. */
function BreadcrumbSeparator({ separator, size }) {
  const h = React.createElement;
  const s = size === "sm" ? 12 : 14;
  let mark;
  if (separator === "slash") mark = h("span", { style: { font: "400 " + (s + 1) + "px/1 " + bcSans } }, "/");
  else if (separator === "chevron" || separator == null) {
    mark = h("svg", { viewBox: "0 0 24 24", width: s, height: s, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", focusable: "false" },
      h("path", { d: BC_CHEVRON }));
  } else mark = separator;
  return h("span", { "aria-hidden": "true", style: { display: "inline-flex", alignItems: "center", flexShrink: 0, color: "var(--fg-muted, #8b8b95)" } }, mark);
}

function BreadcrumbLink({ item, linkAs, size, maxWidth }) {
  const h = React.createElement;
  const [hover, setHover] = React.useState(false);
  const fs = size === "sm" ? 12 : 13;
  const text = {
    display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0, maxWidth,
    font: "500 " + fs + "px/1.4 " + (item.mono ? bcMono : bcSans),
  };
  const title = typeof item.label === "string" ? item.label : undefined;
  const content = [
    item.icon ? h("span", { key: "i", "aria-hidden": "true", style: { display: "inline-flex", flexShrink: 0 } }, item.icon) : null,
    h("span", { key: "l", style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, item.label),
  ];

  if (item.current) return h("span", { "aria-current": "page", title, style: { ...text, fontWeight: 600, color: "var(--fg1, #18181b)" } }, content);
  if (item.href == null && !item.onClick) return h("span", { title, style: { ...text, color: "var(--fg2, #52525b)" } }, content);

  const linkStyle = {
    ...text, color: hover ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)",
    textDecoration: hover ? "underline" : "none", textUnderlineOffset: 3,
    borderRadius: "var(--radius-sm, 2px)", cursor: "pointer", transition: "color 150ms",
  };
  const events = { onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false) };
  if (item.href == null) {
    return h("button", { type: "button", title, onClick: item.onClick, ...events, style: { ...linkStyle, padding: 0, border: 0, background: "none" } }, content);
  }
  return h(linkAs || "a", { href: item.href, title, onClick: item.onClick, ...events, style: linkStyle }, content);
}

function BreadcrumbExpand({ size, label, onExpand }) {
  const h = React.createElement;
  const [hover, setHover] = React.useState(false);
  return h("button", {
    type: "button", "aria-label": label, title: label, onClick: onExpand,
    onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false),
    style: {
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      minWidth: size === "sm" ? 22 : 26, height: size === "sm" ? 18 : 22, padding: "0 5px",
      border: 0, borderRadius: "var(--radius-md, 4px)", cursor: "pointer",
      background: hover ? "var(--bg-muted, #f4f4f5)" : "transparent",
      color: hover ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)",
      font: "600 " + (size === "sm" ? 12 : 13) + "px/1 " + bcSans, transition: "background 150ms, color 150ms",
    },
  }, "…");
}

function BreadcrumbBase({
  items = [], separator = "chevron", maxItems, itemsBeforeCollapse = 1, itemsAfterCollapse = 2,
  size = "md", itemMaxWidth = 220, linkAs, label = "Breadcrumb", expandLabel, style,
}) {
  const h = React.createElement;
  const [expanded, setExpanded] = React.useState(false);
  const revealRef = React.useRef(null);
  const focusAfterExpand = React.useRef(false);
  const last = items.length - 1;
  const trail = items.map((it, i) => ({ ...it, current: it.current !== undefined ? it.current : i === last }));

  const before = Math.max(0, itemsBeforeCollapse);
  const after = Math.max(1, itemsAfterCollapse);
  const collapsible = maxItems != null && trail.length > maxItems && trail.length > before + after + 1;
  const collapsed = collapsible && !expanded;
  const hidden = collapsed ? trail.length - before - after : 0;

  // The expand button leaves the page when pressed, so keyboard focus moves to the first item it revealed.
  React.useEffect(() => {
    if (!expanded || !focusAfterExpand.current || !revealRef.current) return;
    focusAfterExpand.current = false;
    const el = revealRef.current.querySelector("a, button, [aria-current]");
    if (el && el.focus) el.focus();
  }, [expanded]);

  const row = { display: "inline-flex", alignItems: "center", gap: size === "sm" ? 6 : 8, minWidth: 0 };
  const item = (it, i, ref) => h("li", { key: "i" + i, ref, style: row },
    i > 0 && h(BreadcrumbSeparator, { separator, size }),
    h(BreadcrumbLink, { item: it, linkAs, size, maxWidth: it.current ? Math.round(itemMaxWidth * 1.4) : itemMaxWidth }));

  let nodes;
  if (collapsed) {
    const more = expandLabel || "Show " + hidden + " more " + (hidden === 1 ? "level" : "levels");
    nodes = [
      ...trail.slice(0, before).map((it, i) => item(it, i)),
      h("li", { key: "more", style: row },
        before > 0 && h(BreadcrumbSeparator, { separator, size }),
        h(BreadcrumbExpand, { size, label: more, onExpand: () => { focusAfterExpand.current = true; setExpanded(true); } })),
      ...trail.slice(trail.length - after).map((it, k) => item(it, trail.length - after + k)),
    ];
  } else {
    nodes = trail.map((it, i) => item(it, i, collapsible && i === before ? revealRef : undefined));
  }

  return h("nav", { "aria-label": label, style: { minWidth: 0, ...style } },
    h("ol", { style: { display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: size === "sm" ? 6 : 8, rowGap: 4, listStyle: "none", margin: 0, padding: 0, minWidth: 0 } }, nodes));
}

/** With `loading`, renders a skeleton in this component's own footprint instead of its content. */
export function Breadcrumb(props) {
  if (props.loading) {
    const n = Math.max(2, Math.min(props.items ? props.items.length : 3, 4));
    const widths = [56, 84, 68, 96];
    const sm = props.size === "sm";
    return <Skeleton label="Loading breadcrumb" style={{ display: "flex", alignItems: "center", gap: 10, height: sm ? 17 : 18, ...props.style }}>
      {Array.from({ length: n }, (_, i) => <Skeleton key={i} width={widths[i % widths.length]} height={sm ? 10 : 11} />)}
    </Skeleton>;
  }
  return <BreadcrumbBase {...props} />;
}
