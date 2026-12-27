import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ButtonGroup } from "../ButtonGroup/ButtonGroup.jsx";
import { IconButton } from "../IconButton/IconButton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, pixMono, useControllable } from "../../internal/basics.jsx";
import { useWidth } from "../../internal/chart.jsx";
import { addDays, addMonths, dayNames, fmt, localToday, monthGrid, parts, weekStartOf } from "../../internal/month.js";

const CSS = `.pix-cal-ev:hover{filter:brightness(.97)}.pix-cal-day:hover{background:var(--bg-muted,#f4f4f5)}`;
const TONES = {
  neutral: { bg: "var(--zinc-100, #f4f4f5)", ink: "var(--fg1, #18181b)", dot: "var(--zinc-500, #71717b)" },
  accent: { bg: "var(--accent-bg, #ecfdf5)", ink: "var(--accent-fg, #047857)", dot: "var(--accent, #10b981)" },
  info: { bg: "var(--blue-50, #eff6ff)", ink: "var(--blue-700, #1d4ed8)", dot: "var(--info, #3b82f6)" },
  warning: { bg: "var(--amber-50, #fffbeb)", ink: "var(--amber-700, #b45309)", dot: "var(--warning, #f59e0b)" },
  danger: { bg: "var(--red-50, #fef2f2)", ink: "var(--red-700, #b91c1c)", dot: "var(--danger, #ef4444)" },
  control: { bg: "var(--control-bg, #f5f3ff)", ink: "var(--control, #6d28d9)", dot: "var(--violet-500, #8b5cf6)" },
};
const BOT = "M12 4v2M7 7h10a2 2 0 012 2v7a2 2 0 01-2 2H7a2 2 0 01-2-2V9a2 2 0 012-2zM9.5 12v.5M14.5 12v.5";
const mins = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; };
const clock = (t, locale) => { const m = mins(t); return m == null ? "" : new Intl.DateTimeFormat(locale || "en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 0, 1, 0, m))).replace(":00", ""); };

function Event({ ev, locale, onClick, block, style }) {
  const t = TONES[ev.tone] || TONES.neutral;
  const said = `${ev.title}${ev.start ? `, ${clock(ev.start, locale)}${ev.end ? ` to ${clock(ev.end, locale)}` : ""}` : ", all day"}${ev.agent ? `, run by ${ev.agent}` : ""}`;
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); if (onClick) onClick(ev); }} aria-label={said} title={said} className="pix-cal-ev pix-o-focus"
      style={{ display: "flex", flexDirection: block ? "column" : "row", alignItems: block ? "flex-start" : "center", gap: block ? 1 : 5, width: "100%", minWidth: 0, boxSizing: "border-box", padding: block ? "4px 7px" : "2px 6px", border: 0, borderRadius: "var(--radius-md, 4px)", textAlign: "left", overflow: "hidden",
        background: t.bg, color: t.ink, font: `500 12px/1.4 ${pixSans}`, cursor: onClick ? "pointer" : "default", ...style }}>
      <span style={{ display: "flex", alignItems: "center", gap: 4, minWidth: 0, maxWidth: "100%" }}>
        {ev.agent ? <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}><path d={BOT} /></svg> : null}
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.title}</span>
      </span>
      {ev.start ? <span style={{ flexShrink: 0, marginLeft: block ? 0 : "auto", font: `400 11px/1.4 ${pixSans}` }}>{clock(ev.start, locale)}</span> : null}
    </button>
  );
}

