import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, srOnly, ensureBasicsStyle, useControllable, usePixId } from "../../internal/basics.jsx";

const put = (list, from, to) => { const next = [...list]; next.splice(to, 0, next.splice(from, 1)[0]); return next; };

/** A list people put in their own order, by dragging a handle or with the keyboard: Space picks an item up, the arrow keys move it, Space drops it. */
export function SortableList({ items, defaultItems = [], onChange, renderItem, getLabel = (it) => it.label, label = "List", numbered = false, divider = true, disabled = false, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  const [list, setList] = useControllable(items, defaultItems, onChange);
  const [held, setHeld] = React.useState(null); // { id, order } while an item is picked up; the order is a preview until it is dropped
  const [said, setSaid] = React.useState("");
  const root = React.useRef(null), focusId = React.useRef(null);
  const hint = usePixId("pix-sl-");
  const shown = held ? held.order : list;
  React.useEffect(() => { // the handle keeps focus when its row moves
    if (!focusId.current || !root.current) return;
    const el = [...root.current.querySelectorAll("[data-handle]")].find((n) => n.getAttribute("data-handle") === focusId.current);
    if (el && document.activeElement !== el) el.focus();
  }, [shown]);
  if (loading) return <Skeleton.List rows={items ? items.length || 4 : 4} style={style} />;
  const place = (id, order) => `${getLabel(order.find((x) => x.id === id))}, ${order.findIndex((x) => x.id === id) + 1} of ${order.length}`;
  const lift = (id) => { focusId.current = id; setHeld({ id, order: list }); setSaid(`Picked up ${place(id, list)}. Use the arrow keys to move it.`); };
  const shift = (to) => setHeld((h) => { if (!h) return h; const from = h.order.findIndex((x) => x.id === h.id), t = Math.max(0, Math.min(h.order.length - 1, to(from))); if (t === from) return h; const order = put(h.order, from, t); setSaid(place(h.id, order)); return { ...h, order }; });
  const drop = () => { if (!held) return; if (held.order.some((x, i) => x !== list[i])) setList(held.order); setSaid(`Dropped ${place(held.id, held.order)}.`); setHeld(null); };
  const cancel = () => { if (!held) return; setSaid(`Put back ${place(held.id, list)}.`); setHeld(null); };
  const onKey = (id) => (e) => {
    const mine = held && held.id === id;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (mine) drop(); else lift(id); }
    else if (mine && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); shift((i) => i + (e.key === "ArrowUp" ? -1 : 1)); }
    else if (mine && (e.key === "Home" || e.key === "End")) { e.preventDefault(); shift(() => (e.key === "Home" ? 0 : list.length)); }
    else if (mine && e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cancel(); }
  };
  const onMove = (e) => {
    if (!held || !e.currentTarget.hasPointerCapture || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const rows = [...root.current.children], over = rows.findIndex((el) => { const r = el.getBoundingClientRect(); return e.clientY < r.bottom; });
    shift(() => (over < 0 ? list.length : over));
  };
  return (
    <div style={{ fontFamily: pixSans, ...style }}>
      <ol ref={root} aria-label={label} style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {shown.map((it, i) => {
          const up = held && held.id === it.id;
          return (
            <li key={it.id} style={{ position: "relative", zIndex: up ? 1 : 0, display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: divider && i < shown.length - 1 ? "1px solid var(--divider, #f4f4f5)" : 0, background: up ? "var(--bg-muted, #f4f4f5)" : "transparent", boxShadow: up ? "var(--shadow-md, 0 4px 6px -1px rgb(0 0 0 / 0.05))" : "none", borderRadius: up ? "var(--radius-md, 4px)" : 0 }}>
              <button type="button" data-handle={it.id} disabled={disabled} aria-label={`Move ${getLabel(it)}`} aria-pressed={!!up} aria-describedby={hint} className="pix-o-focus" onKeyDown={onKey(it.id)}
                onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); lift(it.id); }} onPointerMove={onMove} onPointerUp={drop} onPointerCancel={cancel} onBlur={() => { if (focusId.current === it.id && !held) focusId.current = null; }}
                style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: 26, height: 30, padding: 0, border: 0, background: "transparent", color: "var(--fg-muted, #8b8b95)", cursor: disabled ? "not-allowed" : up ? "grabbing" : "grab", touchAction: "none", borderRadius: "var(--radius-md, 4px)" }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false">{[6, 12, 18].map((y) => <React.Fragment key={y}><circle cx="9" cy={y} r="1.6" /><circle cx="15" cy={y} r="1.6" /></React.Fragment>)}</svg>
              </button>
              {numbered ? <span style={{ width: 18, flexShrink: 0, textAlign: "right", font: `500 13px/1.5 ${pixSans}`, fontVariantNumeric: "tabular-nums", color: "var(--fg2, #52525b)" }}>{i + 1}</span> : null}
              <div style={{ flex: 1, minWidth: 0, font: `400 13px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{renderItem ? renderItem(it, i) : getLabel(it)}</div>
            </li>
          );
        })}
      </ol>
      <span id={hint} style={srOnly}>Press Space to pick it up, the arrow keys to move it, Space to drop it, Escape to put it back.</span>
      <span role="status" aria-live="assertive" style={srOnly}>{said}</span>
    </div>
  );
}
