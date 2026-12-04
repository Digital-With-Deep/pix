# @pix-ui/icons

The PIX icon set: 2,192 SVG icons for React and plain HTML, with subtle animations you opt into
one icon at a time. 2,177 icons come from [Lucide](https://lucide.dev); 15 PIX originals cover
agent interfaces (`agent`, `thinking`, `tool-call`, `trace`, `claim`, `claim-verified`,
`grounded`, `guardrail`, `human-in-loop` and more).

Docs and a searchable gallery: https://pixui.digitalwithdeep.com/docs/icons

```sh
npm i @pix-ui/icons
```

```tsx
import { AgentIcon, LoaderCircleIcon, ArrowRightIcon, CircleCheckIcon, TrashIcon } from "@pix-ui/icons";

<AgentIcon size={24} title="Agent" />
<LoaderCircleIcon animation="spin" />                  // loops
<ArrowRightIcon size={16} animation="nudge" />          // plays when its button is hovered or focused
<CircleCheckIcon animation="pop" />                     // plays once when it mounts
<TrashIcon animation="intent" />                        // its own animation: lifts its lid on hover
```

- **Tree-shakable.** One ES module per icon and no side effects, so apps ship only the icons they
  import. Deep imports work too: `@pix-ui/icons/icons/agent`.
- **Eight animations:** `spin`, `pulse`, `beat`, `bounce`, `wiggle`, `nudge`, `pop`, `draw`, each
  with a `loop`, `once` or `hover` trigger and an optional `duration`. Reduced motion turns them
  off (a looping spin becomes a slow fade).
- **Icons that act out what they mean.** `animation="intent"` plays motion drawn for that icon:
  a bell rings, a lock's shackle lifts, a chart's bars grow, an approval gate raises its arm.
  70 icons have one (all 15 PIX originals and 55 common Lucide icons); the rest bounce. Each
  icon carries its own, so apps only load the ones they render.
- **Accessible.** Decorative by default (`aria-hidden`); `title` makes an icon `role="img"` with
  that name.
- **No hooks or context**, so icons render in React Server Components. The animation styles are
  added on first use, or import `@pix-ui/icons/animations.css`.
- **Plain SVG files** in `@pix-ui/icons/svg/<name>.svg` for Angular, Vue or HTML, with the same
  `pix-icon--<animation>` and `pix-icon--<trigger>` classes. Add `@pix-ui/icons/intents.css`
  for `pix-icon--intent`.
- **Catalog** at `@pix-ui/icons/catalog`: names, React exports, tags and SVG markup for pickers.
- `createIcon(name, nodes)` makes your own icons that work the same way.

## Building

`node build.mjs` generates everything in `dist/` from the `lucide-static` dev dependency (pinned),
`src/pix-icons.mjs` and the intent animations in `src/intents.mjs`. Never edit `dist/`. To update Lucide, bump `lucide-static` and rebuild;
the build fails if a PIX original's name collides with a Lucide icon.

## License

MIT for PIX. Lucide icons are ISC, and some of them come from Feather (MIT). Both notices are in
[LICENSE](LICENSE), which ships in the package.
