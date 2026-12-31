import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Checkbox } from "../Checkbox/Checkbox.jsx";
import { useControllable, ensureBasicsStyle } from "../../internal/basics.jsx";
import { useWidth } from "../../internal/chart.jsx";
const { useState: useTableState, useMemo: useTableMemo } = React;

const tblFont = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const T_SORT = "M8 9l4-4 4 4M8 15l4 4 4-4";
const T_UP = "M8 15l4-4 4 4";
const T_DOWN = "M8 9l4 4 4-4";
const T_FILTER = "M4 6h16M7 12h10M10 18h4";
const T_SEARCH = "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z";
const T_CLOSE = "M6 18L18 6M6 6l12 12";

function TIcon({ path, size = 13 }) {
  return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", style: { flexShrink: 0 } },
    React.createElement("path", { d: path }));
}

const cell = { padding: "9px 14px", font: `400 13px ${tblFont}`, color: "var(--fg2, #52525b)", borderTop: "1px solid var(--divider, #f4f4f5)" };

// A press on a control inside a row is for that control, not for the row.
const onControl = e => e.target !== e.currentTarget && e.target.closest && e.target.closest("button,a,input,select,textarea,label,[role='menu'],[role='dialog'],[role='listbox']");

function DataTableRow({ r, columns, onRowClick, select, active }) {
  const [hover, setHover] = useTableState(false);
  return (
    <tr onClick={onRowClick ? e => { if (!onControl(e)) onRowClick(r); } : undefined}
      tabIndex={onRowClick ? 0 : undefined} className={onRowClick ? "pix-o-focus" : undefined} aria-selected={select ? select.on : undefined}
      onKeyDown={onRowClick ? e => { if (e.key === "Enter" && !onControl(e)) { e.preventDefault(); onRowClick(r); } } : undefined}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ cursor: onRowClick ? "pointer" : "default", outlineOffset: -2, background: active ? "var(--emerald-50, #ecfdf5)" : hover || (select && select.on) ? "var(--bg-muted, #f4f4f5)" : "transparent", transition: "background 120ms" }}>
      {select && <td style={{ ...cell, width: 16, paddingRight: 0 }}><Checkbox aria-label={`Select ${select.name}`} checked={select.on} onChange={select.flip} /></td>}
      {columns.map(c => (
        <td key={c.key} style={{ ...cell, textAlign: c.align || "left",
          fontVariantNumeric: c.numeric ? "tabular-nums" : "normal",
          fontWeight: c.strong ? 600 : 400,
          color: c.strong ? "var(--fg1, #18181b)" : cell.color }}>
          {c.render ? c.render(r) : r[c.key]}
        </td>
      ))}
    </tr>
  );
}

