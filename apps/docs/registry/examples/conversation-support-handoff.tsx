import { Conversation, ToolCall, InlineCitation, Alert, MessageActions, PromptInput } from "@pix-ui/react";

// A support assistant answers with cited sources, corrects itself when a tool contradicts it, and hands off to a
// person who finishes the job. Every name, card and amount is made up.
const bot = "Help assistant";
const person = "Jordan, billing support";
const para = { margin: 0, lineHeight: 1.6, color: "var(--fg1, #1c1917)" };

export default function Example() {
  return (
    <Conversation
      height={620}
      label="Billing support"
      footer={<PromptInput placeholder="Write a message" onSubmit={() => {}} />}
      messages={[
        { id: "1", role: "user", author: "Dana", time: "14:02", content: "I was charged twice for my annual plan this month." },
        { id: "2", role: "assistant", author: bot, time: "14:02",
          content: <ToolCall name="billing.list_charges" status="done" duration="240 ms" input={{ account: "ACC-31907", since: "2026-12-01" }}
            output={[{ id: "ch_81F2", amount: 240.0, status: "succeeded" }, { id: "ch_81F9", amount: 240.0, status: "authorized" }]} /> },
        { id: "3", role: "assistant", author: bot, time: "14:02",
          content: (
            <p style={para}>
              I see two charges of $240.00 on Dec 1. The second one is an authorization hold from a card check, not a payment
              <InlineCitation index={1} title="Charge ch_81F9" snippet="Status: authorized. Not captured." type="Billing record" state="unverified" />.
              Holds usually drop off your statement within 5 business days
              <InlineCitation index={2} title="Card holds and pending charges" snippet="Most banks release an uncaptured hold within 5 business days." type="Help article" />.
            </p>
          ) },
        { id: "4", role: "user", author: "Dana", time: "14:05", content: "It's been a week and it's still on my statement as a payment, not pending." },
        { id: "5", role: "assistant", author: bot, time: "14:05",
          content: <ToolCall name="payments.get_charge" status="done" duration="310 ms" input={{ charge: "ch_81F9" }}
            output={{ status: "captured", captured_at: "2026-12-02T09:14:00Z", amount: 240.0 }} /> },
        { id: "6", role: "assistant", author: bot, time: "14:05",
          content: (
            <div style={{ display: "grid", gap: 8 }}>
              <Alert tone="claim" title="What I said earlier" body="The second charge was a hold that would drop off." />
              <Alert tone="truth" title="What the payment processor shows" body="Charge ch_81F9 was captured on Dec 2 for $240.00. It is a real duplicate payment." />
            </div>
          ) },
        { id: "7", role: "assistant", author: bot, time: "14:06",
          content: "You're right, and I was wrong about the hold. Refunds over $100 need someone from our billing team, so I've passed this on with everything above. You won't need to explain it again." },
        { id: "8", role: "system", content: "Jordan from billing support joined the conversation" },
        { id: "9", role: "assistant", author: person, time: "14:09",
          content: "Hi Dana, I've read the thread and checked the account. I'm refunding the second charge now." },
        { id: "10", role: "assistant", author: person, time: "14:10",
          content: <Alert tone="truth" title="Refund issued" body="$240.00 back to the card ending 4242, reference REF-20931. Most banks show it within 5 to 10 business days." /> },
        { id: "11", role: "user", author: "Dana", time: "14:11", content: "Great, thank you both." },
        { id: "12", role: "assistant", author: person, time: "14:11",
          content: "You're welcome. I've also added a note to your account so a second card check can't capture again.",
          actions: <MessageActions onFeedbackReason={() => {}} onFeedback={() => {}} /> },
        { id: "13", role: "system", content: "Conversation marked resolved" },
      ]}
    />
  );
}
