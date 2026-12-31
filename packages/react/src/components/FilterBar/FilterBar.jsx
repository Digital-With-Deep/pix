import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Checkbox } from "../Checkbox/Checkbox.jsx";
import { Popover } from "../Popover/Popover.jsx";
import { SearchField } from "../SearchField/SearchField.jsx";
import { pixSans, pixMono, srOnly, ensureStyle, usePixId, useControllable } from "../../internal/basics.jsx";

const CSS = `.pix-fb-chip{transition:background 150ms,border-color 150ms}.pix-fb-chip:hover{background:var(--bg-muted,#f4f4f5)}.pix-fb-opt:hover{background:var(--bg-subtle,#fafafa)}`;
const isSet = (v) => Array.isArray(v) && v.some((x) => x !== "" && x != null);
const optionOf = (o) => (typeof o === "string" ? { value: o, label: o } : o);
const Glyph = ({ d, size = 14 }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}><path d={d} /></svg>;

/** Rows that pass every filter and hold every word of the search. A filter reads the row property named by its key, unless it brings its own `get`. */
export function filterRows(rows, filters, value = {}, search = "", searchKeys) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((row) => {
    for (const f of filters) {
      const picked = value[f.key];
      if (!isSet(picked)) continue;
      const has = f.get ? f.get(row) : row[f.key];
      if (f.type === "number" || f.type === "date") {
        const n = f.type === "number" ? Number(has) : String(has).slice(0, 10), [lo, hi] = picked;
        if (lo !== "" && lo != null && n < (f.type === "number" ? Number(lo) : lo)) return false;
        if (hi !== "" && hi != null && n > (f.type === "number" ? Number(hi) : hi)) return false;
      } else if (Array.isArray(has) ? !has.some((h) => picked.includes(String(h))) : !picked.includes(String(has))) return false;
    }
    if (!words.length) return true;
    const text = (searchKeys || Object.keys(row)).map((k) => row[k]).filter((v) => typeof v === "string" || typeof v === "number").join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

function summary(f, v) {
  if (!isSet(v)) return null;
  if (f.type === "number" || f.type === "date") {
    const say = (x) => (f.format ? f.format(x) : f.type === "number" ? Number(x).toLocaleString("en-US") : new Date(`${x}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
    const [lo, hi] = v;
    return lo && hi ? `${say(lo)} to ${say(hi)}` : lo ? `from ${say(lo)}` : `up to ${say(hi)}`;
  }
  const names = v.map((x) => (f.options || []).map(optionOf).find((o) => o.value === x)?.label || x);
  return names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0];
}

function Editor({ f, value, onChange }) {
  const id = usePixId("pix-fb-");
  const [find, setFind] = React.useState("");
  const now = Array.isArray(value) ? value : [];
  if (f.type === "number" || f.type === "date") {
    const box = { display: "block", width: "100%", boxSizing: "border-box", marginTop: 4, padding: "7px 8px", border: "1px solid var(--border-field, #8b8b95)", borderRadius: "var(--radius-md, 4px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", font: `400 13px/1.4 ${f.type === "number" ? pixMono : pixSans}` };
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {["From", "To"].map((name, i) => (
          <label key={name} style={{ minWidth: 0, font: `500 12px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{name}
            <input type={f.type} className="pix-o-focus" value={now[i] ?? ""} style={box} onChange={(e) => { const next = [now[0] ?? "", now[1] ?? ""]; next[i] = e.target.value; onChange(next); }} /></label>
        ))}
      </div>
    );
  }
  const options = (f.options || []).map(optionOf);
  const shown = options.filter((o) => o.label.toLowerCase().includes(find.trim().toLowerCase()));
  const single = f.multiple === false;
  return (
    <div role="group" aria-label={f.label}>
      {options.length > 8 ? <input type="search" value={find} onChange={(e) => setFind(e.target.value)} aria-label={`Search ${f.label.toLowerCase()}`} placeholder="Search" className="pix-o-focus pix-f-control"
        style={{ display: "block", width: "100%", boxSizing: "border-box", marginBottom: 6, padding: "6px 8px", border: "1px solid var(--border-field, #8b8b95)", borderRadius: "var(--radius-md, 4px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", font: `400 13px/1.4 ${pixSans}` }} /> : null}
      <div style={{ maxHeight: 260, overflowY: "auto", margin: "0 -6px" }}>
        {shown.map((o) => (
          <div key={o.value} className="pix-fb-opt" style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 6px", borderRadius: "var(--radius-md, 4px)" }}>
            <Checkbox id={`${id}-${o.value}`} label={o.label} checked={now.includes(o.value)} style={{ flex: 1, minWidth: 0 }}
              onChange={(on) => onChange(single ? (on ? [o.value] : []) : on ? [...now, o.value] : now.filter((x) => x !== o.value))} />
            {o.count != null ? <span style={{ font: `400 12px/1.4 ${pixMono}`, color: "var(--fg3, #6f6f7a)" }}>{o.count}</span> : null}
          </div>
        ))}
        {!shown.length ? <div style={{ padding: 8, font: `400 13px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>Nothing matches</div> : null}
      </div>
    </div>
  );
}

function Chip({ f, value, onChange }) {
  const said = summary(f, value), on = said != null;
  const edge = `1px solid ${on ? "var(--fg2, #52525b)" : "var(--border-field, #8b8b95)"}`;
  const base = { display: "inline-flex", alignItems: "center", height: 32, boxSizing: "border-box", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", cursor: "pointer" };
  return (
    <span style={{ display: "inline-flex", maxWidth: "100%" }}>
      <Popover width={f.type === "number" || f.type === "date" ? 300 : 250} label={`Filter by ${f.label.toLowerCase()}`} content={<Editor f={f} value={value} onChange={onChange} />}>
        <button type="button" className="pix-fb-chip pix-o-focus" style={{ ...base, gap: 6, maxWidth: 260, padding: "0 10px", border: edge, borderRadius: on ? "var(--radius-md, 4px) 0 0 var(--radius-md, 4px)" : "var(--radius-md, 4px)", font: `500 13px/1 ${pixSans}` }}>
          {on ? <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", lineHeight: 1.4 }}><span style={{ fontWeight: 400, color: "var(--fg2, #52525b)" }}>{f.label}: </span>{said}</span> : <>{f.label}<span style={{ color: "var(--fg-muted, #8b8b95)", display: "flex" }}><Glyph d="M6 9l6 6 6-6" /></span></>}
        </button>
      </Popover>
      {on ? <button type="button" aria-label={`Clear ${f.label.toLowerCase()} filter`} className="pix-fb-chip pix-o-focus" onClick={() => onChange([])} style={{ ...base, justifyContent: "center", width: 28, padding: 0, border: edge, borderLeft: 0, borderRadius: "0 var(--radius-md, 4px) var(--radius-md, 4px) 0" }}><Glyph d="M6 6l12 12M18 6L6 18" size={12} /></button> : null}
    </span>
  );
}

/** Search and filters over a list. Every filter says what it is set to, and each one can be cleared on its own. */
export function FilterBar({ filters = [], value, defaultValue = {}, onChange, search, defaultSearch = "", onSearchChange, searchPlaceholder = "Search", searchable = true, summary: count, children, label = "Filters", loading = false, style }) {
  React.useEffect(() => ensureStyle("pix-fb-css", CSS), []);
  const [now, setNow] = useControllable(value, defaultValue, onChange);
  const [query, setQuery] = useControllable(search, defaultSearch, onSearchChange);
  if (loading) return <Skeleton label="Loading filters" style={{ display: "flex", flexWrap: "wrap", gap: 8, ...style }}>{searchable ? <Skeleton width={220} height={32} /> : null}{(filters.length ? filters : [1, 2, 3]).map((f, i) => <Skeleton key={i} width={92} height={32} />)}</Skeleton>;
  const active = filters.filter((f) => isSet(now[f.key])).length;
  return (
    <div role="search" aria-label={label} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, fontFamily: pixSans, ...style }}>
      {searchable ? <div style={{ flex: "0 1 240px", minWidth: 160 }}><SearchField value={query} onChange={setQuery} placeholder={searchPlaceholder} shortcut={null} width="100%" /></div> : null}
      {filters.map((f) => <Chip key={f.key} f={f} value={now[f.key]} onChange={(v) => { const next = { ...now }; if (isSet(v)) next[f.key] = v; else delete next[f.key]; setNow(next); }} />)}
      {active > 0 || query ? <button type="button" className="pix-o-focus" onClick={() => { setNow({}); setQuery(""); }} style={{ height: 32, padding: "0 6px", border: 0, background: "transparent", cursor: "pointer", font: `500 13px/1 ${pixSans}`, color: "var(--accent-fg, #047857)", borderRadius: "var(--radius-md, 4px)" }}>Clear all</button> : null}
      {count != null || children ? (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginLeft: "auto" }}>
          {count != null ? <span role="status" style={{ font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{count}</span> : null}{children}
        </div>
      ) : <span role="status" style={srOnly}>{active ? `${active} ${active === 1 ? "filter" : "filters"} on` : ""}</span>}
    </div>
  );
}
