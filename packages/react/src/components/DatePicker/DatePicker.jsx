import * as React from "react";
import { FieldSkeleton } from "../../internal/field.jsx";
import { IconButton } from "../IconButton/IconButton.jsx";
import { Button } from "../Button/Button.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, usePixId, useControllable, refocus } from "../../internal/basics.jsx";
import { addDays, addMonths, dayNames, fmt, localToday, monthGrid, monthStart, parts, weekStartOf } from "../../internal/month.js";

const CSS = `.pix-dp-day:not(:disabled):not([data-on]):hover{background:var(--bg-muted,#f4f4f5)!important}.pix-dp-preset:hover{background:var(--bg-muted,#f4f4f5)!important}`;

/** Ready-made ranges ending today. */
export const DATE_RANGE_PRESETS = [
  { label: "Today", range: (t) => [t, t] },
  { label: "Last 7 days", range: (t) => [addDays(t, -6), t] },
  { label: "Last 30 days", range: (t) => [addDays(t, -29), t] },
  { label: "Last 90 days", range: (t) => [addDays(t, -89), t] },
  { label: "This month", range: (t) => [monthStart(t), t] },
];

/** Pick one day, or a range with ready-made choices such as Last 30 days. Values are "YYYY-MM-DD", or a pair of them in range mode. */
export function DatePicker({ mode = "single", value, defaultValue, onChange, label, hint, error, placeholder, presets, min, max, today: todayProp, weekStart = 0, locale, align = "start", disabled = false, inline = false, id: idProp, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-dp-css", CSS); }, []);
  const id = usePixId("pix-dp-", idProp), range = mode === "range";
  const [current, setCurrent] = useControllable(value, defaultValue !== undefined ? defaultValue : range ? null : "", onChange);
  const [clientToday, setClientToday] = React.useState(null);
  React.useEffect(() => { if (!todayProp) setClientToday(localToday()); }, [todayProp]);
  const today = todayProp || clientToday;
  const [open, setOpen] = React.useState(inline);
  const [draft, setDraft] = React.useState(null); // first day of a range being picked
  const [hover, setHover] = React.useState(null);
  const pair = range ? (Array.isArray(current) ? current : [null, null]) : [current || null, current || null];
  const [cursor, setCursor] = React.useState(pair[1] || todayProp || null);
  const host = React.useRef(null), trigger = React.useRef(null), grid = React.useRef(null), move = React.useRef(false);
  const list = presets === undefined ? (range ? DATE_RANGE_PRESETS : null) : presets;
  const at = cursor || pair[1] || today || "2026-01-01";

  React.useEffect(() => {
    if (!open || inline) return;
    const away = (e) => { if (host.current && !host.current.contains(e.target)) { setOpen(false); setDraft(null); } };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, inline]);
  React.useEffect(() => { if (move.current && grid.current) { move.current = false; refocus(grid.current.querySelector(`[data-day="${at}"]`)); } });
  if (loading) return <FieldSkeleton label={label != null && label !== ""} height={inline ? 300 : 38} style={style} />;

  const close = () => { if (!inline) { setOpen(false); refocus(trigger.current); } setDraft(null); setHover(null); };
  const off = (d) => (min && d < min) || (max && d > max);
  const choose = (d) => {
    if (off(d)) return;
    setCursor(d);
    if (!range) { setCurrent(d); close(); return; }
    if (!draft) { setDraft(d); return; }
    setCurrent(d < draft ? [d, draft] : [draft, d]); close();
  };
  const jump = (d) => { move.current = true; setCursor(min && d < min ? min : max && d > max ? max : d); if (draft) setHover(d); };
  const onKey = (e) => {
    const to = { ArrowLeft: () => addDays(at, -1), ArrowRight: () => addDays(at, 1), ArrowUp: () => addDays(at, -7), ArrowDown: () => addDays(at, 7), PageUp: () => addMonths(at, e.shiftKey ? -12 : -1), PageDown: () => addMonths(at, e.shiftKey ? 12 : 1), Home: () => weekStartOf(at, weekStart), End: () => addDays(weekStartOf(at, weekStart), 6) }[e.key];
    if (to) { e.preventDefault(); jump(to()); }
  };
  const short = (d) => fmt(d, locale, { month: "short", day: "numeric", year: "numeric" });
  const shown = range ? (pair[0] ? (pair[0] === pair[1] ? short(pair[0]) : `${fmt(pair[0], locale, { month: "short", day: "numeric", ...(parts(pair[0]).y !== parts(pair[1]).y ? { year: "numeric" } : null) })} to ${short(pair[1])}`) : "") : current ? short(current) : "";
  const a = draft ? (hover && hover < draft ? hover : draft) : pair[0], b = draft ? (hover && hover > draft ? hover : draft) : pair[1];
  const cur = parts(at), names = dayNames(locale, weekStart, "narrow"), long = dayNames(locale, weekStart, "long");
  const same = (p) => today && pair[0] && p.range(today)[0] === pair[0] && p.range(today)[1] === pair[1];
  const panel = (
    <div role={inline ? "group" : "dialog"} aria-label={range ? "Choose a date range" : "Choose a date"} className={inline ? undefined : "pix-o-fade"} onKeyDown={(e) => { if (e.key === "Escape" && !inline) { e.preventDefault(); e.stopPropagation(); close(); } }}
      style={{ display: "flex", flexWrap: "wrap", width: "max-content", maxWidth: "min(94vw, 460px)", border: "1px solid var(--border-strong, #d4d4d8)", borderRadius: "var(--radius-lg, 6px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", overflow: "hidden",
        ...(inline ? null : { position: "absolute", top: "calc(100% + 6px)", [align === "end" ? "right" : "left"]: 0, zIndex: 50, boxShadow: "var(--shadow-lg, 0 10px 30px rgb(0 0 0 / 0.12))" }) }}>
      {list && list.length ? (
        <div role="group" aria-label="Quick choices" style={{ flex: "1 0 132px", display: "flex", flexDirection: "column", gap: 1, padding: 8, borderRight: "1px solid var(--border, #e4e4e7)" }}>
          {list.map((p) => { const on = same(p); return (
            <button key={p.label} type="button" aria-pressed={!!on} disabled={!today} onClick={() => { const r = p.range(today); setCurrent(range ? r : r[1]); setCursor(r[1]); close(); }} className="pix-dp-preset pix-o-focus"
              style={{ padding: "7px 9px", border: 0, borderRadius: "var(--radius-md, 4px)", background: on ? "var(--bg-muted, #f4f4f5)" : "transparent", textAlign: "left", color: "var(--fg1, #18181b)", font: `${on ? 600 : 400} 13px/1.3 ${pixSans}`, cursor: "pointer" }}>{p.label}</button>); })}
        </div>
      ) : null}
      <div style={{ padding: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <IconButton size="sm" tooltip={false} label="Previous month" iconPath="M15 6l-6 6 6 6" onClick={() => setCursor(addMonths(at, -1))} />
          <span aria-live="polite" style={{ font: `600 14px/1.4 ${pixSans}` }}>{fmt(at, locale, { month: "long", year: "numeric" })}</span>
          <IconButton size="sm" tooltip={false} label="Next month" iconPath="M9 6l6 6-6 6" onClick={() => setCursor(addMonths(at, 1))} />
        </div>
        <table ref={grid} role="grid" aria-label={fmt(at, locale, { month: "long", year: "numeric" })} onKeyDown={onKey} onPointerLeave={() => setHover(null)} style={{ borderCollapse: "collapse" }}>
          <thead><tr>{names.map((n, i) => <th key={i} scope="col" abbr={long[i]} style={{ width: 36, height: 28, font: `500 11px/1 ${pixSans}`, color: "var(--fg3, #6f6f7a)" }}>{n}</th>)}</tr></thead>
          <tbody>{monthGrid(at, weekStart).map((w) => (
            <tr key={w[0]}>{w.map((d) => {
              const out = parts(d).m !== cur.m, end = d === a || d === b, mid = range && a && b && d > a && d < b;
              return (
                <td key={d} role="gridcell" aria-selected={!!(end || mid)} style={{ padding: "1px 0", background: mid ? "var(--bg-muted, #f4f4f5)" : range && end && a !== b ? `linear-gradient(to ${d === a ? "right" : "left"}, transparent 50%, var(--bg-muted, #f4f4f5) 50%)` : undefined }}>
                  <button type="button" data-day={d} data-on={end || undefined} tabIndex={d === at ? 0 : -1} disabled={!!off(d)} onClick={() => choose(d)} onPointerEnter={() => draft && setHover(d)} aria-label={fmt(d, locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} aria-current={d === today ? "date" : undefined} className="pix-dp-day pix-o-focus"
                    style={{ position: "relative", width: 36, height: 34, padding: 0, border: 0, borderRadius: "var(--radius-lg, 6px)", background: end ? "var(--zinc-900, #18181b)" : "transparent", color: end ? "var(--fg-inverse, #fff)" : off(d) || out ? "var(--fg3, #6f6f7a)" : "var(--fg1, #18181b)", opacity: off(d) ? 0.4 : 1, font: `${end || d === today ? 600 : 400} 13px/1 ${pixSans}`, cursor: off(d) ? "not-allowed" : "pointer" }}>
                    {parts(d).d}{d === today ? <span aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: 4, width: 4, height: 4, marginLeft: -2, borderRadius: 999, background: "currentColor" }} /> : null}
                  </button>
                </td>
              );
            })}</tr>
          ))}</tbody>
        </table>
        {range ? <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 30, marginTop: 6, font: `400 12px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}><span role="status">{draft ? "Pick the last day" : shown || "Pick the first day"}</span>{pair[0] && !draft ? <Button size="sm" variant="ghost" onClick={() => setCurrent(null)}>Clear</Button> : null}</div> : null}
      </div>
    </div>
  );
  if (inline) return <div style={style}>{label ? <div style={{ marginBottom: 6, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}</div> : null}{panel}</div>;
  return (
    <div ref={host} style={{ position: "relative", fontFamily: pixSans, ...style }}>
      {label != null && label !== "" ? <label htmlFor={id} style={{ display: "block", marginBottom: 6, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}</label> : null}
      <button ref={trigger} id={id} type="button" disabled={disabled} onClick={() => { if (open) { close(); return; } setCursor(pair[1] || today); move.current = true; setOpen(true); }} aria-haspopup="dialog" aria-expanded={open} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? id + "-msg" : undefined} className="pix-o-focus"
        style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", minHeight: 38, boxSizing: "border-box", padding: "8px 11px", border: `1px solid ${error ? "var(--danger, #ef4444)" : disabled ? "var(--border-strong, #d4d4d8)" : "var(--border-field, #8b8b95)"}`, borderRadius: "var(--radius-md, 4px)", background: disabled ? "var(--bg-subtle, #fafafa)" : "var(--surface, #fff)", textAlign: "left", color: shown ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)", font: `400 14px/1.4 ${pixSans}`, whiteSpace: "nowrap", cursor: disabled ? "not-allowed" : "pointer" }}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}><path d="M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1zM4 10h16M8 3v4M16 3v4" /></svg>
        <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{shown || placeholder || (range ? "Choose dates" : "Choose a date")}</span>
      </button>
      {error || hint ? <div id={id + "-msg"} style={{ marginTop: 6, font: `${error ? 500 : 400} 12px/1.45 ${pixSans}`, color: error ? "var(--claim, #b91c1c)" : "var(--fg2, #52525b)" }}>{error || hint}</div> : null}
      {open ? panel : null}
    </div>
  );
}
