# Using PIX components

PIX is an MIT-licensed design system for AI products. In a React app:

```bash
npm i @pix-ui/react
```

```jsx
import "@pix-ui/react/styles.css"; // once, at the app root
import { ApprovalCard } from "@pix-ui/react";
```

For Vue, Svelte, Angular or plain HTML use `@pix-ui/css` and its `pix-*` classes: see [html.md](html.md). For Expo and React Native use `@pix-ui/react-native`, which has fewer components.

## Which component

| You need | Use |
| --- | --- |
| A plan to approve | `PlanView` |
| Live steps | `ExecutionSteps` |
| One tool call | `ToolCall` |
| A decision from a person | `ApprovalCard` |
| What was done, with undo | `ActionHistory` |
| How far an agent may go | `AutonomySetting` |
| A chat thread | `Conversation`, `AIResponse`, `PromptInput`, `MessageActions` |
| Sources | `InlineCitation`, `SourcePanel` |
| How sure, in words | `ConfidenceBadge` |
| A full trace | `ExecutionTrace` |
| Tables, numbers, empty states | `DataTable`, `MetricCard`, `EmptyState` |

`ApprovalCard` has no state for sending, no reply or a changed price, and it always shows a risk level, "medium" unless you set another. When you need those, compose `Card`, `Button` and `Callout` instead.

Do not guess props. With the `pix` MCP server connected, call `get_component` first. Without it, read `https://pixui.digitalwithdeep.com/llms.mdx/docs/components/<name>/content.md`, for example `approval-card`. If you have neither, read the `.d.ts` files in `node_modules/@pix-ui/react/dist`.

```jsx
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
```

## Styling

- Read tokens with a fallback: `var(--fg1, #1c1917)`. Never a bare hex.
- Text inks: `--fg1` lead, `--fg2` support, `--fg3` detail. `--fg-muted` is for icons only.
- `--claim` for what a model said, `--truth` for what was verified, `--fault` for a known fault.
- Dark mode is `data-theme="dark"` on `<html>`. To follow the system, set it from `matchMedia("(prefers-color-scheme: dark)")`.
- `loading` on any component draws its skeleton in the same footprint.

## Whole screens

Finished layouts to start from are at https://pixui.digitalwithdeep.com/blocks/. Each installs with `npx shadcn@latest add https://pixui.digitalwithdeep.com/r/block-<name>.json`.
