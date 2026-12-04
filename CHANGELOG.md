# Changelog

All notable changes to PIX are recorded here, newest first. The four `@pix-ui/*` packages
are versioned together and follow [semantic versioning](https://semver.org). Per-package
release notes are also written to `packages/*/CHANGELOG.md` by Changesets at publish time.

This file is the source for the [changelog page](https://pixui.digitalwithdeep.com/docs/changelog)
on the docs site — edit here, not there.

## Unreleased — PIX 0.3

PIX 0.3 work in progress. Each entry names its issue or pull request.

### Added

- **`MessageActions`** in `@pix-ui/react` ([#46](https://github.com/Digital-With-Deep/pix/issues/46)): a compact row of icon
  buttons under an agent message. Copy writes to the clipboard, with a fallback for browsers
  that block the Clipboard API, and shows "Copied". Regenerate, thumbs up and down, and Branch
  from here are each optional. A thumbs down can open a reason picker with chips and a comment
  box, reported through `onFeedbackReason`. Every button has an accessible name and a tooltip.
- `AIResponse` takes an `actions` slot and `Conversation` messages take an `actions` node, so a
  `MessageActions` row can sit under an answer or a chat turn (#46).
- **`PromptInput` attachments** (#46), all optional and backwards compatible:
  - A controlled list with `attachments` and `onAttachmentsChange`, or `defaultAttachments`
    when uncontrolled. `onAttach` gets the new files, with their `File`, for uploading.
  - Drag and drop onto the composer and pasting files or images into the text field.
  - `accept`, `multiple` and `maxFileSize`. Files that don't fit appear as red chips with the
    reason.
  - Upload states on each chip: `status` (`uploading`, `done`, `error`) and `progress`, with a
    progress bar. Send waits until uploads finish.
  - `showAttachButton` for a paperclip button, and `onAddScreenshot` for a camera button that
    attaches whatever your own capture function returns. PIX doesn't capture the screen.
  - Accessible names for the text field and remove buttons, a live region for added, rejected
    and removed files, and focus that stays put after a chip is removed.
- `@pix-ui/css` gains `pix-attachment*`, `pix-message-action*` and `pix-prompt--dragging`
  classes.
- **A2UI basic catalog in `@pix-ui/a2ui`** ([#43](https://github.com/Digital-With-Deep/pix/issues/43)): the PIX catalog now renders the
  A2UI (Agent-to-User Interface) 1.0 basic catalog's inputs and containers, with the basic catalog's
  property names, so an agent can ask a person for input on a PIX surface:
  - `TextField` (PIX `TextField`, or `Textarea` for long text), `CheckBox` (`Checkbox`),
    `ChoicePicker` (`RadioGroup`, `Select` or `MultiSelect`), `Slider` (`Slider`) and
    `DateTimeInput` (`DateField`).
  - Input values are two-way bound to the data model: what a person types, ticks, picks or drags
    is written to the bound path at once and travels to the agent with the next action.
  - Failed `@checks` show their message on the field, and a `required` check adds the required
    marker. New validation functions: `regex`, `length`, `numeric` and `email`.
  - `Image`, `Tabs` (PIX `Tabs`), `Modal` (PIX `Dialog`) and `List`.
- **`Slider`** in `@pix-ui/react`: a native range input styled with PIX tokens, with a label, the
  current value in monospace, optional minimum and maximum labels, a step or a continuous range,
  a value formatter that screen readers also announce, and a hint or error.
- **`DateField`** in `@pix-ui/react`: the browser's native date, time and date-and-time inputs with
  the PIX label, hint, error and required marker. It reads ISO (International Organization for
  Standardization) 8601 values and shows values with a time zone in local time.
- `RadioGroup` gains `hint` and `error`.
- `pnpm test` runs a token contrast test (`scripts/contrast-test.mjs`) that recomputes body and
  secondary text (4.5:1), field borders, the invalid border and the focus ring (3:1) on every
  surface from the built tokens, and lists any pair that falls short.
- The screenshot workflow also checks every live example on the component pages for form
  controls and buttons without an accessible name and images without alt text
  (`scripts/a11y-pages.mjs`).
- **`ExecutionSteps`** in `@pix-ui/react` and `pix-execution` classes in `@pix-ui/css`: a
  collapsible checklist of the steps an agent is running, headed by how many are done. The
  running step spins, a finished step's check pops in, the count ticks up and the list slides
  open and closed; reduced motion turns the animation off. A polite live region announces the
  running step.
- **`Tree`** in `@pix-ui/react` and `pix-tree` classes in `@pix-ui/css`: a navigable tree of
  nested items, such as projects and subprojects or groups of channels. Rows have icons, elbow
  guides, a selected state, unread dots, counts, hover actions and an optional add row ("New
  channel"). Parents collapse with an animated chevron. It follows the ARIA tree pattern, with
  arrow keys, Home and End, and typeahead.
- **`SecondaryNav`** and **`NavRail`** in `@pix-ui/react`, and `pix-rail` and `pix-snav` classes in
  `@pix-ui/css`: a two-level sidebar. The icon rail picks the app's area, with tooltips on hover
  and focus and dots or counts for new activity; the titled panel lists the views inside it, with
  icons, counts, tags, sections, header actions and a footer slot. A `Tree` goes in the panel for
  groups people make.
- **`ModelSelector`** in `@pix-ui/react`: a model picker for long lists. Past eight models a
  search field turns on by itself and matches names, ids, providers, tags and keywords, with the
  matched letters bolded. Models are grouped by provider under sticky headings, recent models can
  be listed first, and each row gives its description and tags the full width instead of
  squeezing them beside a badge. It opens on the side with more room, has `compact` and `inline`
  forms, and follows the listbox pattern with arrow keys, Page Up and Down, Home, End and
  typeahead. `PromptInput` now uses it for its model picker.
- **`@pix-ui/icons`**, a new package: 2,192 SVG icons, 2,177 from Lucide and 15 PIX originals for
  agent interfaces (`agent`, `thinking`, `tool-call`, `trace`, `claim`, `claim-verified`,
  `grounded`, `guardrail`, `human-in-loop` and more). One ES module per icon, so apps ship only
  what they import. Eight opt-in animations (spin, pulse, beat, bounce, wiggle, nudge, pop, draw)
  play on a loop, once, or on hover and focus, and stop under reduced motion. 70 icons also act
  out what they mean with `animation="intent"`: a bell rings, a lock opens, a chart's bars grow,
  an approval gate raises its arm. Plain SVG files, `animations.css` and `intents.css` cover
  non-React apps. New docs page with a searchable gallery.

### Changed

- **Relay**, the human-in-the-loop inbox, is rebuilt on the agent components ([#44](https://github.com/Digital-With-Deep/pix/issues/44)).
  Each request is a `ToolCall` held for approval with an `ApprovalCard` inside: approve, edit the
  values or reject with a reason. An approved call runs in place, an erasure runs as a `PlanView`,
  and executed actions keep an Undo button in `ActionHistory` for ten minutes. A new Autonomy
  folder sets, with `AutonomySetting`, which kinds of action the agent may take without asking,
  and a `ConfidenceBadge` states how far to trust each proposal. The wait timers, metrics,
  `AuditLog`, `ExecutionTrace` and `InvariantPanel` stay. Notifications now use `ToastProvider`.
- **Lumen**, the AI chat assistant, is rebuilt on `Conversation` ([#44](https://github.com/Digital-With-Deep/pix/issues/44)). Each turn shows its
  tool calls as `ToolCall` rows, then streams its answer token by token as Markdown in
  `AIResponse`, with Stop and Regenerate. The first answer has numbered `InlineCitation` markers
  that highlight the matching row in a `SourcePanel`, where each source is checked once the answer
  lands. Follow-ups are asked in `PromptInput` or picked from suggestions.
- **Blocks page**: it opens on **Lynx**, and every block has its own link, such as
  [/blocks/lynx/](https://pixui.digitalwithdeep.com/blocks/lynx/), that selects its tab and
  survives a refresh. The full-screen demos moved to `/blocks/preview/<name>/`.
- **Use this template** on each block hands it to a coding agent: copy a prompt for Claude Code,
  Codex, Cursor or any agent, copy a `claude` or `codex` command that starts the agent with that
  prompt, open it in Cursor, or copy `npx shadcn@latest add .../r/block-<name>.json`. Every block
  is now a registry item, `block-<name>`, holding the screen as one file that imports only React
  and `@pix-ui/react`; the Code tab shows that same file.

### Fixed

- Form field borders now meet the 3:1 non-text contrast of WCAG (Web Content Accessibility
  Guidelines) 2.1 success criterion 1.4.11 on every surface, in light and dark ([#45](https://github.com/Digital-With-Deep/pix/issues/45)). Most had been
  1.2:1 to 1.5:1. New colour tokens in `@pix-ui/tokens`: `border-field` (3.34:1 or more in
  light, 3.40:1 or more in dark), `border-field-hover` and `focus-ring` (5.03:1 and 7.89:1 or more).
  `TextField`, `Textarea`, `Select`, `MultiSelect`, `SearchField`, `Checkbox`, `RadioGroup`, the
  off `Switch` track and `PromptInput` use them in `@pix-ui/react`, as do the matching `pix-*`
  classes in `@pix-ui/css` and `TextInput`, `PromptInput` and `Switch` in
  `@pix-ui/react-native`. Cards, tables and dividers keep the lighter `border`. The focus border
  and the global `:focus-visible` outline move from `accent` (2.54:1 on white) to `focus-ring`.
  `PromptInput` now shows a focus border, and CSS fields gain a hover border.
- `Switch` without a `label` dropped its `aria-label`, so a bare switch had no accessible name. It
  now passes `aria-label` and `aria-labelledby` to the track. `AuditLog` histogram bars are
  labelled with their time bucket and event count ([#45](https://github.com/Digital-With-Deep/pix/issues/45)).

## Unreleased — PIX 0.2

PIX 0.2: components for agent interfaces, the everyday basics around them, and new ways to build
with PIX from AI coding tools and agent frameworks. Each entry names its pull request.

### Added

- **Agent interface components** in `@pix-ui/react` ([#32](https://github.com/Digital-With-Deep/pix/pull/32)):
  - `ApprovalCard`, the human-in-the-loop (HITL) step: what an agent wants to do, the risk,
    whether it can be undone, a before and after table, evidence chips and an optional countdown.
    Approve, reject (optionally with a required reason) or edit the values inline. A decided card
    stays as a receipt.
  - `ToolCall`: one tool call with its name, status (queued, running, done, failed or waiting for
    approval), input, output, error, duration and a Retry button. It opens by itself when it needs
    attention.
  - `Conversation`: a chat thread that keeps streaming text in view, stops following when the
    reader scrolls up and offers a jump back to the latest message. Turns can hold any PIX
    component.
  - `Markdown`: a renderer for model output with no dependencies. It builds React elements, never
    injects HTML (HyperText Markup Language), and holds back half-written syntax while it streams.
  - `AIResponse` streams: the new `streaming` status renders text as Markdown with a caret and a
    Stop button, and a new `markdown` prop (on by default) turns Markdown rendering on or off.
- **Trust loop components** ([#33](https://github.com/Digital-With-Deep/pix/pull/33)), showing what an agent plans, what an answer rests on, how
  far to trust it and what the agent already did:
  - `PlanView`: the steps an agent intends to take, with substeps and per-step status, and
    Proceed, Edit plan and Do it myself before it runs, then live progress and a summary.
  - `InlineCitation` and `SourcePanel`: a numbered source marker next to a claim, and a panel of
    sources with the quoted passage, each marked verified, unverified or contradicted.
  - `ConfidenceBadge`: confident, low confidence, needs review or check failed, with an optional
    score, scope and reason. It is also in `@pix-ui/react-native`, where the reason shows on tap.
  - `ActionHistory`: what agents did, newest first, with an Undo button while each action's
    undo window is open, and filters by agent and status.
  - `AutonomySetting`: a four-level control for how far an agent may go on a task without asking,
    from Suggest only to Act on its own.
  - The Sentinel block now uses `ConfidenceBadge` and the citation components.
- **Basics pack** ([#34](https://github.com/Digital-With-Deep/pix/pull/34)), the everyday parts a product needs around the agent components, so
  teams don't need a second UI (user interface) kit:
  - `Dialog`: a modal with focus trapping, Escape to close, focus returned to the opener, sizes,
    and an `alertdialog` role for destructive confirmations.
  - `Popover` and `Tooltip`: anchored overlays. Tooltip waits 400 ms on hover and opens at once on
    keyboard focus.
  - `Toast`, `ToastProvider` and `useToast()`: stacked notifications in the PIX tones (info,
    truth, claim and warn). A toast with an action stays until dismissed, so keyboard users can
    reach its button.
  - `TextField`, `Textarea` and `Checkbox`: label, hint, error, required marker, a character
    count, and an indeterminate checkbox state.
  - `Card`: title, description, header action, body and footer.
  - `@pix-ui/css` gains matching `pix-card__*`, `pix-field__*` and `pix-checkbox*` classes.
- **Ways in for AI coding tools** ([#35](https://github.com/Digital-With-Deep/pix/pull/35)):
  - `@pix-ui/mcp`, an MCP (Model Context Protocol) server with no runtime dependencies. Run
    `npx @pix-ui/mcp`, or add it to Claude Code with `claude mcp add pix -- npx -y @pix-ui/mcp`.
    It gives an agent three tools: `list_components`, `get_component` (props, imports, docs text
    and example source) and `suggest_component` (ranks components for a plain-language
    description of a screen).
  - A shadcn-compatible registry: every docs example is published as an item, and
    `npx shadcn add https://pixui.digitalwithdeep.com/r/<example>.json` installs `@pix-ui/react`
    and adds that example to the project.
  - A "Use PIX with AI coding tools" docs page covering the registry, the MCP server and
    `llms.txt`.
- **`@pix-ui/adapters`** ([#36](https://github.com/Digital-With-Deep/pix/pull/36)): turns agent event streams into PIX
  props with a pure `applyEvent(state, event)` reducer that works with `useReducer`. It reads
  Vercel AI SDK (software development kit) UI message stream parts, AG-UI (Agent-User Interaction
  protocol) events and Google ADK (Agent Development Kit) events, and produces messages for
  `Conversation` and props for `ToolCall` and `ApprovalCard`, with helpers for resolving
  approvals and reading a server-sent events (SSE) stream. No dependencies and no React import.
- **`examples/agent-starter`** ([#36](https://github.com/Digital-With-Deep/pix/pull/36)): a Vite, React and TypeScript
  project with a mock agent (no network, no keys) that streams text, runs a tool call and stops
  on an approval card before it acts. Docs gain "Connect an agent" and "Agent starter" guides.
- **`@pix-ui/a2ui`** ([#37](https://github.com/Digital-With-Deep/pix/pull/37)): a PIX catalog and React renderer for A2UI
  (Agent-to-User Interface) v1.0, the open protocol for interfaces that an agent describes. It
  handles surface, component and data model messages, resolves data bindings and functions, and
  sends approve, reject and edit on an `ApprovalCard` back to the agent as actions. A new docs page
  lists the supported components and what is not mapped yet.
- **Agent layouts** on the Blocks page ([#38](https://github.com/Digital-With-Deep/pix/pull/38)), each copyable from its Code tab:
  - Copilot, an agent chat app with tool calls in the thread, an approval card and a live plan.
  - Approvals, an approvals desk with bulk approve, undo and per-task autonomy.
  - Research, a cited research assistant with per-claim confidence and a source panel.
  - Workspace, the settings page where a team sets up an agent.
- **Helm**, a new block that shows a COO's (Chief Operating Officer's) working day at a fictional
  company run as a system of action rather than only a system of intelligence. Agents do the work
  in the background and bring forward only the decisions a person must make: a decision queue of
  approval cards, a Running now panel of live tool calls and a plan, a "Done without you" action
  history with undo, autonomy per agent, and a chief of staff agent to ask. Approving a decision
  starts its tool call.
- A "Use PIX with Claude" docs page ([#38](https://github.com/Digital-With-Deep/pix/pull/38)): add the PIX MCP server to Claude Code, install
  components from the registry, use `llms.txt`, start from a `CLAUDE.md` snippet and try starter
  prompts.
- A screenshot workflow ([#38](https://github.com/Digital-With-Deep/pix/pull/38)): `pnpm screenshots` renders light and dark PNG (Portable
  Network Graphics) images of the new components and layouts from the static docs build, and a
  GitHub Actions workflow publishes them to the `pix-screenshots` branch.
- Component pages now show multiple captioned states and variants per component, with usage
  guidance (when to use, anatomy, accessibility) alongside the live preview and prop table.
- A component showcase on the docs home page, built from real PIX components in light and dark.
- This changelog, published as a docs page generated from `CHANGELOG.md`.
- The PIX mark in the navigation bar, as the favicon, and on the social preview image.

### Fixed

- Links are only rendered for safe schemes in `Markdown`, `AIResponse` citations and
  `ApprovalCard` evidence: `http`, `https`, `mailto`, same-site paths and anchors. Anything else,
  such as a `javascript:` link or a protocol-relative `//` link, renders as plain text ([#32](https://github.com/Digital-With-Deep/pix/pull/32)).
- `Markdown` no longer freezes the page when a stream pauses on a line that is only `|` (the start
  of a table) or on an indented list item with no parent ([#32](https://github.com/Digital-With-Deep/pix/pull/32)).
- `Markdown` no longer loops forever on nested inline syntax, such as a link inside bold text,
  which had run the docs build out of memory ([#32](https://github.com/Digital-With-Deep/pix/pull/32)).

## 2026-10-06 — Custom domain and repository hygiene

### Added

- The docs site is served from the custom domain `pixui.digitalwithdeep.com`, in addition to the
  Firebase default URLs.

### Changed

- Firebase and Google Cloud service-account key files are ignored by git so they cannot be
  committed by accident.

## 2026-09-28 — Docs site and framework starters

### Added

- Documentation site (`apps/docs`) built with Fumadocs and exported as static files for
  Firebase Hosting, deployed automatically on every push to `main`.
  - Live component previews with a copyable code tab, driven by an example registry.
  - Prop tables generated from each component's hand-written `.d.ts` contract.
  - Getting started, install guides for Next.js, Vite and Angular, dark mode, design principles
    and a CSS class reference.
  - Component pages for Button, Badge, Callout, Alert, Tabs, Select, DataTable, MetricCard,
    AIResponse and PromptInput, with a build check that fails on a reference to a missing
    preview or component.
- Framework starters — Next.js (App Router), Vite + React and Angular projects that install PIX
  from npm.
- Continuous integration that builds the docs and the React starters, then deploys the docs.

### Fixed

- The docs test script runs on every supported Node.js version, not only Node 21 and newer.

## 0.1.0 — 2026-09-26

### Added

- Initial public release of the four packages:
  - `@pix-ui/tokens` — one token source generating CSS variables, SCSS, JS/TS, JSON, iOS
    (Swift/SwiftUI), Android (XML + Jetpack Compose), Flutter and React Native, with light and
    dark values for every colour.
  - `@pix-ui/css` — framework-agnostic `pix-*` classes for Vue, Svelte, Angular or plain HTML.
  - `@pix-ui/react` — React components for AI products: responses, thinking traces, prompt
    inputs, data tables, metrics and app primitives, shipped as ESM, CommonJS and a `window.PIX`
    script build, each typed by a hand-written contract.
  - `@pix-ui/react-native` — a theme provider and native components for iOS and Android.
- Dark mode across every platform: `data-theme="dark"` on the web, the device setting on native.
