"use client";
import * as React from "react";
import { Conversation, ToolCall, type ConversationMenuItem, type ConversationMessage, type ConversationTarget } from "@pix-ui/react";

// Your own items in the More menu. The menu is a function, so it can differ between a person's turn, an agent's turn
// and one line of an answer. The tool call leaves the bar off. Every name and number is made up.
const messages: ConversationMessage[] = [
  { id: "1", role: "user", author: "Dana", time: "4:18 PM", content: "Which vendors still need a W-9 before year end?" },
  { id: "2", role: "assistant", author: "Vendor agent", time: "4:18 PM", hoverActions: false,
    content: <ToolCall name="vendors.missing_forms" status="done" duration="420 ms" input={{ form: "W-9", paid_over: 600 }} output={{ missing: 3 }} /> },
  { id: "3", role: "assistant", author: "Vendor agent", time: "4:19 PM",
    content: "Three vendors were paid over $600.00 this year and have no W-9 on file:\n\n- **Alder & Finch Design**, paid $4,150.00\n- **Harbor Print Shop**, paid $1,280.00\n- **M. Okafor Consulting**, paid $9,600.00\n\nI asked all three on Dec 12. None has answered." },
];

export default function Example() {
  const [last, setLast] = React.useState("Nothing chosen yet");
  const did = (what: string) => (t: ConversationTarget) => setLast(`${what}: “${t.text.replace(/\s+/g, " ").slice(0, 60)}”`);

  const menu = (target: ConversationTarget): ConversationMenuItem[] => {
    if (target.message.role === "user") return [{ label: "Ask again", onSelect: did("Ask again") }];
    return [
      { label: target.part === undefined ? "Make a task" : "Make a task from this part", onSelect: did("Make a task") },
      { label: "Remind me", items: [
        { label: "In one hour", onSelect: did("Remind me in one hour") },
        { label: "Tomorrow morning", onSelect: did("Remind me tomorrow morning") },
        { label: "Next Monday", onSelect: did("Remind me next Monday") },
      ] },
      { label: "See how it was answered", href: "https://pixui.digitalwithdeep.com/docs/components/execution-trace" },
      { separator: true },
      { label: "Report a wrong answer", onSelect: did("Report a wrong answer") },
    ];
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Conversation height={420} label="Missing vendor forms" messages={messages} menuItems={menu} />
      <p role="status" style={{ margin: 0, padding: "0 14px", font: "400 12px var(--font-sans)", color: "var(--fg3, #6f6f7a)" }}>{last}</p>
    </div>
  );
}
