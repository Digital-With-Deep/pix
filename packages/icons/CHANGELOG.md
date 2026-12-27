# @pix-ui/icons

## 0.1.1

### Patch Changes

- bfe11d0: Component data and icon descriptions match this release, in US English.

## 0.1.0

### Minor Changes

- 155700c: Add `@pix-ui/icons`, the PIX icon set: 2,192 SVG icons for React and plain HTML. 2,177 come from Lucide (ISC, license included) and 15 are PIX originals for agent interfaces: `agent`, `agent-memory`, `thinking`, `tool-call`, `trace`, `context-window`, `grounded`, `claim`, `claim-verified`, `claim-refuted`, `fault`, `eval`, `guardrail`, `approval-gate` and `human-in-loop`. Each icon is its own ES module (`CheckIcon`, `AgentIcon`, …) with no side effects, so apps ship only what they import. Icons take `size`, `strokeWidth`, `color`, `title` (which makes them `role="img"`; otherwise they're `aria-hidden`) and `loading`. Eight opt-in animations (`spin`, `pulse`, `beat`, `bounce`, `wiggle`, `nudge`, `pop`, `draw`) play on `loop`, `once` or `hover` (including when the surrounding button or link is hovered or focused), with an optional `duration`; reduced motion turns them off. `animation="intent"` plays an icon's own motion that acts out what it means (a bell rings, a trash can lifts its lid, a lock opens, a chart's bars grow, an approval gate raises its arm): 70 icons have one, including every PIX original, and the rest bounce. Each icon ships its own, so apps load only the ones they render. Also ships plain SVG files, `animations.css` and `intents.css` for non-React use, a `catalog` entry for pickers and `createIcon` for custom icons.
