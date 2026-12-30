import * as React from "react";
import { Avatar } from "../Avatar/Avatar.jsx";
import { Button } from "../Button/Button.jsx";
import { DateField } from "../DateField/DateField.jsx";
import { EmptyState } from "../EmptyState/EmptyState.jsx";
import { IconButton } from "../IconButton/IconButton.jsx";
import { Select } from "../Select/Select.jsx";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Textarea } from "../Textarea/Textarea.jsx";
import { TextField } from "../TextField/TextField.jsx";
import { ensureBasicsStyle, ensureStyle, focusOutline, pixSans, refocus, srOnly, useControllable, usePixId } from "../../internal/basics.jsx";
import { SECTIONS, changeTasks, dayText, dueInfo, groupTasks, safeHref, statusOf } from "../../internal/tasks.js";
const { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } = React;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const CSS = `.pix-tl-mark{position:relative}.pix-tl-mark::after{content:"";position:absolute;inset:-7px}
.pix-tl-mark:focus-visible{outline:${focusOutline};outline-offset:2px}
.pix-tl-mark[aria-checked="false"]:hover{border-color:var(--accent-solid,#047857)}
.pix-tl-mark[aria-checked="false"] svg{opacity:0;transition:opacity 150ms}.pix-tl-mark[aria-checked="false"]:hover svg{opacity:1}
.pix-tl-title:hover,.pix-tl-add:hover{color:var(--accent-fg,#047857)}
.pix-tl-star{opacity:0;transition:opacity 150ms}.pix-tl-row:hover .pix-tl-star,.pix-tl-row:focus-within .pix-tl-star,.pix-tl-star[aria-pressed="true"]{opacity:1}
.pix-tl-spin{animation:pix-tl-spin 900ms linear infinite;transform-origin:50% 50%}@keyframes pix-tl-spin{to{transform:rotate(360deg)}}
.pix-tl-pop{animation:pix-tl-pop 240ms var(--ease,cubic-bezier(.4,0,.2,1))}@keyframes pix-tl-pop{0%{transform:scale(.8)}60%{transform:scale(1.12)}100%{transform:none}}
.pix-tl-found{border-radius:var(--radius-md,4px);animation:pix-tl-found 1600ms var(--ease,cubic-bezier(.4,0,.2,1)) both}@keyframes pix-tl-found{0%,60%{background:var(--accent-bg,#ecfdf5);box-shadow:0 0 0 8px var(--accent-bg,#ecfdf5)}}
@media (hover:none){.pix-tl-star{opacity:1}.pix-tl-mark::after{inset:-11px}.pix-tl-buttons button{min-height:40px}}
@media (prefers-reduced-motion:reduce){.pix-tl-spin,.pix-tl-pop{animation:none}.pix-tl-found{animation:none;background:var(--accent-bg,#ecfdf5);box-shadow:0 0 0 8px var(--accent-bg,#ecfdf5)}}`;

const LABELS = {
  add: "Add a task", addSubmit: "Add task", save: "Save", cancel: "Cancel", edit: "Edit", delete: "Delete", undo: "Undo", close: "Close",
  taskTitle: "Task", notes: "Notes", due: "Due", assignee: "Who does it", titleMissing: "Say what needs doing.",
  needs: "Needs you", open: "To do", suggested: "Suggested", done: "Completed",
  accept: "Add to my list", dismiss: "Dismiss", confirm: "Mark done", sendBack: "Send back", missing: "What is missing?", stop: "Stop", retry: "Try again",
  star: (title) => `Star "${title}"`, unstar: (title) => `Remove the star from "${title}"`,
  waiting: (who) => `${who || "The agent"} asks`, review: (who) => `${who || "The agent"} says it is done`, stopped: (who) => (who ? `${who} stopped` : "Stopped"),
  working: (who) => (who ? `${who} is working on it` : "In progress"), queued: (who) => `${who} has not started`,
  suggestedBy: (who) => (who ? `${who} suggests this` : "Suggested"), addedBy: (who) => `Added by ${who}`, from: "From", you: "You",
  markDone: (title) => `Mark "${title}" done`, doneOn: (day) => `Done ${day}`,
  didDone: (title) => `"${title}" is done.`, didDelete: (title) => `"${title}" is deleted.`, didDismiss: (title) => `"${title}" is dismissed.`,
  didAdd: (title) => `"${title}" is on the list.`, didReopen: (title) => `"${title}" is back on the list.`, didUndo: "Taken back.",
  failed: "That did not go through. Try again.", emptyTitle: "No tasks yet", emptyBody: "Add the first one.", emptyAgents: "Add the first one, or give one to an agent.", clearTitle: "All clear", clearBody: "Everything on this list is done.",
};
const BOT = "M12 8V4m-6 4h12a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8a2 2 0 012-2zM9 13v2M15 13v2";
const STAR = "M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z";
const HOLD = 650; // a checked task stays in place this long, so the check is seen
const COMMANDS = new Set(["action", "sendBack", "retry", "stop"]);
const FOUND = 1600; // a task opened from outside is marked this long

