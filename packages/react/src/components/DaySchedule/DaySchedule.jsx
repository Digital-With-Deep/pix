import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, pixMono, srOnly } from "../../internal/basics.jsx";

const mins = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; };
const clock = (min, locale) => new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(new Date(min * 60000));
// "1:30–2:30 PM": AM or PM once when both ends share it, so the time fits a narrow block.
const range = (a, b, locale) => { const x = clock(a, locale), y = clock(b, locale), end = (/\s\D+$/.exec(y) || [""])[0]; return `${end && x.endsWith(end) ? x.slice(0, -end.length) : x}–${y}`; };
const HOUR = 36, MIN_BLOCK = 20;

/** The events that overlap a time, for a warning beside the form. Touching ends do not count. */
export function scheduleConflicts(events, start, end) {
  const s = mins(start), e = mins(end);
  if (s === null || e === null || e <= s) return [];
  return (events || []).filter((x) => { const a = mins(x.start), b = mins(x.end); return a !== null && b !== null && a < e && b > s; });
}

// Events that overlap share the width: each one gets the first free lane of its cluster.
function lanes(items) {
  const out = [];
  let cluster = [], until = -1;
  const close = () => { const n = Math.max(1, ...cluster.map((x) => x.lane + 1)); cluster.forEach((x) => { x.of = n; }); out.push(...cluster); cluster = []; };
  [...items].sort((a, b) => a.s - b.s || a.e - b.e).forEach((it) => {
    if (it.s >= until) { close(); until = -1; }
    let lane = 0;
    while (cluster.some((x) => x.lane === lane && x.until > it.s)) lane++;
    // A short event is drawn taller than it lasts, so it holds its lane for as long as it is drawn.
    const drawn = Math.max(it.e, it.s + (MIN_BLOCK / HOUR) * 60);
    cluster.push({ ...it, lane, until: drawn });
    until = Math.max(until, drawn);
  });
  close();
  return out;
}

/**
 * The part of a day around a proposed time: what is already on, and the new block among it.
 * A block that overlaps something is amber and says so in words.
 */
export function DaySchedule({ events = [], proposed, startHour, endHour, date, label, locale = "en-US", loading = false, style }) {
  if (loading) return <Skeleton width="100%" height={HOUR * 4} label="Loading schedule" style={style} />;
  const known = events.map((e, i) => ({ ...e, key: e.id || `e${i}`, s: mins(e.start), e: mins(e.end) })).filter((x) => x.s !== null && x.e !== null && x.e > x.s);
  const ps = proposed ? mins(proposed.start) : null, pe = proposed ? mins(proposed.end) : null;
  const block = ps !== null && pe !== null && pe > ps ? { ...proposed, key: "proposed", s: ps, e: pe, mine: true } : null;
  const clash = block ? scheduleConflicts(events, proposed.start, proposed.end) : [];
  // Without given hours, show an hour either side of the proposed time, or of the day's events.
  const around = block ? [block] : known;
  const from = Math.max(0, startHour !== undefined ? startHour : Math.floor(Math.min(...around.map((x) => x.s), 24 * 60) / 60) - 1);
  const to = Math.min(24, Math.max(from + 1, endHour !== undefined ? endHour : Math.ceil(Math.max(...around.map((x) => x.e), 0) / 60) + 1));
  const first = around.length || startHour !== undefined ? from : 9, last = around.length || endHour !== undefined ? to : 12;
  const top = (m) => ((m - first * 60) / 60) * HOUR;
  const shown = lanes([...known, ...(block ? [block] : [])].filter((x) => x.e > first * 60 && x.s < last * 60));
  const day = date && /^\d{4}-\d{2}-\d{2}/.test(date) ? new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(date.slice(0, 10) + "T00:00:00Z")) : null;
  const hours = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  return (
    <div style={{ fontFamily: pixSans, ...style }}>
      {day && <div style={{ marginBottom: 8, font: `600 12px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{day}</div>}
      <div style={{ position: "relative", height: (last - first) * HOUR, margin: "7px 0" }}>
        {hours.map((h) => (
          <div key={h} aria-hidden="true" style={{ position: "absolute", top: (h - first) * HOUR, left: 0, right: 0, display: "flex", alignItems: "center", gap: 8, height: 0 }}>
            <span style={{ width: 44, flexShrink: 0, textAlign: "right", font: `400 11px/1 ${pixMono}`, color: "var(--fg3, #6f6f7a)" }}>{new Intl.DateTimeFormat(locale, { hour: "numeric", timeZone: "UTC" }).format(new Date(h * 3600000))}</span>
            <span style={{ flex: 1, borderTop: "1px solid var(--divider, #f4f4f5)" }} />
          </div>
        ))}
        <ul aria-label={label || (day ? `Schedule for ${day}` : "Schedule")} style={{ position: "absolute", top: 0, bottom: 0, left: 52, right: 0, margin: 0, padding: 0, listStyle: "none", overflow: "hidden" }}>
          {shown.map((x) => {
            const a = Math.max(0, top(x.s)), height = Math.max(MIN_BLOCK, Math.min(top(x.e), (last - first) * HOUR) - a);
            const bad = x.mine && clash.length > 0;
            const look = bad ? { background: "var(--amber-50, #fffbeb)", border: "1px solid var(--fault, #b45309)", color: "var(--amber-800, #92400e)" }
              : x.mine ? { background: "var(--accent-bg, #ecfdf5)", border: "1px solid var(--accent-solid, #047857)", color: "var(--fg1, #18181b)" }
              : { background: "var(--bg-muted, #f4f4f5)", border: "1px solid transparent", color: "var(--fg2, #52525b)" };
            return (
              <li key={x.key} style={{ position: "absolute", top: a + 1, height: height - 2, left: `calc(${(x.lane / x.of) * 100}% + 2px)`, width: `calc(${100 / x.of}% - 4px)`, boxSizing: "border-box", padding: "2px 6px", overflow: "hidden", borderRadius: "var(--radius-md, 4px)", ...look }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0 8px", font: `${x.mine ? 600 : 500} 12px/16px ${pixSans}` }}>
                  {x.mine && <span style={srOnly}>Proposed: </span>}
                  <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.title}</span>
                  <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", font: `400 11px/16px ${pixSans}`, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{range(x.s, x.e, locale)}</span>
                  {bad && <span style={srOnly}>. Overlaps {clash.map((c) => c.title).join(", ")}</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
