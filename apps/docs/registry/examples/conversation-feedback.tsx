"use client";
import * as React from "react";
import { ActionForm, Conversation, type ActionValues, type ConversationMessage } from "@pix-ui/react";

// One run that stops for a person three times, for three kinds of feedback: a question only they can answer,
// a list to confirm item by item, and a rating at the end. Tickets and people are made up.
const agent = "Support agent";
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const tickets = [
  { value: "T-4102", label: "T-4102 Export button missing", description: "Fixed in Monday's release. Silent for 12 days." },
  { value: "T-4117", label: "T-4117 Cannot invite a teammate", description: "Answered with steps. Silent for 9 days." },
  { value: "T-4125", label: "T-4125 Wrong tax on invoice", description: "Refund issued Dec 18. Silent for 8 days." },
  { value: "T-4131", label: "T-4131 Import stops at 80%", description: "Marked as answered, but the last message is from the customer." },
];

export default function Example() {
  const [step, setStep] = React.useState(0);
  const [picked, setPicked] = React.useState<ActionValues>({});
  const next = (n: number, message?: string) => async (values: ActionValues) => { await wait(700); setPicked((all) => ({ ...all, ...values })); setStep(n); return message; };
  const closed = (picked.tickets as string[] | undefined) ?? [];

  const messages: ConversationMessage[] = [
    { id: "q", role: "user", author: "Maya", time: "10:02 AM", content: "Clean up the old support tickets." },
    { id: "ask", role: "assistant", author: agent, time: "10:02 AM", hoverActions: false, content: (
      <ActionForm kind="question" layout="form" title="How long should a ticket be silent before I close it?"
        description="Your policy page says 7 days, and the message customers get says 14."
        fields={[{ name: "days", label: "Close after", type: "choice", required: true, options: [
          { value: "7", label: "7 days", description: "4 tickets today" }, { value: "14", label: "14 days", description: "None today, 3 by next Monday" }] },
          { name: "note", label: "Anything I should know", type: "textarea", rows: 2, placeholder: "Optional" }]}
        onSubmit={async (v) => { await next(1)(v); return `${v.days} days`; }} />) },
  ];
  if (step >= 1) messages.push(
    { id: "found", role: "assistant", author: agent, content: picked.days === "14" ? "No ticket has been silent for 14 days yet. These four are the oldest, so you can still close any you know are done." : "Four tickets have been silent for more than 7 days. One looks like it still needs an answer, so I left it out." },
    { id: "list", role: "assistant", author: agent, hoverActions: false, content: (
      <ActionForm kind="checklist" layout="form" title="Close these tickets" submitLabel="Close the checked tickets"
        fields={[{ name: "tickets", label: "Tickets", type: "choices", required: "Check at least one, or leave them all open.", options: tickets, value: picked.days === "14" ? [] : ["T-4102", "T-4117", "T-4125"] }]}
        labels={{ working: "Closing", done: "Closed", failed: "Not closed" }}
        secondaryActions={[{ label: "Leave them all open", onSelect: () => { setPicked((p) => ({ ...p, tickets: [] })); setStep(2); } }]}
        status={step >= 2 && !closed.length ? "dismissed" : undefined}
        onSubmit={async (v) => { await next(2)(v); return (v.tickets as string[]).join(", "); }} />) });
  if (step >= 2) messages.push(
    { id: "done", role: "assistant", author: agent, content: closed.length ? `Closed ${closed.length}. Each customer got a note saying they can answer to open it again.${closed.includes("T-4131") ? "" : " I put `T-4131` back in the queue, first in line."}` : "Nothing was closed. I'll look again next Monday." },
    { id: "rate", role: "assistant", author: agent, hoverActions: false, content: (
      <ActionForm kind="feedback" layout="form" title="How did this run go?"
        fields={[{ name: "stars", label: "Rating", type: "rating", required: true, descriptions: ["Wrong", "Needed a lot of fixing", "Useful", "Good", "Ready as it was"] },
          { name: "why", label: "What should I do differently?", type: "textarea", rows: 2, placeholder: "Optional" }]}
        onDismiss={() => {}} onSubmit={next(3, "Thank you. I'll use it on the next run.")} />) });
  return <Conversation height={700} label="Ticket cleanup" messages={messages} />;
}
