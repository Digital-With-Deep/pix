# PIX examples

Open any `index.html` after `pnpm build` (they load the local builds from `packages/*/dist`), or serve the repo root: `npx serve .`

| Example | What it shows |
| --- | --- |
| `html-starter/` | Plain HTML with `@pix-ui/css` classes — no framework, no build step. |
| `ai-patterns/` | The three assistant surfaces: dedicated page, sidebar panel, inline entry points (`<script>` build, `window.PIX`). |
| `agent-review-console/` | A full product console for testing AI agents, built on PIX: the largest reference app here. Sample data only. |
| `agent-starter/` | A working agent screen: a mock agent streams text, runs a tool and asks for approval through `@pix-ui/adapters`, rendered with `Conversation`, `ToolCall`, `ApprovalCard` and `PromptInput`. Vite + React + TypeScript; run `pnpm --filter agent-starter dev` after `pnpm install && pnpm build`. |
