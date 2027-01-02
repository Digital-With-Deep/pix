<p align="center"><img src="assets/pix-mark.svg" width="56" height="56" alt=""></p>

<h1 align="center">PIX</h1>
<p align="center"><b>The design system for screens where people and AI agents work together</b><br>Approvals, live progress, cited answers and undo, plus the buttons, tables and forms every product needs.</p>

<p align="center">
<a href="https://www.npmjs.com/package/@pix-ui/react"><img alt="npm" src="https://img.shields.io/npm/v/@pix-ui/react?label=%40pix-ui%2Freact"></a>
<a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-10b981"></a>
</p>

<p align="center"><a href="https://pixui.digitalwithdeep.com/docs/">Docs</a> · <a href="https://pixui.digitalwithdeep.com/docs/guidelines/">Guidelines</a> · <a href="https://pixui.digitalwithdeep.com/blocks/">Blocks</a> · <a href="https://pixui.digitalwithdeep.com/demo/bank/">Demo</a> · <a href="https://pixui.digitalwithdeep.com/themes/">Themes</a></p>

<img src="assets/marketing/would-you-approve.png" alt="Two approval requests. On the left, a dialog says: Are you sure? The agent wants to use a tool. Yes, No. On the right, a PIX approval card names the refund, the order, the reason, the amount before and after, and says that it cannot be undone.">

An agent wants to refund $184. Which request would you approve? The one on the right is a single PIX component, `ApprovalCard`.

## Try it in a minute

**Teach your coding agent.** The PIX skill shows Claude Code, Codex, Cursor and other agents how to design and review agent screens, in any framework:

```bash
npx skills add Digital-With-Deep/pix --skill pix-agent-ui
```

Then ask: *"Build the approval screen for our refund agent"*, or *"Review this page with the pix-agent-ui checklist and fix what fails."*

<details>
<summary>Install it as a Claude Code plugin, with the PIX MCP server included</summary>

```bash
claude plugin marketplace add Digital-With-Deep/pix
claude plugin install pix-agent-ui@pix-design
```

</details>

**Or build with the components.** React 18 or later:

```bash
npm i @pix-ui/react
```

```jsx
import "@pix-ui/react/styles.css";
import { ApprovalCard } from "@pix-ui/react";

export function RefundRequest({ approve, reject }) {
  return (
    <ApprovalCard
      title="Refund a duplicate charge"
      agent="support-agent"
      target="Order 88213"
      reason="The same card was charged twice, 40 seconds apart."
      risk="medium"
      reversible={false}
      changes={[{ field: "Refund", before: "$0.00", after: "$184.00" }]}
      approveLabel="Refund $184.00"
      onApprove={approve}
      onReject={reject}
    />
  );
}
```

