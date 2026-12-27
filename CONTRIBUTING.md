# Contributing to PIX

Thanks for helping build **PIX — Primitives for Intelligent eXperiences**.

## Pick something

- **Issues labeled [good first issue](https://github.com/Digital-With-Deep/pix/labels/good%20first%20issue)** name the files to touch and how to check the result. Comment on one before you start so two people don't do the same work.
- **A bug or a missing state:** open an issue with the component name, the browser and a screenshot.
- **A new component:** open an issue first and say which screen needs it. PIX adds a component when a real agent screen can't be built without it.
- **The agent UI skill** is plain Markdown in `plugins/pix-agent-ui`. If it gave your agent bad advice, send the prompt and what it built.

## Setup

```sh
pnpm install
pnpm build      # tokens → css → react, react-native
pnpm test       # smoke test: loads every package, renders every React component
pnpm typecheck
```

## Where things live

| Path | What |
| --- | --- |
| `packages/tokens/src/pix.tokens.json` | The single source of truth for color, type, spacing, radius, shadow, motion. `build.mjs` generates every platform. |
| `packages/css/src` | Element defaults and `pix-*` classes for non-React use. |
| `packages/react/src/components/<Name>/` | `<Name>.jsx` (implementation) + `<Name>.d.ts` (the public contract). Export new files from `src/index.js` and `src/index.d.ts`. |
| `packages/react-native/src` | Native implementations; aim for the same prop names as the React component. |
| `plugins/pix-agent-ui` | The skill that teaches coding agents to design agent screens, also listed in `.claude-plugin/marketplace.json`. |
| `examples/` | Static pages that load the local builds. |

## Rules of the system

- Style with tokens (`var(--accent)`, `usePixTheme().color.accent`), never raw hex, and keep the fallback in React inline styles (`var(--fg1, #1c1917)`).
- Text meets 4.5:1 contrast in light **and** dark; controls and focus rings 3:1.
- Identifiers, IDs, amounts, model and tool names are monospace.
- An AI claim and the ground truth never share a color (`--claim` vs `--truth`).
- Every interactive element is reachable by keyboard and has an accessible name.
- Sentence case, no exclamation marks, no emoji in product chrome.

## Releasing

Add a changeset (`pnpm changeset`) with your PR. Merging to `main` opens a "release packages" PR; merging that publishes to npm.

By contributing you agree your work is released under the MIT License and to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
