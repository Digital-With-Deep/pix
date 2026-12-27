"use client";
import * as React from "react";
import { Conversation, PromptInput, toggleReaction, type ConversationMessage, type ConversationReply } from "@pix-ui/react";

// Reply to one part of an agent's answer. The three findings are list items, so each can be answered on its own.
// Every company, invoice and amount is made up, and the agent's replies are scripted.
const agent = "Payables agent";
const start: ConversationMessage[] = [
  { id: "q", role: "user", author: "Priya", time: "9:40 AM", content: "Why is the Northwind balance higher than last month?" },
  { id: "a", role: "assistant", author: agent, time: "9:40 AM",
    content: "The balance is up **$18,420.00**. Three things explain it:\n\n1. `INV-20877` for $9,980.00 was posted on Dec 4 and is not due until Jan 3.\n2. `INV-20811` for $6,200.00 is 27 days late. It has no goods receipt, so it is blocked.\n3. Freight of $2,240.00 on `INV-20931` was charged for the first time.\n\nThe first one is normal. I would look at the other two before the next payment run." },
];
// What the agent says back, by the part of its answer that was quoted.
const followUps: Record<number, string> = {
  1: "Nothing is wrong with `INV-20877`. It is inside its 30 days, and the Jan 3 run will pay it.",
  2: "The receipt is missing because the delivery was logged against `PO-7710` instead of `PO-7701`. The dock team can move it, and the block clears by itself after that.",
  3: "Your contract with Northwind says freight is included on orders over $5,000.00. This order was $11,300.00, so the charge looks wrong. I can draft a dispute for you to check.",
};

export default function Example() {
  const [messages, setMessages] = React.useState(start);
  const [replyTo, setReplyTo] = React.useState<ConversationReply | null>(null);
  const [text, setText] = React.useState("");

  const send = () => {
    const n = messages.length;
    const answer = (replyTo?.id === "a" && replyTo.part !== undefined && followUps[replyTo.part])
      || "This demo has answers for the three findings. Point at one of them and press Reply.";
    setMessages([
      ...messages,
      { id: `u${n}`, role: "user", author: "Priya", content: text, replyTo: replyTo ?? undefined },
      { id: `a${n}`, role: "assistant", author: agent, content: answer },
    ]);
    setText("");
    setReplyTo(null);
  };

  return (
    <Conversation
      height={560}
      label="Northwind balance"
      messages={messages}
      replyTo={replyTo}
      onReplyToChange={setReplyTo}
      onReact={(target, emoji) => setMessages((all) => all.map((m) => (m.id === target.message.id ? { ...m, reactions: toggleReaction(m.reactions, emoji, "Priya") } : m)))}
      footer={<PromptInput rows={2} value={text} onChange={setText} onSubmit={send} placeholder="Ask about the balance" showPlusMenu={false} showModelSelector={false} allowFiles={false} />}
    />
  );
}
