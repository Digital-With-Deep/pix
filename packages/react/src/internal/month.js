// Calendar arithmetic on plain ISO dates ("2026-12-23"), so no time zone ever moves a day.
const pad = (n) => String(n).padStart(2, "0");
export const iso = (y, m, d) => { const t = new Date(Date.UTC(y, m, d)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; };
export const parts = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || "")); return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null; };
export const addDays = (s, n) => { const p = parts(s); return iso(p.y, p.m, p.d + n); };
export const addMonths = (s, n) => { const p = parts(s); const last = new Date(Date.UTC(p.y, p.m + n + 1, 0)).getUTCDate(); return iso(p.y, p.m + n, Math.min(p.d, last)); };
export const monthStart = (s) => { const p = parts(s); return iso(p.y, p.m, 1); };
export const weekday = (s) => { const p = parts(s); return new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay(); };
export const weekStartOf = (s, start = 0) => addDays(s, -((weekday(s) - start + 7) % 7));
export const localToday = () => { const d = new Date(); return iso(d.getFullYear(), d.getMonth(), d.getDate()); };
/** Six weeks of ISO dates covering the month `s` is in. */
export const monthGrid = (s, start = 0) => { const first = weekStartOf(monthStart(s), start); return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(first, w * 7 + d))); };
export const fmt = (s, locale, opts) => { const p = parts(s); if (!p) return ""; return new Intl.DateTimeFormat(locale || "en-US", { timeZone: "UTC", ...opts }).format(new Date(Date.UTC(p.y, p.m, p.d))); };
export const dayNames = (locale, start = 0, style = "short") => Array.from({ length: 7 }, (_, i) => fmt(addDays("2026-02-01", start + i), locale, { weekday: style })); // Feb 1, 2026 is a Sunday