**Or start from a finished screen.** Every [block](https://pixui.digitalwithdeep.com/blocks/) opens in your coding agent from its **Use this template** button.

If PIX saves you time, a star helps other people find it.

## See it in a whole product

[![The home page of Larkwell, a made-up bank: balance, accounts, things to do and a credit card, with a label that says it is a demo.](assets/marketing/demo-bank.png)](https://pixui.digitalwithdeep.com/demo/bank/)

[Larkwell](https://pixui.digitalwithdeep.com/demo/bank/) is a made-up business bank built with PIX: accounts, cards, bills, invoices, payroll and books, more than 80 pages in all. Every dollar is pretend, and there is no sign-up. [Its code](apps/docs/demos/bank) is in this repo.

## Four moments every agent has

| Moment | The person asks | PIX component |
| --- | --- | --- |
| Before | What will it do? | [`PlanView`](https://pixui.digitalwithdeep.com/docs/components/plan-view/) |
| During | Is it still on track? | [`ExecutionSteps`](https://pixui.digitalwithdeep.com/docs/components/execution-steps/) |
| Waiting | What do you need from me? | [`ApprovalCard`](https://pixui.digitalwithdeep.com/docs/components/approval-card/) |
| After | What changed, and can I take it back? | [`ActionHistory`](https://pixui.digitalwithdeep.com/docs/components/action-history/) |

The reasoning behind them, with live examples of what to do and what to avoid, is in the [design guidelines](https://pixui.digitalwithdeep.com/docs/guidelines/).

## Packages

| Package | For | Install |
| --- | --- | --- |
| [`@pix-ui/tokens`](packages/tokens) | Every platform: CSS vars, SCSS, JS/TS, JSON, **iOS** (Swift/SwiftUI), **Android** (XML + Compose), **Flutter**, React Native | `npm i @pix-ui/tokens` |
| [`@pix-ui/css`](packages/css) | Any web framework or plain HTML — `pix-*` classes | `npm i @pix-ui/css` |
| [`@pix-ui/react`](packages/react) | React 18+ / Next.js — 118 components | `npm i @pix-ui/react` |
| [`@pix-ui/icons`](packages/icons) | 2,192 SVG icons for React and plain HTML, tree-shakable, with opt-in animations | `npm i @pix-ui/icons` |
| [`@pix-ui/react-native`](packages/react-native) | iOS & Android via React Native / Expo | `npm i @pix-ui/react-native` |
| [`@pix-ui/mcp`](packages/mcp) | AI coding tools (Claude Code, Cursor) — an MCP server for the PIX docs | `npx @pix-ui/mcp` |
| [`@pix-ui/adapters`](packages/adapters) | Agent event streams (Vercel AI SDK, AG-UI, Google ADK) to PIX props, no dependencies | `npm i @pix-ui/adapters` |
| [`@pix-ui/a2ui`](packages/a2ui) | Agents that speak A2UI (Agent-to-User Interface) — PIX catalog and React renderer | `npm i @pix-ui/a2ui` |

## Without React

**No build step** — `<script>` tags expose `window.PIX`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@pix-ui/react/dist/styles.css">
<script src="https://cdn.jsdelivr.net/npm/react@18/umd/react.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/react-dom@18/umd/react-dom.production.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@pix-ui/react/dist/pix.global.js"></script>
<script>
  const { Button } = window.PIX;
  ReactDOM.createRoot(document.getElementById("app")).render(React.createElement(Button, null, "Hello"));
</script>
```

**Vue, Svelte, Angular, HTML** — `import "@pix-ui/css"` and use `<button class="pix-btn pix-btn--filled">`.

**React Native** — wrap in `<PixProvider>` and use `@pix-ui/react-native`.

**SwiftUI / Compose / Flutter** — copy `node_modules/@pix-ui/tokens/dist/{ios,compose,flutter}` into your app: `Color.Pix.accent`, `PixLightColors.accent`, `PixColors.light.accent`.

Dark mode everywhere: `data-theme="dark"` (web), device setting (native).

## Components

The ones people use most. The [component pages](https://pixui.digitalwithdeep.com/docs/components/button/) have all of them, with props and live examples.

| Group | React | React Native |
| --- | --- | --- |
| **AI** | `AIResponse` `Conversation` `MessageActions` `Markdown` `ToolCall` `ApprovalCard` `ThinkingTrace` `PromptInput` `PlanView` `ExecutionSteps` `InlineCitation` `SourcePanel` `ConfidenceBadge` `AutonomySetting` `InferenceChain` `ExecutionTrace` `FingerprintDiff` `InvariantPanel` `CodeEditor` `InlineCode` | `AIResponse` `ThinkingTrace` `PromptInput` `ConfidenceBadge` |
| **Data** | `DataTable` `MetricCard` `BarChart` `RateBars` `CoverageMatrix` `StageFlow` `TaxonomyTree` `AuditLog` `ActionHistory` `UsageMeter` | `MetricCard` |
| **Inputs** | `Button` `TextField` `Textarea` `Checkbox` `Select` `MultiSelect` `ModelSelector` `RadioGroup` `Slider` `DateField` `Switch` `SearchField` `GlobalSearch` `SavedSearch` `FormActions` `ProviderConfig` | `Button` `Switch` `TextField` |
| **Feedback** | `Alert` `AlertAction` `Callout` `Badge` `Toast` `ToastProvider` `Tooltip` `EmptyState` `Skeleton` `LicenseBanner` | `Callout` `Badge` `Skeleton` |
| **Layout & navigation** | `Page` `Breadcrumb` `Stack` `Grid` `Split` `Card` `Dialog` `Popover` `Tabs` `Menu` `Sidebar` `SecondaryNav` `NavRail` `Tree` `WorkspaceSwitcher` `Stepper` `Disclosure` `NextSteps` `GettingStarted` `Walkthrough` `PlanCard` `Avatar` `AvatarGroup` | `Stack` `Card` `Avatar` `Text` |

Every React component accepts `loading` to render a skeleton in its own footprint.

## Design principles

1. **Legible over impressive.** Verdicts in words, identifiers in monospace, no chart that exists only to look analytical.
2. **Show the work.** Reasoning, tool calls and sources sit one click from every answer.
3. **Claim ≠ truth.** What a model said (`--claim`, red) and the verified answer (`--truth`, emerald) never share a color; authored faults are amber (`--fault`).
4. **Calm chrome.** Zinc neutrals by default, one emerald accent used sparingly, sentence case, no emoji.
5. **Accessible by default.** 4.5:1 text contrast in both themes, keyboard reachable, reduced-motion respected.
6. **Light and modern.** PIX follows Chrome's [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance): one ES module per component so apps ship only what they import, `color-scheme` on every theme, and opt-in cascade layers (`@pix-ui/css/layered.css`).

## Examples

`examples/html-starter` (plain HTML) and `examples/ai-patterns` (assistant page, sidebar panel, inline entry points). The rest are in [`examples`](examples).

Minimal per-framework starters, each installing PIX from npm:

| Starter | Framework | Package |
| --- | --- | --- |
| [`examples/refund-desk`](examples/refund-desk) | An agent app on Google's Agent Development Kit (ADK) and Gemini, with a person in charge of the doubtful cases. Runs with no key | `@pix-ui/react` |
| [`examples/expense-agent`](examples/expense-agent) | An agent app on ADK and Gemini that approves, denies or escalates expenses by policies you change on a page. Runs with no key | `@pix-ui/react` |
| [`examples/nextjs`](examples/nextjs) | Next.js (App Router) | `@pix-ui/react` |
| [`examples/vite-react`](examples/vite-react) | Vite + React | `@pix-ui/react` |
| [`examples/angular`](examples/angular) | Angular (standalone components) | `@pix-ui/css` |
| [`examples/agent-starter`](examples/agent-starter) | Vite + React agent screen with a mock streaming agent (workspace package) | `@pix-ui/react`, `@pix-ui/adapters` |

## Layouts

Full screens built only from PIX components, ready to copy as a starting point. Preview each one at any width and read its source on the **[Blocks](https://pixui.digitalwithdeep.com/blocks/)** page; the source lives in [`apps/docs/app/(home)/blocks/preview`](apps/docs/app/(home)/blocks/preview). Each block also has a **Use this template** button that hands it to Claude Code, Codex or Cursor with a ready prompt, or installs it with `npx shadcn@latest add https://pixui.digitalwithdeep.com/r/block-<name>.json`.

<a href="https://pixui.digitalwithdeep.com/blocks/helm/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/marketing/helm-hero-dark.png">
  <img src="assets/marketing/helm-hero-light.png" alt="Helm, a PIX layout: an executive's morning in a system of action, with metrics, a decision queue of agent proposals and the agents running now">
</picture>
</a>

**Helm** shows what a system of action looks like: agents do the work overnight, and the executive only makes the decisions they bring forward. Every agent action is logged with an undo window, and each agent's autonomy is set per decision type.

<img src="assets/marketing/helm-trust-dark.png" alt="Helm's action history with undo, and per-agent autonomy settings">

| Layout | What it is | Built with |
| --- | --- | --- |
| [Helm](https://pixui.digitalwithdeep.com/blocks/helm/) | Executive command center (a system of action) | `ApprovalCard` `ToolCall` `PlanView` `ActionHistory` `AutonomySetting` `Conversation` |
| [Copilot](https://pixui.digitalwithdeep.com/blocks/copilot/) | Agent chat app | `Conversation` `ToolCall` `ApprovalCard` `PlanView` `Markdown` `PromptInput` |
| [Approvals](https://pixui.digitalwithdeep.com/blocks/approvals/) | Agent approvals desk | `ApprovalCard` `ActionHistory` `AutonomySetting` `Dialog` `ToastProvider` |
| [Research](https://pixui.digitalwithdeep.com/blocks/research/) | Cited research assistant | `InlineCitation` `SourcePanel` `ConfidenceBadge` `Tooltip` `Markdown` |
| [Workspace](https://pixui.digitalwithdeep.com/blocks/workspace/) | Agent settings | `Card` `TextField` `Textarea` `Checkbox` `AutonomySetting` `Popover` `Dialog` |
| [Relay](https://pixui.digitalwithdeep.com/blocks/relay/) | Human-in-the-loop inbox | `ApprovalCard` `ToolCall` `ActionHistory` `AutonomySetting` `PlanView` `AuditLog` |
| [Lumen](https://pixui.digitalwithdeep.com/blocks/lumen/) | AI chat assistant | `Conversation` `AIResponse` `ToolCall` `InlineCitation` `SourcePanel` `PromptInput` |

More on the Blocks page: Proofbench, Sentinel, Lens, Atlas, Forge, Beacon, Guardrail and Lynx. To copy one into a React app, take its `page.tsx`, swap the docs-only `ThemedShell` wrapper for a fragment, and import `@pix-ui/react/styles.css` once at the root. Helm, Copilot, Approvals, Research, Workspace and Relay style their layout inline; some of the others also use Tailwind utility classes.

## AI coding tools

- **Skill** — how to design agent screens, for any agent that supports skills: `npx skills add Digital-With-Deep/pix --skill pix-agent-ui`.
- **MCP (Model Context Protocol) server** — [`@pix-ui/mcp`](packages/mcp) lets your agent list components, read props and examples, and get suggestions: `claude mcp add pix -- npx -y @pix-ui/mcp`.
- **shadcn registry** — `npx shadcn add https://pixui.digitalwithdeep.com/r/button-variants.json` installs `@pix-ui/react` and drops a working example into your project. Every docs example is an item.
- **llms.txt** — the docs as plain text at [`/llms.txt`](https://pixui.digitalwithdeep.com/llms.txt) and [`/llms-full.txt`](https://pixui.digitalwithdeep.com/llms-full.txt).

Setup for each tool is in [Use PIX with AI coding tools](https://pixui.digitalwithdeep.com/docs/ai-tools/) and [Use PIX with Claude](https://pixui.digitalwithdeep.com/docs/use-with-claude/).

## Documentation

**[pixui.digitalwithdeep.com](https://pixui.digitalwithdeep.com)** — component reference, per-framework guides, and live previews. Built from [`apps/docs`](apps/docs) with Fumadocs and deployed to Firebase Hosting on every push to `main` (see [`docs/DEPLOY-DOCS.md`](docs/DEPLOY-DOCS.md)).

## Contributing

Fixes, examples and new components are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md) or an issue labeled [good first issue](https://github.com/Digital-With-Deep/pix/labels/good%20first%20issue). Released under the [MIT License](LICENSE).
