# PIX examples

Open any `index.html` after `pnpm build` (they load the local builds from `packages/*/dist`), or serve the repo root: `npx serve .`

| Example | What it shows |
| --- | --- |
| `html-starter/` | Plain HTML with `@pix-ui/css` classes — no framework, no build step. |
| `ai-patterns/` | The three assistant surfaces: dedicated page, sidebar panel, inline entry points (`<script>` build, `window.PIX`). |
| `agent-review-console/` | A full product console for testing AI agents, built on PIX: the largest reference app here. Sample data only. |
| `agent-starter/` | A working agent screen: a mock agent streams text, runs a tool and asks for approval through `@pix-ui/adapters`, rendered with `Conversation`, `ToolCall`, `ApprovalCard` and `PromptInput`. Vite + React + TypeScript; run `pnpm --filter agent-starter dev` after `pnpm install && pnpm build`. |
| `refund-desk/` | An agent app on Google's Agent Development Kit (ADK) and Gemini: it settles clear refunds and brings a person the few it shouldn't decide alone. Runs with no key, deploys to Google Cloud, and comes with its design documents. |
| `expense-agent/` | An agent app on ADK and Gemini that approves, denies or escalates expenses by policies that people change on a page, with a trial run before a change counts. Runs with no key, deploys to Google Cloud, and comes with its design documents. |

Agent apps follow the list in [AGENT_APPS.md](AGENT_APPS.md): Google's agent kit, design documents, diagrams and screenshots.
