"use client";
import * as React from "react";
import { Alert, Avatar, Conversation, PromptInput, toggleReaction, type ConversationMessage, type ConversationReactionOption, type ConversationReply } from "@pix-ui/react";

// A channel where people and an agent work an incident together. Reactions do small jobs: eyes means "I'm on it",
// the check means "done". Every person, service and number is made up.
const me = "Sam";
const person = (name: string) => ({ role: "assistant" as const, author: name, avatar: <Avatar name={name} size={24} /> });
const agent = { role: "assistant" as const, author: "On-call agent" };

const reactions: ConversationReactionOption[] = [
  { emoji: "👀", label: "I'm on it" }, { emoji: "✅", label: "Done" }, { emoji: "👍", label: "Agree" }, { emoji: "🙏", label: "Thank you" },
];

const start: ConversationMessage[] = [
  { id: "0", role: "system", content: "Checkout is slow · opened 2:06 PM" },
  { id: "1", ...agent, time: "2:06 PM",
    content: "Checkout p95 went from 410 ms to 2,900 ms at 2:04 PM. It started right after release `web-4182`.\n\nI need two people:\n\n- Someone to read the diff of `web-4182`.\n- Someone to tell support what customers will see.",
    reactions: [{ emoji: "👀", by: ["Priya", "Jordan"] }] },
  { id: "2", ...person("Priya"), time: "2:08 PM", content: "The release adds a tax lookup on every cart change. There is no cache in front of it.",
    replyTo: { id: "1", author: "On-call agent", part: 2, text: "Someone to read the diff of web-4182." },
    reactions: [{ emoji: "👍", by: ["Jordan", me], mine: true }] },
  { id: "3", ...person("Jordan"), time: "2:09 PM", content: "Support has a note ready. It says checkout is slow and that no order is lost.",
    replyTo: { id: "1", author: "On-call agent", part: 3, text: "Someone to tell support what customers will see." },
    reactions: [{ emoji: "✅", by: [me], mine: true }] },
  { id: "4", role: "user", author: me, time: "2:10 PM", content: "Roll back web-4182 please.",
    reactions: [{ emoji: "👍", by: ["Priya", "Jordan"] }] },
  { id: "5", ...agent, time: "2:14 PM", text: "Checkout is back to normal. p95 is 395 ms after rolling back web-4182 at 2:11 PM.",
    content: <Alert tone="truth" title="Checkout is back to normal" body="p95 is 395 ms after rolling back web-4182 at 2:11 PM." />,
    reactions: [{ emoji: "🙏", by: ["Priya"] }] },
];

export default function Example() {
  const [messages, setMessages] = React.useState(start);
  const [replyTo, setReplyTo] = React.useState<ConversationReply | null>(null);
  const [text, setText] = React.useState("");

  return (
    <Conversation
      height={620}
      label="Checkout incident"
      messages={messages}
      reactionOptions={reactions}
      onReact={(target, emoji) => setMessages((all) => all.map((m) => (m.id === target.message.id ? { ...m, reactions: toggleReaction(m.reactions, emoji, me) } : m)))}
      replyTo={replyTo}
      onReplyToChange={setReplyTo}
      footer={
        <PromptInput rows={2} value={text} onChange={setText} placeholder="Message the incident channel" showPlusMenu={false} showModelSelector={false} allowFiles={false}
          onSubmit={() => {
            setMessages([...messages, { id: String(messages.length), role: "user", author: me, content: text, replyTo: replyTo ?? undefined }]);
            setText("");
            setReplyTo(null);
          }} />
      }
    />
  );
}
