import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";

const nrSans = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const nrMono = "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)";

const NR_CSS = ".pix-rail-item{outline:none;background:transparent;color:var(--fg2, #52525b)}"
  + ".pix-rail-item:hover:not([aria-disabled=\"true\"]){background:var(--bg-subtle, #fafafa);color:var(--fg1, #18181b)}"
  + ".pix-rail-item[aria-current=\"page\"],.pix-rail-item[aria-current=\"page\"]:hover{background:var(--bg-muted, #f4f4f5);color:var(--fg1, #18181b)}"
  + ".pix-rail-item:focus-visible{outline:2px solid var(--focus-ring, #047857);outline-offset:-2px}"
  + ".pix-rail-tip{opacity:0;transform:translateX(-4px);transition:opacity 120ms,transform 120ms;pointer-events:none}"
  + ".pix-rail-item:hover>.pix-rail-tip,.pix-rail-item:focus-visible>.pix-rail-tip{opacity:1;transform:none;transition-delay:250ms}"
  + "@media (hover:none){.pix-rail-tip{display:none}}"
  + "@media (prefers-reduced-motion:reduce){.pix-rail-tip,.pix-rail-item{transition:none!important}}";
function nrEnsureStyle() {
  if (typeof document === "undefined" || document.getElementById("__pix_rail")) return;
  const s = document.createElement("style"); s.id = "__pix_rail"; s.textContent = NR_CSS; document.head.appendChild(s);
}

const nrKey = (item, fallback) => item.key != null ? String(item.key) : (typeof item.label === "string" ? item.label : fallback);

function NrGlyph({ path, size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
      <path d={path} />
    </svg>
  );
}

function RailItem({ item, k, active, onPick, linkAs, dotLabel }) {
  const disabled = !!item.disabled;
  const dot = item.badge === true;
  const count = item.badge != null && item.badge !== false && !dot ? item.badge : null;
  // The accessible name carries the count or the dot, since both are visual only.
  const name = item.label + (count != null && (typeof count === "string" || typeof count === "number") ? ", " + count : "") + (dot ? ", " + dotLabel : "");
  const icon = item.icon != null ? item.icon : item.iconPath ? <NrGlyph path={item.iconPath} /> : null;
  const props = {
    className: "pix-rail-item",
    "aria-label": name,
    "aria-current": active ? "page" : undefined,
    "aria-disabled": disabled || undefined,
    "data-key": k,
    onClick: (e) => { if (disabled) { e.preventDefault(); return; } onPick(k, item); },
    style: {
      position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: 40, height: 40, padding: 0, border: 0, borderRadius: "var(--radius-lg, 6px)", boxSizing: "border-box",
      cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.5 : 1, textDecoration: "none",
      transition: "background 120ms, color 120ms",
    },
  };
  const inner = (
    <>
      <span aria-hidden="true" style={{ display: "inline-flex", width: 20, height: 20, alignItems: "center", justifyContent: "center" }}>{icon}</span>
      {dot && <span aria-hidden="true" style={{ position: "absolute", top: 7, right: 7, width: 8, height: 8, borderRadius: 999, background: "var(--blue-700, #1d4ed8)", boxShadow: "0 0 0 2px var(--surface, #fff)" }} />}
      {count != null && (
        <span aria-hidden="true" style={{ position: "absolute", top: 2, right: 0, minWidth: 16, height: 16, padding: "0 4px", boxSizing: "border-box", borderRadius: 999, background: "var(--fg1, #18181b)", color: "var(--fg-inverse, #fff)", font: "600 11px/16px " + nrMono, textAlign: "center", boxShadow: "0 0 0 2px var(--surface, #fff)" }}>{count}</span>
      )}
      <span className="pix-rail-tip" aria-hidden="true" style={{
        position: "absolute", left: "calc(100% + 8px)", top: "50%", marginTop: -13, zIndex: 20, whiteSpace: "nowrap",
        padding: "4px 8px", borderRadius: "var(--radius-md, 4px)", background: "var(--fg1, #18181b)", color: "var(--fg-inverse, #fff)",
        font: "500 12px/18px " + nrSans, boxShadow: "var(--shadow-md, 0 4px 12px rgba(0,0,0,.12))",
      }}>{item.label}</span>
    </>
  );
  if (item.href && !disabled) return React.createElement(linkAs || "a", { href: item.href, ...props }, inner);
  return <button type="button" {...props}>{inner}</button>;
}

function RailList({ items, prefix, active, onPick, linkAs, dotLabel }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      {items.map((it, i) => {
        const k = nrKey(it, prefix + i);
        return <li key={k} style={{ margin: 0, padding: 0 }}><RailItem item={it} k={k} active={active === k} onPick={onPick} linkAs={linkAs} dotLabel={dotLabel} /></li>;
      })}
    </ul>
  );
}

function NavRailBase({
  items = [], footerItems, header, footer, activeKey, defaultActiveKey, onNavigate,
  label = "Main", linkAs, dotLabel = "New activity", width = 56, style,
}) {
  React.useEffect(nrEnsureStyle, []);
  const [own, setOwn] = React.useState(defaultActiveKey != null ? String(defaultActiveKey) : undefined);
  const active = activeKey !== undefined ? (activeKey == null ? undefined : String(activeKey)) : own;
  const pick = (k, it) => {
    if (activeKey === undefined) setOwn(k);
    if (it.onSelect) it.onSelect(it);
    if (onNavigate) onNavigate(k, it);
  };
  const list = { active, onPick: pick, linkAs, dotLabel };
  return (
    <nav aria-label={label} className="pix-rail-root" style={{
      display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width, flexShrink: 0, boxSizing: "border-box",
      height: "100%", padding: "12px 0", background: "var(--surface, #fff)", borderRight: "1px solid var(--border, #e4e4e7)",
      fontFamily: nrSans, ...style,
    }}>
      {header != null && <div style={{ display: "flex", justifyContent: "center", flexShrink: 0 }}>{header}</div>}
      <RailList items={items} prefix="" {...list} />
      <div style={{ flex: 1 }} />
      {footerItems && footerItems.length > 0 && <RailList items={footerItems} prefix="f" {...list} />}
      {footer != null && <div style={{ display: "flex", justifyContent: "center", flexShrink: 0 }}>{footer}</div>}
    </nav>
  );
}

/** A narrow column of icon-only destinations for an app's top-level areas. With `loading`, renders a skeleton in its own footprint. */
export function NavRail(props) {
  if (props.loading) {
    const n = (props.items && props.items.length) || 6;
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: props.width || 56, flexShrink: 0, boxSizing: "border-box", height: "100%", padding: "12px 0", background: "var(--surface, #fff)", borderRight: "1px solid var(--border, #e4e4e7)", ...props.style }}>
        <Skeleton label="Loading navigation">
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            {Array.from({ length: n }, (_, i) => <span key={i} className="ds-sk" style={{ display: "block", width: 28, height: 28, borderRadius: "var(--radius-xl, 8px)" }} />)}
          </div>
        </Skeleton>
      </div>
    );
  }
  return <NavRailBase {...props} />;
}