const font = (size, weight = 400, line = 1.5) => `${weight} ${size}px/${line} ${pixSans}`;
const bareButton = { margin: 0, padding: 0, border: 0, background: "none", textAlign: "left", cursor: "pointer", borderRadius: "var(--radius-sm, 2px)" };
const Quiet = ({ style, ...p }) => <button type="button" className="pix-o-focus" {...p} style={{ ...bareButton, font: font(13, 500), color: "var(--fg2, #52525b)", textDecoration: "underline", textUnderlineOffset: 3, ...style }} />;

/** The minute, for "Today" and for what is late. Null on the server and in the first render, so both draw the same plain dates. */
function useNow(given) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    if (given !== undefined) return undefined;
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, [given]);
  return given !== undefined ? given : now;
}

/** Runs an agent command. The button is busy until the app's promise settles; a rejection is said in words. */
function useCommand() {
  const [state, setState] = useState({ busy: null, failed: false });
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const run = async (name, fn) => {
    if (state.busy) return;
    setState({ busy: name, failed: false });
    let failed = false;
    try { await fn(); } catch (e) { failed = true; }
    if (alive.current) setState({ busy: null, failed });
  };
  return [state, run];
}

function Mark({ status, title, onToggle, justDone, labelledBy }) {
  const box = { width: 18, height: 18, boxSizing: "border-box", borderRadius: 999, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", marginTop: 2 };
  if (status === "working") {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ ...box, display: "block" }}>
        <circle cx="9" cy="9" r="7.75" fill="none" stroke="var(--border, #e4e4e7)" strokeWidth="1.75" />
        <circle className="pix-tl-spin" cx="9" cy="9" r="7.75" fill="none" stroke="var(--fg1, #18181b)" strokeWidth="1.75" strokeLinecap="round" strokeDasharray="14 60" />
      </svg>
    );
  }
  if (status === "suggested" || !onToggle) {
    const done = status === "done";
    return (
      <span aria-hidden="true" style={{ ...box, border: `1.5px ${status === "suggested" ? "dashed" : "solid"} ${done ? "var(--accent-solid, #047857)" : "var(--border-field, #8b8b95)"}`, background: done ? "var(--accent-solid, #047857)" : "transparent", color: done ? "var(--on-accent, #fff)" : "var(--fg3, #6f6f7a)" }}>
        {status === "suggested" && <svg viewBox="0 0 18 18" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 4v10M4 9h10" /></svg>}
        {done && <Check />}
      </span>
    );
  }
  const on = status === "done";
  return (
    <button type="button" role="checkbox" aria-checked={on} aria-labelledby={labelledBy} title={on ? undefined : title} onClick={onToggle}
      className={"pix-tl-mark" + (justDone ? " pix-tl-pop" : "")} data-pix-task-mark=""
      style={{ ...box, padding: 0, border: `1.5px solid ${on ? "var(--accent-solid, #047857)" : "var(--border-field, #8b8b95)"}`, background: on ? "var(--accent-solid, #047857)" : "var(--surface, #fff)", color: on ? "var(--on-accent, #fff)" : "var(--accent-solid, #047857)", cursor: "pointer", transition: "background 150ms, border-color 150ms" }}>
      <Check />
    </button>
  );
}
const Check = () => <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M5 9.4l2.6 2.6L13 6.4" /></svg>;

const Face = ({ who }) => <Avatar size="xs" square={who.agent} tone={who.agent ? "accent" : "neutral"} src={who.src} name={who.name} iconPath={who.agent ? BOT : undefined} style={{ flexShrink: 0 }} />;

