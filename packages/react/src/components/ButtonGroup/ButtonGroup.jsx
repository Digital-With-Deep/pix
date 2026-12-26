import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, useControllable } from "../../internal/basics.jsx";

const CSS = `.pix-btng button:not(:disabled):not([aria-pressed="true"]):hover{background:var(--bg-subtle,#fafafa)!important;color:var(--fg1,#18181b)!important}.pix-btng button:focus-visible{z-index:1}`;

/** Related buttons joined into one control. With `value` or `defaultValue` it becomes a toggle: one choice stays pressed (several with `multiple`). */
export function ButtonGroup({ items = [], value, defaultValue, onChange, multiple = false, label, size = "md", disabled = false, fullWidth = false, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-btng-css", CSS); }, []);
  const toggles = value !== undefined || defaultValue !== undefined;
  const [current, setCurrent] = useControllable(value, defaultValue !== undefined ? defaultValue : multiple ? [] : null, onChange);
  const h = size === "sm" ? 30 : size === "lg" ? 42 : 36;
  if (loading) return <Skeleton width={fullWidth ? "100%" : Math.max(1, items.length || 3) * 84} height={h} label="Loading buttons" style={{ maxWidth: "100%", ...style }} />;
  const isOn = (v) => (multiple ? Array.isArray(current) && current.includes(v) : current === v);
  const press = (item, v, e) => {
    if (toggles) setCurrent(multiple ? (isOn(v) ? current.filter((x) => x !== v) : [...(current || []), v]) : v);
    if (item.onSelect) item.onSelect(e);
  };
  return (
    <div role="group" aria-label={label} className="pix-btng" style={{ display: fullWidth ? "flex" : "inline-flex", maxWidth: "100%", borderRadius: "var(--radius-md, 4px)", ...style }}>
      {items.map((item, i) => {
        const v = item.value != null ? item.value : item.label;
        const on = toggles && isOn(v);
        const first = i === 0, last = i === items.length - 1;
        const off = disabled || item.disabled;
        return (
          <button key={v} type="button" disabled={off} aria-pressed={toggles ? on : undefined} aria-label={item.iconOnly ? item.label : undefined} title={item.iconOnly ? item.label : undefined}
            onClick={(e) => press(item, v, e)} className="pix-o-focus"
            style={{ position: "relative", flex: fullWidth ? 1 : undefined, minWidth: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, height: h, boxSizing: "border-box",
              padding: item.iconOnly ? 0 : size === "sm" ? "0 11px" : "0 14px", width: item.iconOnly ? h : undefined, marginLeft: first ? 0 : -1,
              border: "1px solid var(--border-strong, #d4d4d8)", borderRadius: `${first ? 4 : 0}px ${last ? 4 : 0}px ${last ? 4 : 0}px ${first ? 4 : 0}px`,
              background: on ? "var(--bg-muted, #f4f4f5)" : "var(--surface, #fff)", color: on ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)",
              font: `${on ? 600 : 500} ${size === "sm" ? 13 : 14}px/1 ${pixSans}`, whiteSpace: "nowrap", cursor: off ? "not-allowed" : "pointer", opacity: off ? 0.5 : 1 }}>
            {item.dot ? <span aria-hidden="true" style={{ width: 7, height: 7, borderRadius: 999, background: item.dot }} /> : null}
            {item.icon ? <span aria-hidden="true" style={{ display: "inline-flex" }}>{item.icon}</span>
              : item.iconPath ? <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={item.iconPath} /></svg> : null}
            {item.iconOnly ? null : <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{item.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