/** A month or a week of events, for what agents are scheduled to run beside what people have on. Narrow screens get dots and a day list. */
export function Calendar({ events = [], view, defaultView = "month", onViewChange, date, defaultDate, onDateChange, selected, onSelectDay, onSelectEvent, today: todayProp, weekStart = 0, locale, startHour = 7, endHour = 19, maxPerDay = 3, actions, label = "Calendar", loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-cal-css", CSS); }, []);
  const [clientToday, setClientToday] = React.useState(null);
  React.useEffect(() => { if (!todayProp) setClientToday(localToday()); }, [todayProp]);
  const today = todayProp || clientToday;
  const [mode, setMode] = useControllable(view, defaultView, onViewChange);
  const [shownDate, setDate] = useControllable(date, defaultDate, onDateChange);
  const [pick, setPick] = useControllable(selected, undefined, onSelectDay);
  const [box, width] = useWidth(900);
  if (loading) return <Skeleton label="Loading calendar" style={style}><Skeleton width={180} height={20} /><Skeleton height={420} style={{ marginTop: 16 }} /></Skeleton>;
  // Until the browser's date is known, open on the first event, so server and client draw the same month.
  const at = shownDate || today || (events[0] && events[0].date) || "2026-01-01";
  const narrow = width < 640, month = mode !== "week", cur = parts(at);
  const on = (d) => events.filter((e) => (e.endDate ? d >= e.date && d <= e.endDate : e.date === d)).sort((a, b) => (mins(a.start) == null ? -1 : mins(a.start)) - (mins(b.start) == null ? -1 : mins(b.start)));
  const names = dayNames(locale, weekStart, narrow ? "narrow" : "short"), long = dayNames(locale, weekStart, "long");
  const move = (n) => setDate(month ? addMonths(at, n) : addDays(at, n * 7));
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStartOf(at, weekStart), i));
  const title = month ? fmt(at, locale, { month: "long", year: "numeric" }) : `${fmt(week[0], locale, { month: "short", day: "numeric" })} to ${fmt(week[6], locale, { month: "short", day: "numeric", year: "numeric" })}`;
  const edge = "1px solid var(--border, #e4e4e7)";
  const weeks = month ? monthGrid(at, weekStart).filter((w, i) => i < 4 || w.some((d) => parts(d).m === cur.m)) : [];
  const day = pick || (today && (month ? parts(today).m === cur.m && parts(today).y === cur.y : week.includes(today)) ? today : month ? at : week[0]);
  const num = (d, muted) => <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 24, height: 24, borderRadius: 999, background: d === today ? "var(--zinc-900, #18181b)" : "transparent", color: d === today ? "var(--fg-inverse, #fff)" : muted ? "var(--fg3, #6f6f7a)" : "var(--fg1, #18181b)", font: `${d === today ? 600 : 500} 12px/1 ${pixSans}` }}>{parts(d).d}</span>;
  const dayLabel = (d) => `${fmt(d, locale, { weekday: "long", month: "long", day: "numeric" })}${d === today ? ", today" : ""}, ${on(d).length || "no"} event${on(d).length === 1 ? "" : "s"}`;
  const hours = Array.from({ length: Math.max(1, endHour - startHour) }, (_, i) => startHour + i), HOUR = 52;
  const dayList = (
    <div style={{ padding: 14, borderTop: edge }}>
      <div style={{ marginBottom: 8, font: `600 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{fmt(day, locale, { weekday: "long", month: "long", day: "numeric" })}</div>
      {on(day).length ? <div style={{ display: "grid", gap: 6 }}>{on(day).map((e, i) => <Event key={e.id || i} ev={e} locale={locale} onClick={onSelectEvent} style={{ padding: "7px 10px" }} />)}</div> : <span style={{ font: `400 13px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>Nothing scheduled.</span>}
    </div>
  );
  // Side-by-side columns for events that overlap within one day.
  const lanes = (list) => { const out = []; let group = [], end = -1; const flush = () => { const n = Math.max(1, ...group.map((g) => g.lane + 1)); group.forEach((g) => out.push({ ...g, n })); group = []; };
    list.forEach((e) => { const a = mins(e.start), b = Math.max(a + 30, mins(e.end) || a + 30); if (a >= end && group.length) { flush(); end = -1; } let lane = 0; while (group.some((g) => g.lane === lane && g.b > a)) lane++; group.push({ e, a, b, lane }); end = Math.max(end, b); }); flush(); return out; };
  return (
    <section ref={box} aria-label={label} style={{ minWidth: 0, border: edge, borderRadius: "var(--radius-lg, 6px)", background: "var(--surface, #fff)", fontFamily: pixSans, overflow: "hidden", ...style }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: "10px 14px", borderBottom: edge }}>
        <h3 aria-live="polite" style={{ margin: 0, flex: "1 1 160px", font: `600 16px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{title}</h3>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
          <IconButton size="sm" tooltip={false} label={month ? "Previous month" : "Previous week"} iconPath="M15 6l-6 6 6 6" onClick={() => move(-1)} />
          <button type="button" onClick={() => { const d = today || localToday(); setDate(d); setPick(d); }} className="pix-cal-day pix-o-focus" style={{ height: 30, padding: "0 10px", border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg1, #18181b)", font: `500 13px/1 ${pixSans}`, cursor: "pointer" }}>Today</button>
          <IconButton size="sm" tooltip={false} label={month ? "Next month" : "Next week"} iconPath="M9 6l6 6-6 6" onClick={() => move(1)} />
        </span>
        <ButtonGroup size="sm" label="View" value={month ? "month" : "week"} onChange={(v) => setMode(v)} items={[{ value: "month", label: "Month" }, { value: "week", label: "Week" }]} />
        {actions}
      </div>
      {month ? (
        <>
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
            <thead><tr>{names.map((n, i) => <th key={i} scope="col" abbr={long[i]} style={{ padding: "7px 8px", textAlign: narrow ? "center" : "left", borderBottom: edge, font: `500 12px/1.3 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{n}</th>)}</tr></thead>
            <tbody>{weeks.map((w, wi) => (
              <tr key={w[0]}>{w.map((d, i) => {
                const evs = on(d), out = parts(d).m !== cur.m, more = evs.length - maxPerDay, chosen = d === day && (narrow || pick === d);
                return (
                  <td key={d} style={{ height: narrow ? 46 : 104, padding: narrow ? 2 : 5, verticalAlign: "top", borderTop: wi ? edge : 0, borderLeft: i ? edge : 0, background: out ? "var(--bg-subtle, #fafafa)" : chosen && !narrow ? "var(--bg-muted, #f4f4f5)" : undefined }}>
                    <button type="button" onClick={() => setPick(d)} aria-label={dayLabel(d)} aria-pressed={chosen} className="pix-cal-day pix-o-focus"
                      style={{ display: narrow ? "flex" : "inline-flex", flexDirection: "column", alignItems: "center", gap: 4, width: narrow ? "100%" : undefined, padding: narrow ? "4px 0" : 0, border: 0, borderRadius: narrow ? 6 : 999, background: narrow && chosen ? "var(--bg-muted, #f4f4f5)" : "transparent", cursor: "pointer" }}>
                      {num(d, out)}
                      {narrow ? <span aria-hidden="true" style={{ display: "flex", gap: 2, height: 5 }}>{evs.slice(0, 3).map((e, k) => <span key={k} style={{ width: 5, height: 5, borderRadius: 999, background: (TONES[e.tone] || TONES.neutral).dot }} />)}</span> : null}
                    </button>
                    {narrow ? null : <div style={{ display: "grid", gap: 2, marginTop: 4 }}>
                      {evs.slice(0, more > 0 ? maxPerDay - 1 : maxPerDay).map((e, k) => <Event key={e.id || k} ev={e} locale={locale} onClick={onSelectEvent} />)}
                      {more > 0 ? <button type="button" onClick={() => setPick(d)} className="pix-cal-day pix-o-focus" style={{ padding: "2px 6px", border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", textAlign: "left", color: "var(--fg2, #52525b)", font: `500 11px/1.4 ${pixSans}`, cursor: "pointer" }}>{more + 1} more</button> : null}
                    </div>}
                  </td>
                );
              })}</tr>
            ))}</tbody>
          </table>
          {narrow || pick ? dayList : null}
        </>
      ) : narrow ? (
        <>
          <div role="group" aria-label="Days" style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", padding: 4 }}>{week.map((d, i) => <button key={d} type="button" onClick={() => setPick(d)} aria-label={dayLabel(d)} aria-pressed={d === day} className="pix-cal-day pix-o-focus" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "6px 0", border: 0, borderRadius: "var(--radius-lg, 6px)", background: d === day ? "var(--bg-muted, #f4f4f5)" : "transparent", font: `500 11px/1.3 ${pixSans}`, color: "var(--fg2, #52525b)", cursor: "pointer" }}>{names[i]}{num(d)}</button>)}</div>
          {dayList}
        </>
      ) : (
        <div style={{ maxHeight: 520, overflow: "auto" }} tabIndex={0} role="group" aria-label={title} className="pix-o-focus">
          <div style={{ display: "grid", gridTemplateColumns: "52px repeat(7, minmax(0, 1fr))", position: "sticky", top: 0, zIndex: 2, background: "var(--surface, #fff)", borderBottom: edge }}>
            <span />
            {week.map((d, i) => <div key={d} style={{ minWidth: 0, padding: "7px 6px", borderLeft: edge }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, font: `500 12px/1.3 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{names[i]} {num(d)}</div>
              <div style={{ display: "grid", gap: 2, marginTop: 4 }}>{on(d).filter((e) => !e.start).map((e, k) => <Event key={e.id || k} ev={e} locale={locale} onClick={onSelectEvent} />)}</div></div>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "52px repeat(7, minmax(0, 1fr))", position: "relative" }}>
            <div aria-hidden="true">{hours.map((h) => <div key={h} style={{ height: HOUR, boxSizing: "border-box", paddingRight: 7, textAlign: "right", font: `400 11px/1 ${pixMono}`, color: "var(--fg3, #6f6f7a)" }}><span style={{ position: "relative", top: h === startHour ? 4 : -5 }}>{clock(`${h}:00`, locale)}</span></div>)}</div>
            {week.map((d) => (
              <div key={d} style={{ position: "relative", borderLeft: edge }}>
                {hours.map((h, i) => <div key={h} aria-hidden="true" style={{ height: HOUR, boxSizing: "border-box", borderTop: i ? "1px solid var(--divider, #f4f4f5)" : 0 }} />)}
                {lanes(on(d).filter((e) => e.start && mins(e.start) < endHour * 60 && Math.max(mins(e.start) + 30, mins(e.end) || 0) > startHour * 60)).map(({ e, a, b, lane, n }, k) => {
                  const top = (Math.max(a, startHour * 60) - startHour * 60) / 60 * HOUR, end = (Math.min(b, endHour * 60) - startHour * 60) / 60 * HOUR;
                  return <Event key={e.id || k} ev={e} locale={locale} onClick={onSelectEvent} block style={{ position: "absolute", top: top + 1, height: Math.max(22, end - top - 2), left: `calc(${(lane / n) * 100}% + 2px)`, width: `calc(${100 / n}% - 4px)` }} />;
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