function DataTableBase({
  columns: allColumns = [], rows = [], searchable = true, searchPlaceholder = "Filter rows…",
  initialSort, filters = [], emptyMessage = "No rows match these filters.",
  caption, rowCount = true, onRowClick, activeId, selectable = false, selected, onSelectedChange, rowLabel, groupBy, renderGroup, footer, pageSize, bare = false, style,
}) {
  React.useEffect(ensureBasicsStyle, []);
  const [box, width] = useWidth(1024);
  const columns = allColumns.filter(c => !(c.hideBelow && width < c.hideBelow));
  const [chosen, setChosen] = useControllable(selected, [], onSelectedChange);
  const [pages, setPages] = useTableState(1);
  const [sort, setSort] = useTableState(initialSort || null);
  const [q, setQ] = useTableState("");
  const [picked, setPicked] = useTableState({});

  const toggleSort = c => {
    if (!c.sortable) return;
    setSort(s => (!s || s.key !== c.key ? { key: c.key, dir: "asc" } : s.dir === "asc" ? { key: c.key, dir: "desc" } : null));
  };

  const view = useTableMemo(() => {
    let out = rows;
    const needle = q.trim().toLowerCase();
    if (needle) {
      out = out.filter(r => allColumns.some(c => String(r[c.key] ?? "").toLowerCase().includes(needle)));
    }
    for (const f of filters) {
      const all = f.allLabel ?? "All";
      const v = picked[f.key];
      if (v && v !== all) out = out.filter(r => String(r[f.key]) === v);
    }
    if (sort) {
      const col = allColumns.find(c => c.key === sort.key);
      const num = col && col.numeric;
      out = [...out].sort((a, b) => {
        const x = col && col.sortValue ? col.sortValue(a) : a[sort.key], y = col && col.sortValue ? col.sortValue(b) : b[sort.key];
        const cmp = num ? Number(x) - Number(y) : String(x ?? "").localeCompare(String(y ?? ""));
        return sort.dir === "asc" ? cmp : -cmp;
      });
    }
    return out;
  }, [rows, allColumns, q, picked, sort, filters]);

  const anyFilter = q.trim() || filters.some(f => {
    const v = picked[f.key];
    return v && v !== (f.allLabel ?? "All");
  });

  const idOf = r => String(r.id ?? rows.indexOf(r));
  const nameOf = r => (rowLabel ? rowLabel(r) : String((allColumns[0] && r[allColumns[0].key]) ?? "row"));
  const ids = view.map(idOf), picks = new Set(chosen), all = ids.length > 0 && ids.every(id => picks.has(id)), some = ids.some(id => picks.has(id));
  const shown = pageSize ? view.slice(0, pages * pageSize) : view, more = view.length - shown.length;
  const span = columns.length + (selectable ? 1 : 0);
  const rowOf = r => {
    const id = idOf(r), on = picks.has(id);
    return <DataTableRow key={id} r={r} columns={columns} onRowClick={onRowClick} active={activeId != null && id === String(activeId)}
      select={selectable ? { on, name: nameOf(r), flip: () => setChosen(on ? chosen.filter(x => x !== id) : [...chosen, id]) } : null} />;
  };
  const groups = [];
  const groupOf = r => (typeof groupBy === "function" ? groupBy(r) : r[groupBy]);
  if (groupBy) for (const r of shown) {
    const name = groupOf(r);
    let g = groups.find(x => x.name === name);
    if (!g) groups.push(g = { name, rows: [] });
    g.rows.push(r);
  }
  // A heading counts its whole group, also when only the first of its rows are on the page.
  const whole = g => (more ? view.filter(r => groupOf(r) === g.name) : g.rows);

  return (
    <div ref={box} style={{ ...(bare ? null : { background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))" }), overflow: "hidden", ...style }}>
      {(searchable || filters.length > 0 || caption) && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "10px 14px", borderBottom: "1px solid var(--border, #e4e4e7)" }}>
          {caption && <span style={{ font: `600 12px ${tblFont}`, color: "var(--fg1, #18181b)", marginRight: 4 }}>{caption}</span>}
          {searchable && (
            <div style={{ display: "flex", alignItems: "center", gap: 6, flex: "1 1 180px", minWidth: 0, padding: "5px 8px", background: "var(--zinc-50, #fafafa)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-md, 4px)" }}>
              <span style={{ color: "var(--fg-muted, #8b8b95)", display: "flex" }}><TIcon path={T_SEARCH} /></span>
              <input value={q} aria-label={caption ? `Search ${caption}` : "Search rows"} onChange={e => setQ(e.target.value)} placeholder={searchPlaceholder}
                style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", font: `400 12px ${tblFont}`, color: "var(--fg1, #18181b)" }} />
              {q && <button type="button" aria-label="Clear the search" onClick={() => setQ("")} style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", color: "var(--fg-muted, #8b8b95)", display: "flex" }}><TIcon path={T_CLOSE} size={12} /></button>}
            </div>
          )}
          {filters.map(f => (
            <label key={f.key} style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 8px", background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-md, 4px)" }}>
              <span style={{ color: "var(--fg-muted, #8b8b95)", display: "flex" }}><TIcon path={T_FILTER} size={12} /></span>
              <select aria-label={"Filter by " + String((columns.find(c => c.key === f.key) || {}).label || f.key).toLowerCase()} value={picked[f.key] ?? f.allLabel ?? "All"} onChange={e => setPicked(p => ({ ...p, [f.key]: e.target.value }))}
                style={{ border: 0, outline: "none", background: "transparent", font: `500 12px ${tblFont}`, color: "var(--fg2, #52525b)", cursor: "pointer" }}>
                {[f.allLabel ?? "All", ...f.options].map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
          ))}
          {rowCount && (
            <span style={{ font: `400 11px ${tblFont}`, color: "var(--fg3, #6f6f7a)", marginLeft: "auto", whiteSpace: "nowrap" }}>
              {view.length === rows.length ? `${rows.length} rows` : `${view.length} of ${rows.length}`}
            </span>
          )}
          {anyFilter && (
            <button onClick={() => { setQ(""); setPicked({}); }}
              style={{ border: 0, background: "transparent", font: `500 11px ${tblFont}`, color: "var(--emerald-700, #047857)", cursor: "pointer", padding: 0 }}>Clear</button>
          )}
        </div>
      )}

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--zinc-50, #fafafa)" }}>
              {selectable && <th style={{ width: 16, padding: "8px 0 8px 14px" }}><Checkbox aria-label="Select every row" checked={all} indeterminate={some && !all} onChange={() => setChosen(all ? chosen.filter(id => !ids.includes(id)) : [...new Set([...chosen, ...ids])])} /></th>}
              {columns.map(c => {
                const on = sort && sort.key === c.key;
                return (
                  <th key={c.key} scope="col" aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : undefined} onClick={() => toggleSort(c)}
                    style={{ textAlign: c.align || "left", padding: "8px 14px", font: `600 11px ${tblFont}`, textTransform: "uppercase", letterSpacing: "0.06em",
                      color: on ? "var(--fg1, #18181b)" : "var(--fg3, #6f6f7a)", cursor: c.sortable ? "pointer" : "default", whiteSpace: "nowrap", userSelect: "none" }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, justifyContent: c.align === "right" ? "flex-end" : "flex-start" }}>
                      {c.label}
                      {c.sortable && <span style={{ color: on ? "var(--fg1, #18181b)" : "var(--zinc-300, #d4d4d8)", display: "flex" }}>
                        <TIcon path={on ? (sort.dir === "asc" ? T_UP : T_DOWN) : T_SORT} size={12} />
                      </span>}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {groupBy ? groups.map(g => (
              <React.Fragment key={String(g.name)}>
                <tr><th scope="rowgroup" colSpan={span} style={{ padding: "10px 14px", textAlign: "left", background: "var(--bg-subtle, #fafafa)", borderTop: "1px solid var(--border, #e4e4e7)", font: `600 13px/1.5 ${tblFont}`, color: "var(--fg1, #18181b)" }}>{renderGroup ? renderGroup(g.name, whole(g)) : <>{g.name} <span style={{ fontWeight: 400, color: "var(--fg2, #52525b)" }}>{whole(g).length}</span></>}</th></tr>
                {g.rows.map(rowOf)}
              </React.Fragment>
            )) : shown.map(rowOf)}
            {view.length === 0 && (
              <tr><td colSpan={span} style={{ ...cell, textAlign: "center", color: "var(--fg3, #6f6f7a)", padding: "28px 14px" }}>{emptyMessage}</td></tr>
            )}
          </tbody>
          {footer && view.length > 0 && (
            <tfoot><tr>
              {selectable && <td style={{ ...cell, borderTop: "1px solid var(--border-strong, #d4d4d8)" }} />}
              {columns.map(c => <td key={c.key} style={{ ...cell, borderTop: "1px solid var(--border-strong, #d4d4d8)", textAlign: c.align || "left", fontVariantNumeric: "tabular-nums", fontWeight: 600, color: "var(--fg1, #18181b)" }}>{typeof footer === "function" ? footer(c, view) : footer[c.key]}</td>)}
            </tr></tfoot>
          )}
        </table>
      </div>
      {more > 0 && (
        <button type="button" className="pix-o-focus" onClick={() => setPages(pages + 1)}
          style={{ display: "block", width: "100%", padding: "10px 14px", border: 0, borderTop: "1px solid var(--divider, #f4f4f5)", background: "transparent", font: `500 13px/1.5 ${tblFont}`, color: "var(--fg1, #18181b)", cursor: "pointer", outlineOffset: -2 }}>Show {Math.min(more, pageSize)} more <span style={{ fontWeight: 400, color: "var(--fg2, #52525b)" }}>of {view.length}</span></button>
      )}
    </div>
  );
}

/** With `loading`, renders a skeleton in this component's own footprint instead of its content. */
export function DataTable(props) {
  if (props.loading) return <Skeleton.Table columns={(props.columns || []).length || 5} rows={props.skeletonRows || 5} caption={!!(props.caption || props.searchable !== false)} style={props.style} />;
  return <DataTableBase {...props} />;
}
