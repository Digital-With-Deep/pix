// The blocks shown on /blocks: their metadata, where their source lives, and
// how a coding agent takes one into another project. Zero dependencies beyond
// Node, like docs-content.mjs, so the registry build and tests can import it
// without the docs toolchain.
//
// Each block is a full-screen demo page at app/(home)/blocks/preview/<slug>/
// (served at /blocks/preview/<slug>/). /blocks/<slug>/ is the blocks page with
// that block's tab selected, so every demo has a link that survives a refresh.
// The first block in BLOCKS is the one /blocks opens on.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { docsRoot, siteUrl } from "./docs-content.mjs";

export const blocksDir = join(docsRoot, "app", "(home)", "blocks", "preview");

export const BLOCKS = [
  { slug: "lynx", title: "Lynx", kind: "Supply chain command center", blurb: "An app shell built around the Sidebar primitive — icon nav with Supply and Sales expanding into smoothly animated submenus, an AI ask bar, a quick summary, critical alerts, and orders/fulfillment charts.", parts: ["Sidebar", "SearchField", "Avatar", "Badge", "BarChart", "Button"] },
  { slug: "starter", title: "Starter", kind: "App starter template", blurb: "A whole app on the two-level sidebar, ready to make your own: a NavRail of areas (Home, Agents, Inbox, Tasks, Settings), a SecondaryNav of each area's views with a Tree of projects and channels, and a working page for every view, project and channel. The Breadcrumb follows wherever you are, the place lives in the URL so links, refresh and Back work, the sidebar turns into a drawer on phones, and Settings switches light and dark and the accent and gray colors. Channels are real threads: reply to a message or to one line of it, react, or make it a task. Where an agent needs a person, its draft is a form to change and send, and a short walkthrough shows new people around. The account pages come with it: sign in by password, passkey or an emailed code, two-step sign-in, sign up, verify, a first run, invites and password reset, with one place to connect your auth provider, plus team, security, AI and usage settings, no access and not found.", parts: ["NavRail", "SecondaryNav", "Tree", "Breadcrumb", "MetricCard", "ExecutionSteps", "Conversation", "ActionForm", "Walkthrough", "ActivityFeed", "Illustration", "Checkbox", "RadioGroup", "Tabs", "SocialButton", "VerificationCodeInput", "Stepper", "TagsInput", "QRCode", "ToastProvider"] },
  { slug: "orbit", title: "Orbit", kind: "Agent workspace", blurb: "A team workspace with one channel per agent job: a NavRail and SecondaryNav with a Tree of projects and channels, a breadcrumb that follows the selection, the agent's plan as live ExecutionSteps, and a composer with a searchable model picker. Icons come from @pix-ui/icons and act out what they mean.", parts: ["NavRail", "SecondaryNav", "Tree", "Breadcrumb", "ExecutionSteps", "PromptInput", "ModelSelector", "UsageMeter", "AvatarGroup"] },
  { slug: "lumen", title: "Lumen", kind: "AI chat assistant", blurb: "A chat over an uploaded file: each turn runs its tool calls, then streams a Markdown answer token by token, with numbered citations tied to a source panel that checks every source once the answer lands. Ask follow-ups, stop or regenerate.", parts: ["Conversation", "AIResponse", "Markdown", "ToolCall", "InlineCitation", "SourcePanel", "ConfidenceBadge", "PromptInput"] },
  { slug: "proofbench", title: "Proofbench", kind: "LLM eval console", blurb: "Experiments, scores and coverage for an eval suite — tables, charts, a coverage grid and a run diff.", parts: ["DataTable", "BarChart", "RateBars", "CoverageMatrix", "ExecutionTrace", "FingerprintDiff", "Tabs"] },
  { slug: "sentinel", title: "Sentinel", kind: "Agent run console", blurb: "Watch an agent run: its plan as live steps under a breadcrumb trail, the pipeline stages, a step-by-step execution trace, guardrail checks, a usage budget, the actions it took with undo, and how much it may do on its own.", parts: ["StageFlow", "ExecutionTrace", "InvariantPanel", "ActionHistory", "AutonomySetting", "AuditLog", "TaxonomyTree", "UsageMeter", "ExecutionSteps", "Breadcrumb"] },
  { slug: "lens", title: "Lens", kind: "AI code review", blurb: "An AI review of a change: the diff, a summary with its reasoning, automated checks, and a claim set against the truth.", parts: ["CodeEditor", "FingerprintDiff", "InvariantPanel", "AIResponse", "Callout", "InlineCode"] },
  { slug: "atlas", title: "Atlas", kind: "RAG knowledge assistant", blurb: "Ask a question over a knowledge base: a cited answer, the retrieved source chunks, a collection tree that scopes the next search, and the retrieval-to-answer chain.", parts: ["AIResponse", "InferenceChain", "Tree", "Disclosure", "Callout", "SearchField", "Badge"] },
  { slug: "forge", title: "Forge", kind: "Prompt playground", blurb: "Iterate a prompt across two models side by side — a searchable model picker, params, streamed completions, a config diff and run metadata.", parts: ["PromptInput", "AIResponse", "ModelSelector", "Switch", "RadioGroup", "FingerprintDiff", "Tabs"] },
  { slug: "beacon", title: "Beacon", kind: "LLM observability", blurb: "Production monitoring for a deployed model: request volume, latency and cost metrics, per-route success, a request log and a drift alert.", parts: ["MetricCard", "BarChart", "RateBars", "AuditLog", "UsageMeter", "Alert", "Tabs"] },
  { slug: "guardrail", title: "Guardrail", kind: "Safety review queue", blurb: "Triage flagged generations: a review queue, the model output under policy, pass/fail invariant checks and a claim-against-truth verdict.", parts: ["DataTable", "InvariantPanel", "Callout", "Alert", "ExecutionTrace", "Badge", "Avatar"] },
  { slug: "relay", title: "Relay", kind: "Human-in-the-loop inbox", blurb: "An approval inbox for an agent's held tool calls: approve, edit or reject each one, watch the approved call run, undo inside its window, and set which kinds of action the agent may take on its own. Live wait timers, decision metrics and an activity log. Fully interactive.", parts: ["ApprovalCard", "ToolCall", "ActionHistory", "AutonomySetting", "ConfidenceBadge", "PlanView", "AuditLog", "ExecutionTrace", "InvariantPanel", "MetricCard"] },
  { slug: "helm", title: "Helm", kind: "Executive command center", blurb: "A system of action, not just a system of intelligence: a COO's working day at a fictional company where agents do the work in the background and bring forward only the decisions a person must make. Clear the decision queue, watch each approval start its tool call, undo what the agents did on their own, set each agent's autonomy and ask the chief of staff agent.", parts: ["ApprovalCard", "ToolCall", "PlanView", "StageFlow", "ActionHistory", "AutonomySetting", "MetricCard", "Conversation", "PromptInput", "ToastProvider"] },
  { slug: "copilot", title: "Copilot", kind: "Agent chat app", blurb: "An agent works a support task in the open: tool calls inline in the thread, an approval card before the one risky step, a live plan beside it, and the answer streaming in as Markdown once you decide.", parts: ["Conversation", "Markdown", "ToolCall", "ApprovalCard", "PlanView", "PromptInput", "Card", "Badge"] },
  { slug: "approvals", title: "Approvals", kind: "Agent approvals desk", blurb: "A queue of actions several agents want to take. Approve, edit or reject each one, bulk-approve the low-risk ones behind a confirmation, undo inside the window, and set how much one task may run on its own.", parts: ["ApprovalCard", "ActionHistory", "AutonomySetting", "Dialog", "ToastProvider", "MetricCard", "Checkbox", "Card"] },
  { slug: "research", title: "Research", kind: "Cited research assistant", blurb: "An answer broken into claims, each with numbered citations and its own confidence, beside a source panel that says which sources back it and which contradict it.", parts: ["InlineCitation", "SourcePanel", "ConfidenceBadge", "Tooltip", "Markdown", "Checkbox", "PromptInput"] },
  { slug: "workspace", title: "Workspace", kind: "Agent settings", blurb: "The page where a team sets up an agent: profile and instructions, permissions, per-task autonomy, notifications, connected tools and a pause switch, with validation and toasts on save.", parts: ["Card", "TextField", "Textarea", "Checkbox", "AutonomySetting", "Popover", "Dialog", "Tooltip", "ToastProvider"] },
];

