# Showing agent work

At any moment a person can tell what the agent is doing, what it found and what it is waiting for. That is not the same as showing everything.

## A plan, before

Three to seven numbered steps in plain verbs. Say where it will stop: "Waive each fee under $100. Larger fees come to you." Offer proceed, edit the plan, and do it myself.

## Steps, during

- Start each step with a verb a colleague would use. Tool and function names belong in a trace, one press away, in monospace.
- Add the result to the step when it finishes: "List fees charged in November: 14 fees".
- Mark what is running now. The next step is already visible.
- When one step fails and the rest go on, lead with what needs a person. Then say what waits for it and what does not: "Steps 5 to 7 wait for this file. The close can finish without the two invoices."
- Put a progress bar or a timed log under the steps when people watch for minutes.
- End with the result in amounts, and hand it over in a way that can be taken back: "Send 4 entries for approval", not "Post to the ledger".
- Show elapsed time after about ten seconds. When the work is countable and the pace is steady, show the time left too, and what it rests on: "About 30 minutes left at 20 a minute". When it is not, say so: "No estimate yet".
- For work of more than a few minutes, say whether people can leave: "You can close this page. We email you when it is done".
- Say in the first lines what is not affected: "Checkout still works".
- Keep a way to stop in view. Say what stopping leaves behind.
- Text and rows that arrive must not move what someone is reading.

Avoid: "Thinking…", "Working on it", a percentage with nothing behind it.

## Tool calls

Collapsed by default: a plain name, the status as a word, and the duration. Expanded: inputs and output, with secrets removed. A failed call says what failed and whether it will be tried again. A call that timed out has an unknown result: say "We don't know if 4.12.0 deployed", let the agent look first when looking changes nothing, and check again right before anyone repeats it. Beside "Resume" or "Try again", say why it is safe and how long it takes: "Rewrites batch 212, no duplicates, about 45 minutes". Say "Do not deploy again yet" where nobody can miss it. When two sources disagree, or only one answered, say which. Group ten calls of the same kind into one row with a count.

## History, after

Newest first. Each row: what was done, to what, by which agent, when. Lead with the count that still matters: "8 actions today, 6 can still be undone", and show the first one to close. Show Undo while it works, with the time left. Before it runs, say what it would cause: "This overlaps Board prep", "Tom gets a second email". Offer the fix as well as the reversal: another time, a follow-up. Afterwards say that it can't be undone now, rather than hiding the button.

## Several agents

Use a name and an avatar for each. Do not give each agent its own color: color is needed for state. Show a handoff as a row: who passed what to whom, and why.