function TaskForm({ task, people, labels, submitLabel, onSubmit, onCancel, defaultAssignee }) {
  const id = usePixId("pix-tf-");
  // As the form opened. An agent may change the task while it is open, and those changes are not the person's.
  const [start] = useState(() => ({ title: task ? task.title : "", notes: (task && task.notes) || "", due: (task && task.due) || "", assignee: (task ? task.assignee : defaultAssignee) || "" }));
  const [v, setV] = useState(start);
  const [error, setError] = useState(null);
  const form = useRef(null);
  const title = () => form.current && form.current.querySelector("input");
  useEffect(() => { refocus(title()); }, []);
  const put = (name) => (value) => { setV((x) => ({ ...x, [name]: value })); if (name === "title") setError(null); };
  const submit = (e) => {
    e.preventDefault();
    if (!v.title.trim()) { setError(labels.titleMissing); refocus(title()); return; }
    // Only what the person changed, so an agent's update that arrived while the form was open is kept.
    const patch = {};
    for (const k of Object.keys(start)) { const to = v[k].trim() || undefined; if (!task ? to : to !== (start[k].trim() || undefined)) patch[k] = to; }
    onSubmit(patch);
    if (!task) { setV({ ...start, assignee: v.assignee }); refocus(title()); }
  };
  const timed = v.due.length > 10;
  return (
    <form ref={form} onSubmit={submit} noValidate style={{ display: "grid", gap: 12, flex: 1, minWidth: 0 }}
      onKeyDown={(e) => { if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); e.stopPropagation(); onCancel(); } }}>
      <TextField label={labels.taskTitle} value={v.title} onChange={put("title")} error={error} required autoComplete="off" />
      <Textarea label={labels.notes} value={v.notes} onChange={put("notes")} rows={2} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <DateField label={labels.due} type={timed ? "datetime" : "date"} value={v.due} onChange={put("due")} style={{ flex: "1 1 160px", minWidth: 0 }} />
        {people.length > 1 && (
          <div style={{ flex: "1 1 160px", minWidth: 0 }}>
            <span aria-hidden="true" id={id + "-who"} style={{ display: "block", marginBottom: 6, font: font(13, 500, 1.4), color: "var(--fg1, #18181b)" }}>{labels.assignee}</span>
            <Select aria-label={labels.assignee} searchable={people.length > 6} value={v.assignee || (people.find((p) => p.me) || {}).id || null} onChange={put("assignee")}
              options={people.map((p) => ({ value: p.id, label: p.me ? labels.you : p.name, icon: <Face who={p} /> }))} />
          </div>
        )}
      </div>
      <div className="pix-tl-buttons" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Button type="submit" size="sm">{submitLabel}</Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>{labels.cancel}</Button>
      </div>
    </form>
  );
}

