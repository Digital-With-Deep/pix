---
name: pix-agent-ui
description: Design and review screens where people and AI agents work together. Use when building or changing an agent chat, approval or confirmation dialog, tool call, agent plan, progress or run view, cited answer, agent settings, activity log, or any dashboard an agent fills. Works in any framework; uses PIX components when the project is React or already has PIX.
license: MIT
---

# Agent UI

An agent is quick, sometimes wrong, and often working while nobody watches. The screen has to tell a person what happened, what is true and what needs them. Generic UI habits fail here: a spinner hides the work, "Are you sure?" hides the consequence, and a confident paragraph hides a guess.

## Work in this order

1. **Write the decision.** Finish this sentence before any code: *a person comes here to decide whether to…* Two sentences usually mean two screens.
   Then list what the screen depends on and nobody told you: limits, who may approve, how long undo lasts, what happens to a rejected item. Ask when a wrong guess would change the screen. Otherwise pick one, write it down as an assumption, and say so when you finish. Never present a policy that you made up as theirs.
2. **Find the moment.** Every agent task has four. Build the one the request is about, and check that the others have somewhere to live.

   | Moment | The person asks | Show |
   | --- | --- | --- |
   | Before | What will it do? | A numbered plan, with proceed, edit and "do it myself" |
   | During | Is it on track? | Named steps with results, the current one marked |
   | Waiting | What do you need from me? | An approval that can be answered without opening anything else |
   | After | What changed, can I take it back? | A history with undo and the time left to use it |

3. **Read the reference** for what you are building:
   - approvals, confirmations, autonomy settings: [references/approvals.md](references/approvals.md)
   - plans, steps, tool calls, history: [references/agent-work.md](references/agent-work.md)
   - chat, answers, citations, confidence: [references/answers.md](references/answers.md)
   - hierarchy, type, space, color, empty and failed states: [references/screens.md](references/screens.md)
   - PIX components, props and setup: [references/pix.md](references/pix.md)
   - a page with no framework and no design system: [references/html.md](references/html.md)
4. **Build with what the project has.** Use its components and tokens first. If it is React with no design system, or it already uses PIX, use PIX. For anything else with no design system, start from the tokens in [references/html.md](references/html.md). Never add a second component library beside an existing one without asking.
5. **Check it** against the list below and fix what fails before you say you are done.

## Rules that hold everywhere

- **One solid button per screen.** It is the action most people should take. Everything else is an outline, plain text or in a menu. In a list of requests only the open one has it, and after an answer it moves to the button for the next request.
- **Buttons say what they do.** "Refund $184.00", not "Yes", "OK" or "Confirm".
- **Stop for a person** when the action spends money, reaches someone outside, deletes something or passes a limit they set. Do not stop for reading, searching or drafting: an agent that asks about everything teaches people to press yes.
- **Say whether it can be undone** before it happens, and for how long.
- **Name the work, not the wait.** "Matching invoices: 50 found, 2 missing" beats a spinner.
- **Answer first.** Sources sit in the sentence they support, and reasoning is folded.
- **A claim never looks like a check.** What the model said and what was verified use different colors, and each carries a word. The agent's own reason for acting is a claim too, so put its name on it.
- **Color always has a word beside it.** It should still read when printed in gray.
- **Failure says what already happened.** "Nothing was paid or changed" is the most useful sentence on the screen, when it is true.
- **Real data shapes.** Try a sixty-character name, zero rows, one failed source and a phone at 390px.

## Do not

- Use sparkles, gradients or a glow to say "this is AI". Say what it did.
- Show a bare confidence percentage. Say how sure, and why, in words.
- Give approve and reject the same weight and color.
- Put a card inside a card inside a card.
- Add a delay, or stream text that is already complete, to look thoughtful.
- Invent numbers, people or results in the interface copy. Mark sample data as sample data.

## Before you finish

Go through these with the screen open, in light and dark, at desktop width and at 390px. Report any that fail and that you did not fix.

1. One thing leads. Blur your eyes and the decision still stands out.
2. One primary button.
3. The agent's work shows: each step says what it did and what it found.
4. Changes wait for a person, with before and after.
5. Answers come first, with sources beside the claims they support.
6. Claims are marked as claims.
7. Three text inks at most, not counting status colors and button text. Everything reads at 4.5:1 contrast or better.
8. Numbers line up: right aligned, same decimals, equal-width digits.
9. Space shows the groups: the gap inside a group is smaller than the gap around it.
10. No box inside a box.
11. Every color has a word beside it.
12. First use, loading, partial, failed, full and all clear are all drawn. In a prototype, add a small switch marked "For review only" to reach each one.
13. It works from the keyboard, focus lands somewhere sensible after every answer, and pressing twice does not answer the next item.
14. It says whether each act can be undone, and what already happened when one fails.

If you cannot open the screen, check what you can without one: compute the contrast from the colors, count the solid buttons in each state, and run the button handlers. Then name the points nobody has seen. Do not claim a visual check that you did not make.
