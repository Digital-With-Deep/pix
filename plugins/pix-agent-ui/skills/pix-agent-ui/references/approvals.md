# Approvals

A request for approval is a small brief. A person should be able to answer it without opening anything else.

## What it must hold

| Part | Example | If it is missing |
| --- | --- | --- |
| The action, as a title | Refund a duplicate charge | People approve a tool name |
| Who proposed it, and on what | `support-agent`, `Order 88213` | Nobody can trace it later |
| Why | The same card was charged twice, 40 seconds apart. | People guess, or always say yes |
| Before and after | Refund: $0.00, then $184.00 | The size of the change is a surprise |
| Whether it can be undone | Cannot be undone | The risk shows up afterwards |
| A button that says the act | Refund $184.00 | "Yes" gets pressed by habit |
| A way to say no, with a reason | Reject, then why | The agent proposes it again |

Avoid: a dialog titled "Are you sure?", the text "The agent wants to use a tool.", and two identical buttons, Yes and No.

## Weight

- Approve is the one solid button. Reject is an outline. Edit is quieter still.
- For a dangerous action, do not make approval look celebratory. Name the consequence in the button: "Delete 214 records".
- Set risk in words, such as "Medium risk", with a color beside it. Tie the level to a rule people can read, not to the model's mood.

## Many at once

- Group what is alike and safe: "8 fees under $100", with the list one press away.
- Never put a high-risk item inside a batch. It gets its own card.
- Put the ones about to expire first, and show the time left.

## When it is stale

Prices, stock and balances move while a request waits. If anything on the card has changed since it was proposed, say what changed and ask again. Do not apply an old approval to new numbers.

## Autonomy

Let people choose how far an agent may go, one kind of task at a time, in words: suggest only, plan and propose, act with confirmation, act on its own. Show the consequence of each level in one sentence. The default for anything new is to ask.

## After the answer

The card stays, with the outcome: who decided, when, and the reason if it was rejected. If the act then fails, say so on the same card.
