import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, pixMono, ensureBasicsStyle, ensureStyle, srOnly } from "../../internal/basics.jsx";
import { formatAmount } from "../../internal/money.js";

const CSS = `.pix-st tbody tr:hover>*{background:var(--bg-subtle,#fafafa)}.pix-st-cell{transition:background 120ms}`;
const idOf = (r, path) => r.id || `${path}/${r.label}`;

/** A financial statement: lines grouped under headings, one column for each period, and totals that stand out. Groups open and close. */
export function StatementTable({ columns = [], rows = [], caption, currency = "USD", formatValue, defaultCollapsed = [], onSelect, labelHeading = "Account", stickyColumn = true, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-st-css", CSS); }, []);
  const [shut, setShut] = React.useState(() => new Set(defaultCollapsed));
  if (loading) return <Skeleton.Table columns={(columns.length || 4) + 1} rows={8} caption={false} style={style} />;
  const say = formatValue || ((n) => formatAmount(n, { currency, accounting: true }));
  const out = [];
  const walk = (list, depth, path) => list.forEach((r) => {
    const id = idOf(r, path), group = !!(r.children && r.children.length), open = group && !shut.has(id);
    out.push({ r, id, depth, group, open });
    if (open) walk(r.children, depth + 1, id);
  });
  walk(rows, 0, "");
  const flip = (id) => setShut((s) => { const n = new Set(s); if (!n.delete(id)) n.add(id); return n; });
  const stick = stickyColumn ? { position: "sticky", left: 0, zIndex: 1 } : null;
  return (
    <div className="pix-st" style={{ background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))", overflow: "hidden", ...style }}>
      <div tabIndex={0} role="region" aria-label={caption || "Statement"} className="pix-o-focus" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
          {caption ? <caption style={srOnly}>{caption}</caption> : null}
          <thead><tr>
            <th scope="col" style={{ ...stick, padding: "10px 14px", textAlign: "left", background: "var(--bg-subtle, #fafafa)", font: `500 12px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{labelHeading}</th>
            {columns.map((c) => <th key={c.key} scope="col" style={{ padding: "10px 14px", textAlign: "right", whiteSpace: "nowrap", background: "var(--bg-subtle, #fafafa)", font: `500 12px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{c.label}</th>)}
          </tr></thead>
          <tbody>
            {out.map(({ r, id, depth, group, open }) => {
              const strong = r.total || group, bg = r.total ? "var(--bg-subtle, #fafafa)" : "var(--surface, #fff)";
              const edge = `1px solid ${r.total ? "var(--border-strong, #d4d4d8)" : "var(--divider, #f4f4f5)"}`;
              const press = onSelect && !group && !r.total;
              return (
                <tr key={id}>
                  <th scope="row" className="pix-st-cell" style={{ ...stick, padding: "0 14px", minWidth: 200, maxWidth: 340, textAlign: "left", background: bg, borderTop: edge, font: `${strong ? 600 : 400} 13px/1.45 ${pixSans}`, color: "var(--fg1, #18181b)" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 36, paddingLeft: depth * 18 }}>
                      {group ? (
                        <button type="button" aria-expanded={open} className="pix-o-focus" onClick={() => flip(id)} style={{ display: "inline-flex", alignItems: "center", gap: 6, margin: "0 0 0 -4px", padding: 4, border: 0, background: "transparent", color: "inherit", font: "inherit", textAlign: "left", cursor: "pointer", borderRadius: "var(--radius-md, 4px)" }}>
                          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0, transform: open ? "rotate(90deg)" : "none", transition: "transform 150ms" }}><path d="M9 6l6 6-6 6" /></svg>{r.label}
                        </button>
                      ) : press ? <button type="button" className="pix-o-focus" onClick={() => onSelect(r)} style={{ margin: "0 0 0 19px", padding: 0, border: 0, background: "transparent", color: "inherit", font: "inherit", textAlign: "left", cursor: "pointer", textDecoration: "underline", textDecorationColor: "var(--border-strong, #d4d4d8)", textUnderlineOffset: 3 }}>{r.label}</button>
                        : <span style={{ paddingLeft: r.total ? 0 : 19 }}>{r.label}</span>}
                    </span>
                  </th>
                  {columns.map((c, i) => {
                    const v = Array.isArray(r.values) ? r.values[i] : r.values ? r.values[c.key] : null;
                    return <td key={c.key} className="pix-st-cell" style={{ padding: "0 14px", textAlign: "right", whiteSpace: "nowrap", background: bg, borderTop: edge, font: `${strong ? 600 : 400} 13px/1.45 ${pixMono}`, fontVariantNumeric: "tabular-nums", color: v === 0 ? "var(--fg3, #6f6f7a)" : "var(--fg1, #18181b)" }}>{v == null || (group && open && r.hideWhenOpen) ? "" : say(v)}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