function TaskRow({ task, first, ctx, justDone }) {
  const { labels, now, locale, who, may, stars, renderDetails, change } = ctx;
  const status = statusOf(task), id = usePixId("pix-tk-");
  const open = !!ctx.opened[task.id], setOpen = (on) => ctx.setOpened(task.id, on);
  const [editing, setEditingState] = useState(false);
  // An open form keeps its row where it is, so an agent that moves on does not close it under the person's hands.
  const setEditing = (on) => { setEditingState(on); ctx.hold(task.id, on); };
  const [returning, setReturning] = useState(false);
  const [message, setMessage] = useState("");
  const [command, run] = useCommand();
  const row = useRef(null), wantFocus = useRef(null);
  useEffect(() => { setReturning(false); setMessage(""); }, [status]);
  useIsoLayoutEffect(() => {
    if (!wantFocus.current || !row.current) return;
    refocus(row.current.querySelector(wantFocus.current));
    wantFocus.current = null;
  });

  const owner = who(task.assignee), author = who(task.addedBy), done = status === "done";
  const due = !done ? dueInfo(task.due, now, locale, labels) : null;
  // Who the state is about: the one doing it, or the agent that added it when it is on the person's own list.
  const actor = status === "suggested" ? author : owner && !owner.me ? owner : (status === "waiting" || status === "review") && author && !author.me ? author : null;
  const agentName = actor && actor.name;
  const said = {
    waiting: [labels.waiting(agentName), "var(--fault, #b45309)"], review: [labels.review(agentName), "var(--fault, #b45309)"], stopped: [labels.stopped(agentName), "var(--claim, #b91c1c)"],
    working: [labels.working(agentName), "var(--fg1, #18181b)"], suggested: [labels.suggestedBy(agentName), "var(--fg1, #18181b)"],
    todo: owner && owner.agent ? [labels.queued(owner.name), "var(--fg2, #52525b)"] : null,
  }[status];
  const details = renderDetails ? renderDetails(task) : null;
  const link = task.source && safeHref(task.source.href);

  const buttons = [];
  if (status === "suggested" && may(task, "accept")) buttons.push(["accept", "outline", () => change("accept", task)]);
  if (status === "suggested" && may(task, "dismiss")) buttons.push(["dismiss", "ghost", () => change("dismiss", task)]);
  if (status === "waiting" && task.action && ctx.onAction && may(task, "action")) buttons.push(["action", "outline", () => run("action", () => ctx.onAction(task))]);
  if (status === "review" && may(task, "done")) buttons.push(["confirm", "outline", () => change("done", task)]);
  if (status === "review" && ctx.onSendBack && may(task, "sendBack")) buttons.push(["sendBack", "ghost", () => { setReturning(true); wantFocus.current = "textarea"; }]);
  if (status === "stopped" && ctx.onRetry && may(task, "retry")) buttons.push(["retry", "outline", () => run("retry", () => ctx.onRetry(task))]);
  if (status === "working" && ctx.onStop && may(task, "stop")) buttons.push(["stop", "ghost", () => run("stop", () => ctx.onStop(task))]);

  const meta = [];
  if (due) meta.push(<span key="due" title={due.full} style={{ padding: "2px 8px", borderRadius: "var(--radius-md, 4px)", font: font(12, 500, 1.4), background: due.late ? "var(--red-50, #fef2f2)" : "var(--bg-muted, #f4f4f5)", color: due.late ? "var(--red-700, #b91c1c)" : due.today ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)" }}>{due.text}</span>);
  if (done && task.doneAt) { const day = dayText(task.doneAt, now, locale, labels); meta.push(<span key="done">{labels.doneOn(/\d/.test(day) ? day : day.toLowerCase())}</span>); }
  if (owner && !owner.me && (done || !said)) meta.push(<span key="who" style={{ display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}><Face who={owner} />{owner.name}</span>);
  if (author && !author.me && !(said && actor === author) && !done) meta.push(<span key="by">{labels.addedBy(author.name)}</span>);
  if (task.source) meta.push(<span key="from" style={{ minWidth: 0, overflowWrap: "anywhere" }}>{labels.from} {link ? <a href={link} className="pix-o-focus" style={{ color: "var(--fg2, #52525b)", textDecoration: "underline", textUnderlineOffset: 3 }}>{task.source.label}</a> : task.source.label}</span>);

  const wrap = { display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 0", borderTop: first ? 0 : "1px solid var(--divider, #f4f4f5)" };
  if (editing) {
    const stopEditing = () => { setEditing(false); wantFocus.current = ".pix-tl-title"; };
    return (
      <li ref={row} data-pix-task={task.id} style={wrap}>
        <TaskForm task={task} people={ctx.people} labels={labels} submitLabel={labels.save} onCancel={stopEditing}
          onSubmit={(patch) => { if (Object.keys(patch).length) change("edit", task, patch); stopEditing(); }} />
      </li>
    );
  }
  const canEdit = !done && may(task, "edit"), canDelete = may(task, "delete");
  const canOpen = !!(task.notes || details || canEdit || canDelete);
  const titleStyle = { font: font(14, done ? 400 : 500, 1.45), color: done ? "var(--fg3, #6f6f7a)" : "var(--fg1, #18181b)", textDecoration: done ? "line-through" : "none", overflowWrap: "anywhere" };
  return (
    <li ref={row} className={"pix-tl-row" + (ctx.found === task.id ? " pix-tl-found" : "")} data-pix-task={task.id} data-status={status} style={wrap}>
      <Mark status={status} justDone={justDone} labelledBy={id + "-t"} title={labels.markDone(task.title)} onToggle={status === "suggested" || !may(task, done ? "reopen" : "done") ? undefined : () => change(done ? "reopen" : "done", task)} />
      <div style={{ flex: 1, minWidth: 0 }}>
        {canOpen
          ? <button type="button" id={id + "-t"} className="pix-tl-title pix-o-focus" aria-expanded={open} aria-controls={open ? id + "-d" : undefined} onClick={() => setOpen(!open)} style={{ ...bareButton, display: "block", width: "100%", transition: "color 150ms", ...titleStyle }}>{task.title}</button>
          : <span id={id + "-t"} style={{ display: "block", ...titleStyle }}>{task.title}</span>}
        {task.notes && (!done || open) && <div style={{ marginTop: 2, font: font(13), color: "var(--fg2, #52525b)", overflowWrap: "anywhere", ...(open ? { whiteSpace: "pre-wrap" } : { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }) }}>{task.notes}</div>}
        {said && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 6 }}>
            {actor && <Face who={actor} />}
            <span style={{ minWidth: 0, font: font(13), color: "var(--fg1, #18181b)", overflowWrap: "anywhere" }}>
              <span style={{ fontWeight: status === "todo" ? 400 : 600, color: said[1] }}>{said[0]}{task.statusText ? ":" : ""}</span>{task.statusText ? <> {task.statusText}</> : null}
            </span>
          </div>
        )}
        {!said && task.statusText && !done && <div style={{ marginTop: 4, font: font(13), color: "var(--fg2, #52525b)", overflowWrap: "anywhere" }}>{task.statusText}</div>}
        {meta.length > 0 && <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 12px", marginTop: 8, font: font(12), color: "var(--fg3, #6f6f7a)" }}>{meta}</div>}
        {buttons.length > 0 && !returning && (
          <div className="pix-tl-buttons" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
            {buttons.map(([name, variant, onClick], i) => (
              <Button key={name} size="sm" variant={variant} loading={command.busy === name} disabled={!!command.busy && command.busy !== name} onClick={onClick} data-pix-task-act={name} aria-describedby={id + "-t"} style={variant === "ghost" && i === 0 ? { marginLeft: -11 } : undefined}>{name === "action" ? task.action : labels[name]}</Button>
            ))}
          </div>
        )}
        {returning && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (!message.trim()) { refocus(row.current.querySelector("textarea")); return; } run("sendBack", () => ctx.onSendBack(task, message.trim())); }}
            onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setReturning(false); wantFocus.current = '[data-pix-task-act="sendBack"]'; } }}
            style={{ display: "grid", gap: 8, marginTop: 10 }}>
            <Textarea label={labels.missing} value={message} onChange={setMessage} rows={2} />
            <div className="pix-tl-buttons" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <Button type="submit" size="sm" variant="outline" loading={command.busy === "sendBack"}>{labels.sendBack}</Button>
              <Button size="sm" variant="ghost" onClick={() => { setReturning(false); wantFocus.current = '[data-pix-task-act="sendBack"]'; }}>{labels.cancel}</Button>
            </div>
          </form>
        )}
        {command.failed && <div role="alert" style={{ marginTop: 6, font: font(13, 500), color: "var(--claim, #b91c1c)" }}>{labels.failed}</div>}
        {open && canOpen && (
          <div id={id + "-d"}>
            {details != null && details !== false && <div style={{ marginTop: 12 }}>{details}</div>}
            {(canEdit || canDelete) && (
              <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
                {canEdit && <Quiet onClick={() => setEditing(true)}>{labels.edit}</Quiet>}
                {canDelete && <Quiet onClick={() => change("delete", task)}>{labels.delete}</Quiet>}
              </div>
            )}
          </div>
        )}
      </div>
      {stars && !done && status !== "suggested" && (!may(task, "star")
        ? task.starred && <span role="img" aria-label="Starred" style={{ display: "inline-flex", padding: 4, color: "var(--fg1, #18181b)" }}><StarGlyph on /></span>
        : <IconButton className="pix-tl-star" size="xs" tooltip={false} label={task.starred ? labels.unstar(task.title) : labels.star(task.title)} pressed={!!task.starred} onClick={() => change("star", task)}
          style={{ marginTop: -1, background: "transparent", color: task.starred ? "var(--fg1, #18181b)" : "var(--fg-muted, #8b8b95)" }}><StarGlyph on={task.starred} /></IconButton>)}
    </li>
  );
}
const StarGlyph = ({ on }) => <svg viewBox="0 0 24 24" width="16" height="16" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={STAR} /></svg>;

