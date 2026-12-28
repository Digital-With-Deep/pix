# Approvals

A request for approval is a small brief. Once it is open, a person should be able to answer it without opening anything else.

## What it must hold

| Part | Example | If it is missing |
| --- | --- | --- |
| The action, as a title | Refund a duplicate charge | People approve a tool name |
| Who proposed it, and on what | `support-agent`, `Order 88213` | Nobody can trace it later |
| Why, and who says so | `support-agent` says the same card was charged twice, 40 seconds apart. Payment records show both charges. | People guess, or always say yes |
| Before and after | Refund: $0.00, then $184.00 | The size of the change is a surprise |
| Whether it can be undone | Cannot be undone | The risk shows up afterwards |
| A button that says the act | Refund $184.00 | "Yes" gets pressed by habit |
| A way to say no, with a reason | Reject, then why | The agent proposes it again |

Avoid: a dialog titled "Are you sure?", the text "The agent wants to use a tool.", and two identical buttons, Yes and No.

## Weight

- Approve is the one solid button. Reject is an outline. Edit is quieter still.
- For a dangerous action, do not make approval look celebratory. Name the consequence in the button: "Delete 214 records".
- Set risk in words, such as "Medium risk", with a color beside it. Tie the level to a rule people can read, not to the model's mood. If you were given no rule, show the fact instead: "Over the agent's $500.00 limit".
- Keep the evidence open and fold the trace. Two to four checks, each with what it found and where.

## A queue

Most approval screens are a list. Open one request and keep the rest as single rows: what, on what, how much, and the reason it waits. Only the open one has a frame and a solid button.

- **Order:** about to expire first, with the time left. Then over a limit or changed since it was proposed, then the largest amount.
- **After an answer:** show the outcome in place, with undo if there is one, and offer the next request as the solid button. Do not slide the next one under the same finger: turn the buttons off while an answer is being sent, and ignore presses for half a second after the layout moves.
- **Focus:** move it to the outcome, then to the title of the next request when it opens.
- **The end:** answered requests leave the list for the history. An empty list says that nothing is waiting.

Before you build a long queue of small items, ask why they wait at all. A limit the agent may act under is often the better screen.

## A batch

- Group what is alike and safe: "8 refunds under $50", with the list one press away.
- The button has the count and the total: "Refund 8 orders, $201.12". Both change when someone leaves one out.
- Never put a high-risk or changed item inside a batch. It gets its own request.
- Allow rejecting the batch, or taking one item out to look at it.
- If one changes before it is sent, take it out, send nothing, and show the new count and total.
- If one fails, say which ones went through. Keep the failed one waiting.

## Rejecting and editing

- Reject opens the reason in place, with three or four to pick from and room to type. Say what the reason is for: the agent uses it next time. While it is open, "Reject refund" is the solid button, in the same neutral ink as approve.
- Edit changes one value. Show its limit, and update the after value and the button as it changes. The record keeps both numbers.

## When it is stale

Prices, stock and balances move while a request waits. Check again when the request opens and once more when the button is pressed. If anything changed, stop, show the old and the new value, and put the new one in the button. The person can approve that on the spot. If the reason no longer holds, the agent has to propose again. Never apply an old approval to new numbers.

## Autonomy

Let people choose how far an agent may go, one kind of task at a time, in words: suggest only, plan and propose, act with confirmation, act on its own. Show the consequence of each level in one sentence. The default for anything new is to ask.

## After the answer

The request keeps its record, on the screen or in the history: who decided, when, and the reason if it was rejected. If the act then fails, say so on the same card.

No reply is not a failure. If a payment or a send gets no answer, say "Payment not confirmed" and offer to check it. Do not offer to try again until the check shows that nothing went through, or it may happen twice.