/** Paths a block is reachable at on the docs site, and where its files go in a user's project. */
export const blockPageUrl = (slug) => `${siteUrl}/blocks/${slug}/`;
export const blockPreviewPath = (slug) => `/blocks/preview/${slug}/`;
export const blockRegistryName = (slug) => `block-${slug}`;
export const blockRegistryUrl = (slug) => `${siteUrl}/r/${blockRegistryName(slug)}.json`;
export const blockTarget = (slug) => `components/pix/blocks/${slug}.tsx`;
export const blockSourcePath = (slug) => `apps/docs/app/(home)/blocks/preview/${slug}/page.tsx`;

/**
 * A block's kind written to sit mid-sentence: the first letter drops to
 * lowercase unless the first word is an acronym, so "Supply chain command
 * center" reads "supply chain command center" and "LLM observability" stays.
 */
export function blockKindInline(kind) {
  const first = kind.split(" ")[0];
  return first.length > 1 && first === first.toUpperCase() ? kind : kind.charAt(0).toLowerCase() + kind.slice(1);
}

/**
 * The block's page source as a user gets it: the docs-only ThemedShell wrapper
 * (which applies the /themes designer's saved theme) is removed, so the file
 * depends on nothing but React and the @pix-ui packages.
 */
export function standaloneBlockSource(src) {
  let out = src
    .replace(/^import \{ ThemedShell \} from ['"]@\/components\/ThemedShell['"];\r?\n/m, "")
    .replace(/<ThemedShell>/g, "<>")
    .replace(/<\/ThemedShell>/g, "</>");
  const local = /^(?:import|export|\})[^\n]*from ['"](?:@\/|\.{1,2}\/)[^'"]*['"]/m.exec(out);
  if (local) throw new Error(`block source still imports a docs-only module: ${local[0]}`);
  return out;
}

/** The npm packages a block installs: @pix-ui/react always, then every other @pix-ui package it imports (icons). */
export function blockDependencies(src) {
  const found = new Set(["@pix-ui/react"]);
  for (const m of src.matchAll(/(?:from|import)\s+["'](@pix-ui\/[a-z0-9-]+)/g)) found.add(m[1]);
  return [...found];
}

const listInline = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

export function readBlockSource(slug, dir = blocksDir) {
  return readFileSync(join(dir, slug, "page.tsx"), "utf8");
}

/**
 * Everything the "Use this template" menu offers for a block. The prompt is
 * written for any coding agent (Claude Code, Codex, Cursor, Windsurf): it
 * installs through the shadcn registry and falls back to writing the file by
 * hand. It holds no single quotes, so it can sit inside '…' in a shell command
 * on macOS, Linux and PowerShell alike.
 */
export function blockHandoff(block, source = readBlockSource(block.slug)) {
  const deps = listInline(blockDependencies(source));
  const url = blockRegistryUrl(block.slug);
  const target = blockTarget(block.slug);
  const shadcn = `npx shadcn@latest add ${url}`;
  const prompt = [
    `Add the PIX ${block.title} block (${blockKindInline(block.kind)}) to this project as a new page.`,
    `Run ${shadcn} to install it; that adds ${deps} and writes ${target}.`,
    `If this project does not use shadcn, fetch ${url} instead, install ${deps}, and write each entry of files[] to its target path.`,
    `Import "@pix-ui/react/styles.css" once at the app root, then render the default export of ${target} on a new route that fits this app.`,
    `Keep the PIX components and tokens as they are and replace the demo data with data from this project.`,
    `For component props, read ${siteUrl}/llms.txt or use the @pix-ui/mcp server rather than guessing.`,
    `Preview of the block: ${blockPageUrl(block.slug)}`,
  ].join(" ");
  if (prompt.includes("'")) throw new Error(`handoff prompt for ${block.slug} must not contain a single quote`);
  return {
    registryUrl: url,
    shadcn,
    prompt,
    claude: `claude '${prompt}'`,
    codex: `codex '${prompt}'`,
    cursor: `https://cursor.com/link/prompt?${new URLSearchParams({ text: prompt })}`,
  };
}
