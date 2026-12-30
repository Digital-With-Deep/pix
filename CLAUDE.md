# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

PIX (Primitives for Intelligent eXperiences) is an open-source design system for AI products, shipped from one token source to every platform. It's a pnpm monorepo (`packages/*`) publishing five npm packages under the `@pix-ui/*` scope.

## Commands

```sh
pnpm install
pnpm build          # builds all packages in dependency order (tokens → css → react/react-native)
pnpm test           # scripts/smoke-test.mjs — requires a build first
pnpm typecheck      # tsc --noEmit across packages
pnpm changeset      # add a changeset with your PR (required for release)
```

- **Build one package:** `pnpm --filter @pix-ui/tokens run build` (same for `css`, `react`, `react-native`).
- **Mostly one smoke script.** `pnpm test` runs `scripts/smoke-test.mjs`, then `scripts/contrast-test.mjs` (WCAG contrast of text, field borders and the focus ring on every surface, computed from the built tokens), then `scripts/design-test.mjs` (text sizes, weights, gaps and corners stay on the scales, and every token a component reads exists), then the `node --test` unit tests of `@pix-ui/adapters` (`pnpm --filter @pix-ui/adapters test`). The smoke script loads every package (ESM + CJS), server-renders every React component with minimal props, checks `window.PIX` from the `<script>` bundle, verifies no legacy product names (`PACT`, `ReconBench`, etc.) leaked into `dist/`, and asserts token invariants (resolved aliases, unitless RN numbers). It reads from `dist/`, so **run `pnpm build` first** or it will fail on missing files.

## Build pipeline (order matters)

The packages form a strict chain — building out of order produces stale output:

1. **`@pix-ui/tokens`** — `src/pix.tokens.json` is the **single source of truth** for color, type, spacing, radius, shadow, motion. `build.mjs` (zero dependencies) resolves `{alias}` references per theme and emits every platform: CSS vars, SCSS, JS/TS (ESM+CJS+`.d.ts`), JSON, React Native (unitless numbers), iOS (Swift/SwiftUI), Android (XML + values-night + Compose Kotlin), and Flutter (Dart). **Never hand-edit `dist/` — edit the JSON and rebuild.**
2. **`@pix-ui/css`** — `build.mjs` reads `@pix-ui/tokens/css` from the tokens `dist/`, concatenates it with `src/base.css` + `src/components.css` into `dist/pix.css`.
3. **`@pix-ui/react`** — `tsup` builds ESM as one module per component (`dist/components/<Dir>/<File>.js` + `dist/chunks/`, with `dist/index.js` only re-exporting, so apps tree-shake whole modules), a single-file CJS, and a minified `pix.global.js` IIFE (exposes `window.PIX`, maps `react`/`react-dom` to page globals), then copies hand-written `.d.ts` files and `cp ../css/dist/pix.css dist/styles.css`. **Depends on `@pix-ui/css` being built.**
4. **`@pix-ui/react-native`** — plain `tsc`; consumes tokens only (unitless RN export).
5. **`@pix-ui/icons`** — independent of the chain. `build.mjs` generates `dist/` (one ESM module per icon, CJS bundle, types, `catalog.js`, `svg/*.svg`, `animations.css`) from the pinned `lucide-static` dev dependency plus the PIX originals in `src/pix-icons.mjs` and the per-icon intent animations in `src/intents.mjs` (validated against each icon's shapes at build). The runtime (`src/runtime.js`) has no hooks; `src/runtime.d.ts` is the hand-written type source. Keep the Lucide ISC notice in `LICENSE`.
6. **`@pix-ui/adapters`** — independent of the chain: zero runtime dependencies, no React. `tsup` bundles ESM and copies the hand-written `src/index.d.ts`. Turns agent event streams (Vercel AI SDK, AG-UI, Google ADK) into plain props for `Conversation`, `ToolCall` and `ApprovalCard`.

## Conventions

- **React components** live in `packages/react/src/components/<Name>/` as `<Name>.jsx` (implementation) + a **hand-written** `<Name>.d.ts` (the public contract — this is the type source, not generated). New components must be exported from both `src/index.js` and `src/index.d.ts`.
- Components are written with `React.createElement` and **inline styles**, not CSS-in-JS or `.css` imports. Styling uses CSS variables with a literal fallback: `var(--fg1, #1c1917)`. Never use raw hex without the `var(--token, …)` wrapper.
- **React Native** components in `packages/react-native/src` should mirror the React component prop names; they consume `@pix-ui/tokens/react-native` via a `usePixTheme()` provider, not CSS vars.
- Every React component accepts a `loading` prop that renders a skeleton in its own footprint.

## Design rules (enforced in review, some in the smoke test)

- **Claim ≠ truth:** a model's claim (`--claim`, red) and the verified answer (`--truth`, emerald) never share a color; authored faults are amber (`--fault`).
- Identifiers, IDs, amounts, model and tool names are monospace.
- 4.5:1 text contrast in light **and** dark; controls/focus rings 3:1 (form fields use `--border-field`, focus uses `--focus-ring`; `--border` is for decorative edges only); keyboard-reachable with accessible names; reduced-motion respected.
- Text sizes, weights, gaps and corners come from the tokens (`scripts/design-test.mjs`). `--fg-muted` is for icons and marks, never words; quiet words use `--fg3`. Cards read `var(--radius-card, var(--radius-md))`.
- Screens follow the design guidelines in `apps/docs/content/docs/guidelines` (one decision, one primary button, no box inside a box, every state). A `<Compare name="x">` there renders `x.tsx` beside `x-avoid.tsx`; the `-avoid` half never reaches the registry or the MCP data.
- Agent apps in `examples/` follow `examples/AGENT_APPS.md`: Google ADK and Gemini, deployable to Google Cloud, with a technical design, architecture and sequence diagrams, a runbook, a workflow picture and screenshots.
- US English everywhere: color, neighbor, labeled, checked (not ticked), Dec 14 (not 14 Dec). `scripts/design-test.mjs` checks the common spellings.
- Sentence case, no exclamation marks, no emoji in product chrome.

## Releasing

Add a changeset (`pnpm changeset`) with every PR. Merging to `main` opens a "release packages" PR; merging that publishes to npm. First-time publish setup is in `docs/PUBLISHING.md`.
