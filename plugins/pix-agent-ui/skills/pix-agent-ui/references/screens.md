# Screens

## Rank everything

| Rank | Holds | Style |
| --- | --- | --- |
| Lead | The one thing to decide on | Strongest ink, weight 600, one step larger |
| Support | What you need to trust it | Second ink, weight 400, body size |
| Detail | Ids, times, model names | Quietest readable ink, 12px, often monospace |

When something will not stand out, make three neighbors quieter before making it louder. Size is the last tool, after ink and weight.

## Text and numbers

- App text 14px, reading text 16px, dense tables 13px, captions 12px, nothing under 11px. Anything that decides the answer is at least 14px and not in the quietest ink.
- Weights 400 and 600, with 500 for controls.
- Drop the label when the value speaks: "Finished in 4.2 s" needs no "Status".
- Numbers people compare are right aligned with equal decimals and tabular digits. In a table the unit goes in the header. On its own, an amount keeps its sign: $184.00.
- Monospace for ids, amounts people reconcile, model names and tool names. Nothing else.

## Space and frames

- Gaps from one scale: 4, 8, 12, 16, 24, 32, 48, 64. About 8 inside a group and 32 between groups.
- Try more space first, then a background change, then a border. One frame per group.
- A form reads best near 480px, text near 680px. Content does not have to fill the window.
- Shadow means "this is above that". Content that stays put has a border and no shadow.

## Color

Mostly neutral, one accent, and a few colors with a fixed job: checked, claimed, waiting, failed. Do not color by category. Good news can stay gray, so save color for what needs someone. On a colored background, use a step of the same color for quiet text, not gray.

## Other states

Build these after the main view, and only the ones that can happen here. A chat, a history and a single card each need fewer.

| State | It has to say |
| --- | --- |
| First use | What this will do, and the one step that starts it, if the reader has one. Hide filters that cannot work yet |
| Loading | The shape that is coming. No artificial delay |
| Partial | What is missing, and that the rest can be trusted. Never let a partial total look full |
| Failed | What stopped, what did not happen, how to go on |
| Full | The rows that matter first, at any length |
| All clear | That there is nothing to do, and when to look again if you know it |

## Access

Everything works from the keyboard in reading order, with a visible focus ring. Status changes are announced politely, once, not on every streamed word. Motion respects the reduced-motion setting. Text reaches 4.5:1 and controls 3:1, in both themes.
