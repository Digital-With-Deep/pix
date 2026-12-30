---
name: pix-agent-ui
description: Design and review screens where people and AI agents work together. Use when building or changing an agent chat, approval or confirmation dialog, tool call, agent plan, progress or run view, cited answer, agent settings, activity log, or any dashboard an agent fills. Works in any framework; uses PIX components when the project is React or already has PIX.
license: MIT
---

# Agent UI

An agent is quick, sometimes wrong, and often working while nobody watches. The screen has to tell a person what happened, what is true and what needs them. Generic UI habits fail here: a spinner hides the work, "Are you sure?" hides the consequence, and a confident paragraph hides a guess.

**The first screen decides it.** Get the main view right before you build any other state. Most weak agent screens hide the problem under a tidy summary, or send everything to a person who only needed to see three things.

## Work in this order

1. **Write the decision.** Finish this sentence before any code: *a person comes here to decide whether to…* Two sentences usually mean two screens.
2. **Find the trouble.** Read the request for what could be wrong, risky or unknown, and look for it in the data too: something still in use, a customer who already wrote back, a claim with no source. That goes at the top, open. What is fine goes below it, folded.
3. **Decide what needs a person at all.** A person gets the judgment calls. The rest is done, counted and open to a look: "47 moved on without you", with the closest calls listed. Never put a row of questions in front of the thing the person came for: show both.
4. **List what nobody told you:** limits, who may approve, how long undo lasts. Ask when a wrong guess would change the screen. Otherwise pick one, mark it as an assumption, and say so when you finish. Never present a policy that you made up as theirs.
5. **Find the moment.** Build the one the request is about, and check that the others have somewhere to live.

   | Moment | The person asks | Show |
   | --- | --- | --- |
   | Before | What will it do? | A numbered plan, with proceed, edit and "do it myself" |
   | During | Is it on track? | Named steps with results, what waits and what carries on |
   | Waiting | What do you need from me? | The doubt, the evidence and the choices together |
   | After | What changed, can I take it back? | A history with undo and what undoing would cause |

6. **Read the reference** for what you are building:
   - approvals, queues, batches, autonomy settings: [references/approvals.md](references/approvals.md)
   - plans, steps, tool calls, history: [references/agent-work.md](references/agent-work.md)
   - chat, answers, citations, drafted text: [references/answers.md](references/answers.md)
   - hierarchy, type, space, color, other states: [references/screens.md](references/screens.md)
   - PIX components, props and setup: [references/pix.md](references/pix.md)
   - a page with no framework and no design system: [references/html.md](references/html.md)
7. **Build with what the project has.** Use its components and tokens first. If it is React with no design system, or it already uses PIX, use PIX. For anything else with no design system, start from the tokens in [references/html.md](references/html.md). Never add a second component library beside an existing one without asking.
8. **Check it** against the list below and fix what fails before you say you are done.

## Rules that hold everywhere

- **Exceptions first.** "Three need a look" comes above "Pay 39 matched invoices", with all three open and unpaid until someone decides.
- **Put the doubt in the headline.** "Probably not: one page did not load", never "No" with the doubt further down. "12.9% last quarter, not 14.2%" settles a conflict in one line.
- **The solid button is what you would do now,** knowing what the screen knows. While a doubt is open, that is the safe act: hold, check, ask. Paying, sending or deleting waits as an outline, or stays off until the doubt is settled.
- **Make the risky path harder than the safe one.** Settle the flag first, repeat the danger in one line, and leave risky items unselected. A safe one takes a single press.
- **Offer a way out, not only a warning.** A delay before it leaves, an undo window, a fresh check, another time, a smaller amount. Say "Cannot be undone" when it is true, and then say what they can do instead.
- **Show the thing itself.** An ad looks like the ad, an email like the email, a product like its listing, where people will see it. A button that sends something shows the words it sends.
- **Never leave a dead end.** The person cannot reach anyone, the check fails, nobody knows: each still has a next step, and the safe one (keep it locked, escalate, leave it for later) works from the start.
- **Buttons say what they do.** "Refund $184.00", not "Yes", "OK" or "Confirm".
- **Show the consequence where they decide:** what it costs, what waits for it, what it clashes with, what it would have done last week.
- **Name the work, not the wait.** "Matching invoices: 50 found, 2 missing" beats a spinner.
- **Evidence, not reassurance.** Show the two or three facts that could change the answer, above all the one that speaks against it. A row of green "Checked" lines makes people stop reading.
- **Say no more than was checked.** One batch counted is one batch, not "everything matches". "You changed none" needs "of the 40 you opened".
- **A claim never looks like a check.** Where the two are compared, they use different colors and each carries a word. An agent's own reason only needs its name in front.
- **Failure says what already happened,** and an act that never answered is not a failure: say that nobody knows yet, and look before anyone tries again.

## Do not

- Send every item to a person for the same yes.
- Hide what decides it behind "Change", "Details" or a second click.
- Put a result screen between one item and the next.
- Say one fact in two places, or explain in a paragraph what a row can show.
- Set a price, a warning or a deadline in small gray text.
- Use sparkles, gradients or a glow to say "this is AI". Say what it did.
- Show a bare confidence percentage. Say how sure, and why, in words.
- Put a card inside a card inside a card.
- Invent numbers, people or results in the interface copy. Mark sample data as sample data.

## Before you finish

Open the screen in light and dark, at desktop width and at 390px. Skip a point that does not apply, and say so. Report any that fail and that you did not fix.

1. Read only the first screenful, at 390px too. The trouble, the doubt, the next step and the thing itself are all there. Cut every sentence that would not be missed.
2. The solid button is safe to press by habit. If pressing it without reading could cost money or trust, change it. One per decision, and none on a history or settings page until there is something to save.
3. Every item in front of the person needs their judgment. Count the presses for the usual day, and cut the ones that decide nothing.
4. The strongest fact against going ahead is on the screen, near the button.
5. Each risky act has a way out, and undoing says what it would cause.
6. Every answer someone gives is recorded and shown. Nothing they chose disappears, and no answer is a dead end.
7. What decides it is at body size. Three text inks at most, not counting status colors and button text, all at 4.5:1 contrast or better.
8. Numbers line up: right aligned, same decimals, equal-width digits.
9. Every color has a word beside it, and there is no box inside a box.
10. It works from the keyboard, and pressing twice does not answer the next item.
11. The other states that can really happen here are drawn: loading, partial, failed, no reply, empty. Main view first.

If you cannot open the screen, check what you can without one: compute the contrast from the colors, count the solid buttons, and run the button handlers. Then name the points nobody has seen. Do not claim a visual check that you did not make.
