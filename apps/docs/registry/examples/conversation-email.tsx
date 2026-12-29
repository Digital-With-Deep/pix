"use client";
import * as React from "react";
import { ActionForm, Conversation, PromptInput, type ActionFormSubmission, type ActionValues, type ConversationMessage } from "@pix-ui/react";

// The agent drafts an email inside the thread. Read it, change it, send it, take it back. Nothing is sent:
// the people and companies are made up, and the first press of Send fails on purpose so you can see that state.
const agent = "Supplier agent";
const body = `Hi Lena,

The three pallets of the oak shelving from order PO-7710 were due on Monday and have not reached our Portland dock.

Could you tell me where they are, and give me a delivery day we can plan around? Our fitters start on January 11, so anything after the 8th means moving them.

If it helps, we can take the shelves in two loads and leave the brackets for later.

Thank you,
Maya`;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const fieldNames: Record<string, string> = { to: "the recipients", cc: "Cc", subject: "the subject", body: "the message" };

function Draft({ onSent }: { onSent: (values: ActionValues, info: ActionFormSubmission) => void }) {
  const tries = React.useRef(0);
  return (
    <ActionForm
      kind="email"
      title="Ask Harbor Millwork about the late pallets"
      fields={[
        { name: "to", label: "To", type: "emails", value: ["lena@harbor-millwork.example"], required: "Add at least one person." },
        { name: "from", label: "From", value: "maya@northlight.example", readOnly: true },
        { name: "cc", label: "Cc", type: "emails", value: ["dock@northlight.example"] },
        { name: "subject", label: "Subject", value: "Where are the pallets for PO-7710?", required: true },
        { name: "body", label: "Message", type: "textarea", value: body, required: true, rows: 12 },
      ]}
      notice={(v) => (/\battached\b/i.test(String(v.body)) ? "The message mentions an attachment, but nothing is attached." : null)}
      onSubmit={async (values, info) => {
        await wait(1100);
        tries.current += 1;
        if (tries.current === 1) throw new Error("The mail server did not answer. Nothing was sent, and your version is still here.");
        onSent(values, info);
        return `To ${(values.to as string[]).join(", ")}`;
      }}
      onUndo={() => wait(600)}
      undoFor={20}
      onDismiss={() => {}}
      dismissReasons={["Not needed", "Wrong person", "Wrong tone"]}
    />
  );
}

export default function Example() {
  const [extra, setExtra] = React.useState<ConversationMessage[]>([]);
  const [text, setText] = React.useState("");
  const say = (role: "user" | "assistant", content: string) => setExtra((all) => [...all, { id: `x${all.length}`, role, author: role === "user" ? "Maya" : agent, content }]);
  const sent = (_: ActionValues, info: ActionFormSubmission) => {
    const changed = Object.keys(info.edits).map((k) => fieldNames[k]);
    say("assistant", `${changed.length ? `Sent with your changes to ${changed.join(" and ")}.` : "Sent as I wrote it."} I'll tell you when Lena answers, and I'll ask again on Thursday if she hasn't.`);
  };
  const messages: ConversationMessage[] = [
    { id: "q", role: "user", author: "Maya", time: "9:12 AM", content: "Did the oak shelving ever turn up?" },
    { id: "a", role: "assistant", author: agent, time: "9:12 AM", content: "No. The dock has no receipt for `PO-7710`, and the tracking page has not moved since Saturday. I've drafted a note to Lena at Harbor Millwork." },
    { id: "draft", role: "assistant", author: agent, time: "9:13 AM", hoverActions: false, content: <Draft onSent={sent} /> },
    ...extra,
  ];
  return (
    <Conversation height={680} label="Late pallets" messages={messages}
      footer={<PromptInput rows={1} value={text} onChange={setText} placeholder="Ask for a change, or something else" showPlusMenu={false} showModelSelector={false} allowFiles={false}
        onSubmit={() => { say("user", text); say("assistant", "This demo only answers the form. Press Edit to change the draft yourself."); setText(""); }} />}
    />
  );
}
