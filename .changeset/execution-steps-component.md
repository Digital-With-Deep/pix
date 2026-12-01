---
"@pix-ui/react": minor
"@pix-ui/css": minor
---

Add the `ExecutionSteps` component: a collapsible checklist of the steps an agent is running, headed by how many are done ("9 of 11 steps done"). Steps are `done` (filled check), `running` (spinning ring, bold), `pending` (dashed circle), `failed` or `skipped`, with an optional result after a colon. Changes animate: the check pops in, the count ticks up, new steps fade in, and the list slides open and closed with a turning chevron; nothing animates on first render, and reduced motion turns it all off. The header is a button with `aria-expanded`, the steps an ordered list with `aria-current="step"` and status words, and a polite live region announces progress. `open`/`defaultOpen`/`onOpenChange`, `meta`, `showCurrentWhenCollapsed` and `loading` are supported. `@pix-ui/css` adds matching `pix-execution` classes on a native `details` element.
