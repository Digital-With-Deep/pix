import * as React from "react";
import { ActionForm, AIResponse, Conversation, DaySchedule, MessageActions, PromptInput, TaskList, scheduleConflicts, toggleReaction, type ConversationMenuItem, type ConversationMessage, type ConversationReply, type MessageFeedbackVote, type PromptAttachment, type TaskChange, type TaskItem, type TaskListHandle } from "../src/index";

export const ChatActionsDemo = () => {
  const [files, setFiles] = React.useState<PromptAttachment[]>([]);
  const [vote, setVote] = React.useState<MessageFeedbackVote>(null);
  const actions = (
    <MessageActions text="Answer" onCopy={(t) => void t} onRegenerate={() => {}} feedback={vote} onFeedback={setVote}
      onFeedbackReason={(d) => void [d.vote, d.reason, d.comment]} feedbackReasons={["Wrong total"]} onBranch={() => {}}
      labels={{ copied: "Copied to clipboard" }} tooltipPlacement="bottom" />
  );
  return (
    <div>
      <PromptInput attachments={files} onAttachmentsChange={setFiles} onAttach={(added) => added.forEach((a) => void a.file)}
        onRemoveAttachment={(a) => void a.id} accept="image/*,.pdf" multiple maxFileSize={10 * 1024 * 1024} showAttachButton
        onAddScreenshot={async () => new Blob([], { type: "image/png" })} label="Ask the agent" />
      <PromptInput defaultAttachments={[{ id: "a", name: "notes.txt", status: "uploading", progress: 40 }]} plusItems={[{ label: "Screenshot", action: "screenshot" }]}
        onAddScreenshot={async () => null} />
      <AIResponse text="Answer" actions={actions} />
      <Conversation messages={[{ role: "assistant", content: "Hi", actions }]} />
      <MessageActions loading />
      <MessageActions text={() => "lazy"} defaultFeedback="up" disabled><button>More</button></MessageActions>
    </div>
  );
};

export const HoverBarDemo = () => {
  const [reply, setReply] = React.useState<ConversationReply | null>(null);
  const [messages, setMessages] = React.useState<ConversationMessage[]>([
    { id: "1", role: "assistant", content: "One\n\nTwo", reactions: [{ emoji: "👀", by: ["Sam"], mine: true }] },
    { id: "2", role: "user", content: "Why?", replyTo: { id: "1", author: "Agent", text: "Two", part: 1 }, hoverActions: false },
  ]);
  const items: ConversationMenuItem[] = [
    { label: "Remind me", items: [{ label: "Tomorrow", onSelect: (t) => void [t.message.id, t.text, t.part] }] },
    { label: "Open the run", href: "https://example.com" }, { separator: true }, { label: "Remove", tone: "danger" },
  ];
  return (
    <div>
      <Conversation messages={messages} replyTo={reply} onReplyToChange={setReply} menuItems={items} copyItems={false} labels={{ reply: "Answer" }}
        reactionOptions={[{ emoji: "👀", label: "On it" }]}
        onReact={(t, emoji) => setMessages((all) => all.map((m) => (m.id === t.message.id ? { ...m, reactions: toggleReaction(m.reactions, emoji, "Sam") } : m)))} />
      <Conversation messages={messages} menuItems={(t) => (t.message.role === "user" ? [] : items)} />
    </div>
  );
};

export const ActionFormDemo = () => (
  <div>
    <ActionForm loading />
    <ActionForm kind="event" title="Block time" status="stale" message="Replaced" expiresAt={new Date()} onShowLatest={() => {}} undoFor={10} onUndo={async (v) => void v.start}
      fields={[{ name: "start", label: "Starts", type: "time", value: "14:00", half: true, required: "Pick a time", validate: (v, all) => (v === all.end ? "Too short" : null) },
        { name: "own", label: "Own", render: ({ id, value, onChange, error, disabled }) => <input id={id} aria-invalid={!!error} disabled={disabled} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} /> }]}
      preview={(v) => <DaySchedule date="2027-01-06" events={[]} proposed={{ title: "Mine", start: String(v.start), end: "16:00" }} />}
      notice={(v) => (scheduleConflicts([], String(v.start), "16:00").length ? "Overlaps" : null)}
      onSubmit={async (values, { edited, edits, original }) => (edited ? `${edits.start?.from} to ${values.start}` : String(original.start))}
      onDismiss={() => {}} onRestore={() => {}} dismissReasons={["Not needed"]} onDismissReason={(r) => void r.length}
      secondaryActions={[{ label: "Another time", onSelect: (v) => void v.start }]} labels={{ done: "Booked", unfinished: (t) => t }} copy={(v) => String(v.start)} />
  </div>
);

export const TasksDemo = () => {
  const [tasks, setTasks] = React.useState<TaskItem[]>([{ id: "1", title: "Book the hall", status: "waiting", statusText: "March 12?", action: "Take it", assignee: "bot", due: "2027-01-01" }]);
  const list = React.useRef<TaskListHandle>(null);
  return <TaskList ref={list} openId="1" allow={(t, action) => action !== "delete" || t.addedBy === "me"} onStop={() => { list.current?.open("1"); }} tasks={tasks} people={[{ id: "bot", name: "Booking agent", kind: "agent" }]} order="due" now={new Date()} onAction={async (t) => t.id} onSendBack={(t, message) => { message.trim(); }}
    onChange={(next, change: TaskChange) => { setTasks(next); if (change.type === "undo") change.undone?.length; }} renderDetails={(t) => t.notes} />;
};