function TaskListBase({ handle, tasks: tasksProp, defaultTasks = [], onChange, people = [], title = "Tasks", description, headerAction, headingLevel = 3, order = "manual", now: nowProp, locale = "en-US",
  onAction, onSendBack, onRetry, onStop, renderDetails, canAdd = true, allow, openId, defaultAssignee, readOnly = false, stars = true, defaultCompletedOpen = false, empty, bare = false, labels: labelsProp, style }) {
  useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-tasklist-css", CSS); }, []);
  const labels = { ...LABELS, ...labelsProp };
  const uid = usePixId("pix-tl-");
  const [tasks, setTasks] = useControllable(tasksProp, defaultTasks, onChange);
  const now = useNow(nowProp);
  const [held, setHeld] = useState({});
  const [adding, setAdding] = useState(false);
  const [showDone, setShowDone] = useState(defaultCompletedOpen);
  const [last, setLast] = useState(null); // the change that Undo takes back
  const [said, setSaid] = useState("");
  const [opened, setOpenedState] = useState({});
  const [found, setFound] = useState(null); // `{ id }` of the task that was opened from outside
  const root = useRef(null), focusNext = useRef(null), goTo = useRef(null), followed = useRef(null), timers = useRef(new Set()), latest = useRef(tasks);
  latest.current = tasks;
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const who = (id) => { if (!id) return null; const p = people.find((x) => x.id === id); return p ? { ...p, agent: p.kind === "agent", name: p.me ? labels.you : p.name } : { id, name: String(id), agent: false }; };
  const groups = groupTasks(tasks, { held, order });

  const rowOf = (id) => root.current && Array.from(root.current.querySelectorAll("[data-pix-task]")).find((el) => el.getAttribute("data-pix-task") === String(id));
  /** The task to land on when this one leaves: the next with a check, or the one before. */
  const neighbor = (id) => {
    const rows = root.current ? Array.from(root.current.querySelectorAll("[data-pix-task]")).filter((el) => el.querySelector("[data-pix-task-mark]")) : [];
    const at = rows.findIndex((el) => el.getAttribute("data-pix-task") === String(id));
    const to = at < 0 ? null : rows[at + 1] || rows[at - 1];
    return to ? to.getAttribute("data-pix-task") : null;
  };
  // A row that moves or leaves takes the keyboard focus with it, so it is put back on that task, on the next one, or on Undo.
  const had = root.current && root.current.contains(document.activeElement) && document.activeElement.closest("[data-pix-task]");
  const hadTask = had ? had.getAttribute("data-pix-task") : null;
  useIsoLayoutEffect(() => {
    const there = goTo.current !== null && rowOf(goTo.current);
    if (there) {
      goTo.current = focusNext.current = null;
      const to = there.querySelector(".pix-tl-title") || there.querySelector("input");
      if (!to) there.tabIndex = -1; // a task with nothing to open still takes the focus, so it is read out
      refocus(to || there);
      if (there.scrollIntoView) there.scrollIntoView({ block: "center", behavior: window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      return;
    }
    const want = focusNext.current || (hadTask !== null && document.activeElement === document.body && rowOf(hadTask) ? { task: hadTask } : null);
    if (!want) return;
    focusNext.current = null;
    const row = want.task != null && rowOf(want.task);
    const find = (el, q) => el && el.querySelector(q);
    refocus(find(row, "[data-pix-task-mark]") || find(row, "button") || ["[data-pix-task-undo]", ".pix-tl-add", "[data-pix-task-mark]", "button"].map((q) => find(root.current, q)).find(Boolean));
  });

  const change = (type, task, patch) => {
    const out = changeTasks(latest.current, type, task, patch);
    if (!out) return;
    const id = task.id;
    if (type === "done" || type === "reopen") {
      const from = SECTIONS.find((s) => groups[s].some((t) => t.id === id));
      const at = rowOf(id);
      if (at && at.contains(document.activeElement)) focusNext.current = { task: id }; // the button that was pressed may be gone
      setHeld((h) => ({ ...h, [id]: from }));
      const t = setTimeout(() => {
        timers.current.delete(t);
        const row = rowOf(id);
        if (row && row.contains(document.activeElement)) focusNext.current = { task: neighbor(id) };
        setHeld((h) => { const { [id]: gone, ...rest } = h; return rest; });
      }, HOLD);
      timers.current.add(t);
    }
    if (type === "delete" || type === "dismiss") focusNext.current = { task: null };
    if (type === "accept" || type === "undo") focusNext.current = { task: id };
    latest.current = out.tasks;
    setTasks(out.tasks, out.change);
    const text = { done: labels.didDone, delete: labels.didDelete, dismiss: labels.didDismiss, add: labels.didAdd, accept: labels.didAdd, reopen: labels.didReopen }[type];
    if (text) setSaid(text(out.change.task.title)); else if (type === "undo") setSaid(labels.didUndo);
    setLast(type === "done" || type === "delete" || type === "dismiss" ? { ...out.change, text: text(out.change.task.title) } : null);
    if (type === "undo") setHeld((h) => { const { [id]: gone, ...rest } = h; return rest; });
  };

  const setOpened = (id, on) => setOpenedState((o) => { const { [id]: was, ...rest } = o; return on ? { ...rest, [id]: true } : rest; });
  /** Opens a task, brings it into view and puts the focus on it. False when it is not in the list. */
  const openTask = (id) => {
    const task = latest.current.find((t) => String(t.id) === String(id));
    if (!task) return false;
    goTo.current = task.id;
    setOpened(task.id, true);
    if (statusOf(task) === "done") setShowDone(true);
    setFound({ id: task.id });
    return true;
  };
  useEffect(() => {
    if (!found) return undefined;
    const t = setTimeout(() => setFound(null), FOUND);
    return () => clearTimeout(t);
  }, [found]);
  useImperativeHandle(handle, () => ({ open: openTask }));
  // `openId` opens a task once each time it changes, as soon as that task is in the list.
  const arrived = openId != null && tasks.some((t) => String(t.id) === String(openId));
  useEffect(() => {
    if (openId == null) followed.current = null;
    else if (arrived && followed.current !== openId) { followed.current = openId; openTask(openId); }
  }, [openId, arrived]);

  // The person's own changes also stop at `readOnly`; commands to an agent do not.
  const may = (task, action) => !(readOnly && !COMMANDS.has(action)) && (!allow || allow(task, action) !== false);
  const hold = (id, on) => setHeld((h) => { const { [id]: was, ...rest } = h; return on ? { ...rest, [id]: SECTIONS.find((s) => groups[s].some((t) => t.id === id)) } : rest; });
  const ctx = { hold, opened, setOpened, found: found && found.id, may, labels, now, locale, who, people, stars, renderDetails, change, onAction, onSendBack, onRetry, onStop };
  const showAdd = canAdd && !readOnly;
  const live = groups.needs.length + groups.open.length + groups.suggested.length;
  const headed = groups.needs.length > 0 || groups.suggested.length > 0;
  const pad = bare ? 0 : 16;
  const Heading = `h${Math.min(6, Math.max(2, headingLevel | 0 || 3))}`, Sub = `h${Math.min(6, Math.max(3, (headingLevel | 0 || 3) + 1))}`;
  const list = (key) => (
    <ul aria-labelledby={headed || key === "done" ? `${uid}-${key}` : undefined} aria-label={headed || key === "done" ? undefined : labels[key]} style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {groups[key].map((t, i) => <TaskRow key={t.id} task={t} first={i === 0} ctx={ctx} justDone={held[t.id] !== undefined && statusOf(t) === "done"} />)}
    </ul>
  );
  const sub = { margin: 0, font: font(12, 600, 1.4), letterSpacing: "normal", color: "var(--fg3, #6f6f7a)" };
  const count = (n) => <span style={{ marginLeft: 6, fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>{n}</span>;

  return (
    <section ref={root} aria-labelledby={title != null ? uid + "-h" : undefined} aria-label={title != null ? undefined : labels.open}
      style={{ ...(bare ? null : { background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))" }), boxSizing: "border-box", width: "100%", fontFamily: pixSans, color: "var(--fg1, #18181b)", ...style }}>
      {(title != null || description != null || headerAction) && (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: bare ? "0 0 8px" : "16px 16px 8px" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {title != null && <Heading id={uid + "-h"} style={{ margin: 0, font: font(16, 600, 1.35), letterSpacing: "normal", color: "var(--fg1, #18181b)" }}>{title}</Heading>}
            {description != null && <p style={{ margin: "2px 0 0", font: font(13), color: "var(--fg2, #52525b)" }}>{description}</p>}
          </div>
          {headerAction && <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 8 }}>{headerAction}</div>}
        </div>
      )}
      {showAdd && (
        <div style={{ padding: `4px ${pad}px ${adding ? 16 : 8}px` }}>
          {adding
            ? <TaskForm people={people} labels={labels} submitLabel={labels.addSubmit} defaultAssignee={defaultAssignee} onSubmit={(patch) => change("add", patch)} onCancel={() => { setAdding(false); focusNext.current = { task: null }; setLast(null); }} />
            : <button type="button" className="pix-tl-add pix-o-focus" onClick={() => setAdding(true)} style={{ ...bareButton, display: "flex", alignItems: "center", gap: 12, minHeight: 32, font: font(14, 500, 1.45), color: "var(--fg2, #52525b)", transition: "color 150ms" }}>
              <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="M9 3.5v11M3.5 9h11" /></svg>{labels.add}
            </button>}
        </div>
      )}
      {["needs", "open", "suggested"].map((key) => groups[key].length > 0 && (
        <div key={key} style={{ padding: `0 ${pad}px`, borderTop: "1px solid var(--divider, #f4f4f5)" }}>
          {headed && <Sub id={`${uid}-${key}`} style={{ ...sub, paddingTop: 14, color: key === "needs" ? "var(--fault, #b45309)" : sub.color }}>{labels[key]}{count(groups[key].length)}</Sub>}
          {list(key)}
        </div>
      ))}
      {live === 0 && !adding && (
        <div style={{ borderTop: "1px solid var(--divider, #f4f4f5)" }}>
          {empty !== undefined && !groups.done.length ? empty : <EmptyState compact bordered={false} icon={groups.done.length ? "check" : "inbox"} title={groups.done.length ? labels.clearTitle : labels.emptyTitle} body={groups.done.length ? labels.clearBody : showAdd ? (people.some((p) => p.kind === "agent") ? labels.emptyAgents : labels.emptyBody) : undefined} style={{ padding: `16px ${pad}px` }} />}
        </div>
      )}
      {last && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: `8px ${pad}px`, borderTop: "1px solid var(--divider, #f4f4f5)", background: bare ? undefined : "var(--bg-subtle, #fafafa)", font: font(13), color: "var(--fg2, #52525b)" }}>
          <span style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{last.text}</span>
          {(last.type !== "done" || may(last.task, "reopen")) && <Quiet data-pix-task-undo="" onClick={() => change("undo", last.task, last)}>{labels.undo}</Quiet>}
          <IconButton size="xs" tooltip={false} label={labels.close} iconPath="M6 6l12 12M18 6L6 18" onClick={() => { setLast(null); focusNext.current = { task: null }; }} />
        </div>
      )}
      {groups.done.length > 0 && (
        <div style={{ padding: `0 ${pad}px`, borderTop: "1px solid var(--divider, #f4f4f5)" }}>
          <Sub style={sub}>
            <button type="button" id={uid + "-done"} className="pix-o-focus" aria-expanded={showDone} aria-controls={uid + "-donelist"} onClick={() => setShowDone(!showDone)}
              style={{ ...bareButton, display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 44, font: "inherit", color: "inherit" }}>
              <svg viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ transform: showDone ? "rotate(90deg)" : "none", transition: "transform 150ms" }}><path d="M7 5l4 4-4 4" /></svg>
              <span>{labels.done}{count(groups.done.length)}</span>
            </button>
          </Sub>
          <div id={uid + "-donelist"} hidden={!showDone}>{showDone && list("done")}</div>
        </div>
      )}
      <div role="status" style={srOnly}>{said}</div>
    </section>
  );
}

/**
 * A task list that people and agents share. What waits on a person comes first, an agent's work says who is doing it, and an agent's
 * "done" stays open until a person checks it. With `loading`, renders a skeleton in its footprint.
 */
export const TaskList = React.forwardRef(function TaskList(props, ref) {
  if (props.loading) return <Skeleton.List rows={props.loadingRows || (props.tasks || props.defaultTasks || []).filter((t) => t.status !== "done").length || 4} glyph style={props.style} />;
  const { loading, loadingRows, ...rest } = props;
  return <TaskListBase {...rest} handle={ref} />;
});
