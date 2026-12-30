// The rules behind TaskList, with no React and no DOM: which section a task is in, how its due date reads, and what each change does to the list.
// Not exported from the package index.

export const SECTIONS = ["needs", "open", "suggested", "done"];
const SECTION_OF = { waiting: "needs", review: "needs", stopped: "needs", suggested: "suggested", done: "done" };
export const statusOf = (task) => task.status || "todo";
export const sectionOf = (task) => SECTION_OF[statusOf(task)] || "open";

/** Tasks by section. `held` keeps a task where it was for a moment after it is checked off. With `order: "due"` the soonest comes first and undated tasks last. */
export function groupTasks(tasks, { held = {}, order = "manual" } = {}) {
  const out = { needs: [], open: [], suggested: [], done: [] };
  tasks.forEach((t) => out[held[t.id] || sectionOf(t)].push(t));
  if (order === "due") for (const k of ["needs", "open", "suggested"]) out[k] = out[k].map((t, i) => [t, i]).sort(([a, i], [b, j]) => (a.due || "9999").localeCompare(b.due || "9999") || i - j).map(([t]) => t);
  // Finished work reads newest first. Tasks with no finish time keep their order, after the ones that have it.
  out.done = out.done.map((t, i) => [t, i]).sort(([a, i], [b, j]) => (b.doneAt || "").localeCompare(a.doneAt || "") || i - j).map(([t]) => t);
  return out;
}

const pad = (n) => String(n).padStart(2, "0");
/** A Date, or an ISO string, as local "YYYY-MM-DDTHH:MM". A string with no time zone is taken as it stands. */
export function localStamp(value) {
  if (typeof value === "string" && !/(Z|[+-]\d{2}:?\d{2})$/i.test(value)) return value.length > 10 ? value.slice(0, 16) : value + "T00:00";
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const dayNumber = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5;
const format = (s, locale, opts) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...opts }).format(new Date(s + ":00Z"));

/** A date in words, next to `now`: "Today", "Tomorrow, 3:00 PM", "Mon, Jan 4". With no `now` it is always the plain date. */
export function dayText(value, now, locale = "en-US", words = {}) {
  const at = localStamp(value);
  if (!at) return "";
  const today = now ? localStamp(now) : "";
  const away = today ? dayNumber(at) - dayNumber(today) : null;
  return away === 0 ? words.today || "Today" : away === 1 ? words.tomorrow || "Tomorrow" : away === -1 ? words.yesterday || "Yesterday"
    : format(at, locale, { ...(away !== null && away > 1 ? { weekday: "short" } : null), month: "short", day: "numeric", ...(today && at.slice(0, 4) !== today.slice(0, 4) && Math.abs(away) > 180 ? { year: "numeric" } : null) });
}

/** How a due date reads: its words, whether it has passed, and the full date for a tooltip. */
export function dueInfo(due, now, locale = "en-US", words = {}) {
  if (!due) return null;
  const at = localStamp(due), timed = String(due).length > 10;
  if (!at) return null;
  const today = now ? localStamp(now) : "";
  const time = timed ? format(at, locale, { hour: "numeric", minute: "2-digit" }) : "";
  const late = !!today && (timed ? at < today : at.slice(0, 10) < today.slice(0, 10));
  const day = dayText(at, now, locale, words);
  const text = time ? `${day}, ${time}` : day;
  const lower = [words.today || "Today", words.yesterday || "Yesterday"].includes(day);
  return {
    text: late ? (words.wasDue || ((t) => `Was due ${t}`))(lower ? text.charAt(0).toLowerCase() + text.slice(1) : text) : text,
    late, today: !!today && at.slice(0, 10) === today.slice(0, 10),
    full: format(at, locale, { weekday: "long", month: "long", day: "numeric", year: "numeric" }) + (time ? `, ${time}` : ""),
  };
}

let seq = 0;
export const newTaskId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `task-${Date.now().toString(36)}-${++seq}`);

/**
 * What a person's change does to the list: `{ tasks, change }`. `change.task` is the task after the change (before it, when the
 * task left the list), `change.previous` the task before, and `change.index` its place, so a change can be saved or taken back.
 */
export function changeTasks(tasks, type, target, patch) {
  const index = tasks.findIndex((t) => t.id === target.id);
  if (type === "add") { const task = { id: newTaskId(), status: "todo", ...target }; return { tasks: [...tasks, task], change: { type, task, index: tasks.length } }; }
  if (type === "undo") { // `patch` is the change being taken back
    const rest = tasks.filter((t) => t.id !== target.id);
    return { tasks: [...rest.slice(0, patch.index), patch.previous, ...rest.slice(patch.index)], change: { type, task: patch.previous, previous: index < 0 ? undefined : tasks[index], index: patch.index, undone: patch.type } };
  }
  if (index < 0) return null; // the app took it away in the meantime
  const previous = tasks[index];
  if (type === "delete" || type === "dismiss") return { tasks: tasks.filter((t) => t !== previous), change: { type, task: previous, previous, index } };
  const task = { ...previous, ...patch };
  if (type === "done") Object.assign(task, { status: "done", doneAt: new Date().toISOString() });
  if (type === "reopen") { Object.assign(task, { status: "todo" }); delete task.doneAt; delete task.statusText; }
  if (type === "accept") { Object.assign(task, { status: "todo" }); delete task.statusText; }
  if (type === "star") task.starred = !previous.starred;
  return { tasks: tasks.map((t) => (t === previous ? task : t)), change: { type, task, previous, index } };
}

/** A link the browser may follow, or nothing. Task data often comes from an agent, so a script address never becomes a link. */
export const safeHref = (href) => (typeof href === "string" && (/^(https?:|mailto:)/i.test(href.trim()) || /^[/#?.]/.test(href.trim())) ? href.trim() : undefined);
