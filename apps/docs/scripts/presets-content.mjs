// The screens on /presets: their metadata, and the prompts that hand one or
// several of them to a coding agent. No Node or browser APIs, so the docs page,
// its client composer and the tests can all import it.
//
// Each preset is a docs example, registry/examples/preset-<slug>.tsx, so it is
// also a shadcn registry item at /r/preset-<slug>.json and renders in <Preview>.
// `page` is the docs page that shows it, content/docs/examples/<page>.mdx, and
// /presets/preview/<slug> shows it on its own at full width.
export const SITE = "https://pixui.digitalwithdeep.com";

export const PRESETS = [
  { slug: "sign-in-split", title: "Log in, split", group: "Log in", page: "log-in-pages", blurb: "The form on one side and your product at work on the other. The panel is a live conversation, not a screenshot.", words: /sign.?in|log.?in|auth|account|login/i },
  { slug: "sign-in", title: "Log in, card", group: "Log in", page: "log-in-pages", blurb: "Email and password, single sign-on, keep me signed in and a link to sign up.", words: /sign.?in|log.?in|auth|account|login/i },
  { slug: "sign-in-code", title: "Log in without a password", group: "Log in", page: "log-in-pages", blurb: "A provider or a passkey first, then a six-digit code by email.", words: /passwordless|passkey|magic|code|sso/i },
  { slug: "sign-up-split", title: "Sign up, split", group: "Sign up", page: "sign-up-pages", blurb: "A short form with live password rules, beside three things the product does in the first week.", words: /sign.?up|register|account|auth|trial/i },
  { slug: "sign-up", title: "Sign up, card", group: "Sign up", page: "sign-up-pages", blurb: "A two-step sign-up: the account, then the workspace, with a password strength hint.", words: /sign.?up|register|account|auth|trial|onboard/i },
  { slug: "sign-up-steps", title: "Sign up with a first agent", group: "Sign up", page: "sign-up-pages", blurb: "Progress in a sidebar: the workspace, what the first agent helps with, what it may do alone and what it reads.", words: /agent|assistant|copilot|onboard/i },
  { slug: "onboarding", title: "Onboarding", group: "Sign up", page: "sign-up-pages", blurb: "First run in three steps: name the workspace, invite people, choose what to set up.", words: /onboard|first run|invite|welcome|workspace/i },
  { slug: "verify-email", title: "Verify an email address", group: "Verification", page: "verification-pages", blurb: "Three screens: check your email, enter the code, done, with a timer on sending it again.", words: /verif|confirm|otp|code/i },
  { slug: "two-factor", title: "Turn on two-step sign-in", group: "Verification", page: "verification-pages", blurb: "Scan a QR code, confirm with a code, and save the recovery codes.", words: /two.?factor|2fa|mfa|two.?step|security|compliance|bank|finance/i },
  { slug: "forgot-password", title: "Forgot password", group: "Forgot password", page: "forgot-password-pages", blurb: "Four screens: ask, check your email, choose a new password, done.", words: /password|reset|account|login|auth/i },
  { slug: "not-found", title: "Page not found", group: "Not found", page: "not-found-pages", blurb: "Ask the assistant for what you were looking for, or go to a likely place.", words: /404|not found|error page/i },
  { slug: "no-access", title: "No access", group: "Not found", page: "not-found-pages", blurb: "Who can give access, and a request that says why.", words: /403|permission|access|role|admin/i },
  { slug: "dashboard-agents", title: "Agent operations", group: "Dashboards", page: "dashboards", blurb: "A sidebar app: runs, cost, what waits for a person and what just happened, all on one range switch.", words: /agent|operations|automation|copilot|run/i },
  { slug: "dashboard-usage", title: "Usage and cost", group: "Dashboards", page: "dashboards", blurb: "A top-bar app: spend against the budget, by model and by team.", words: /usage|cost|spend|token|billing|budget/i },
  { slug: "dashboard-evals", title: "Evaluations", group: "Dashboards", page: "dashboards", blurb: "Two versions of an agent compared check by check, and the cases it still gets wrong.", words: /eval|quality|test|benchmark|agent/i },
  { slug: "dashboard-overview", title: "Dashboard overview", group: "Dashboards", page: "dashboards", blurb: "A range switch, four KPI cards, a trend chart and what needs attention.", words: /dashboard|kpi|overview|metric|analytics|report/i },
  { slug: "dashboard-analytics", title: "Analytics dashboard", group: "Dashboards", page: "dashboards", blurb: "Filters in a side panel, a budget meter, charts and a breakdown by service.", words: /analytic|finops|spend|cost|budget|cloud|chart|report/i },
  { slug: "dashboard-table", title: "Table dashboard", group: "Dashboards", page: "dashboards", blurb: "A searchable, filterable, sortable table of records with row selection and actions.", words: /table|list|admin|crm|customer|record|inventory|manage/i },
  { slug: "settings-ai", title: "AI and data settings", group: "Settings", page: "settings-pages", blurb: "The model, how much agents may do, spending limits, house rules and what happens to data.", words: /agent|model|assistant|copilot|privacy|llm|\bai\b/i },
  { slug: "settings-team", title: "Team settings", group: "Settings", page: "settings-pages", blurb: "People and agents in one list, with roles, invites and removal.", words: /team|member|role|invite|people|admin/i },
  { slug: "settings", title: "Account settings", group: "Settings", page: "settings-pages", blurb: "Profile, notifications and two-step sign-in in tabs, with a save toast.", words: /setting|profile|preference|notification|account/i },
  { slug: "billing", title: "Plans and billing", group: "Settings", page: "settings-pages", blurb: "The current plan, usage against its limits, plans to switch to and past invoices.", words: /billing|plan|pricing|subscription|invoice|payment|saas/i },
  { slug: "agent-detail", title: "Agent detail", group: "Detail pages", page: "detail-pages", blurb: "One agent: how it is doing, its instructions, the tools it may use and who answers for it.", words: /agent|assistant|copilot|bot/i },
  { slug: "run-detail", title: "Run detail", group: "Detail pages", page: "detail-pages", blurb: "One run from question to answer, with every step, the sources and the approval it waits for.", words: /run|trace|audit|approval|observab/i },
  { slug: "knowledge-base", title: "Knowledge base", group: "Detail pages", page: "detail-pages", blurb: "The sources agents answer from, how fresh they are, and a box to test them.", words: /knowledge|document|source|rag|search|wiki/i },
];

export const presetName = (slug) => `preset-${slug}`;
export const presetRegistryUrl = (slug) => `${SITE}/r/${presetName(slug)}.json`;
export const presetTarget = (slug) => `components/pix/${presetName(slug)}.tsx`;
export const STARTER_URL = `${SITE}/r/block-starter.json`;

const listInline = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const clean = (s) => String(s).trim().replace(/\s+/g, " ").replace(/'/g, "’");

/** Commands and links for a prompt: claude and codex take it in single quotes, so it holds none. */
export function handoffFor(prompt) {
  if (prompt.includes("'")) throw new Error("handoff prompt must not contain a single quote");
  return {
    prompt,
    claude: `claude '${prompt}'`,
    codex: `codex '${prompt}'`,
    cursor: `https://cursor.com/link/prompt?${new URLSearchParams({ text: prompt })}`,
  };
}

/** The prompt for one preset on its own. */
export function presetHandoff(preset) {
  const url = presetRegistryUrl(preset.slug);
  const prompt = [
    `Add the PIX ${preset.title} preset screen to this project as a new page.`,
    `Run npx shadcn@latest add ${url} to install it; that adds @pix-ui/react and writes ${presetTarget(preset.slug)}.`,
    `If this project does not use shadcn, fetch ${url}, install @pix-ui/react and write each entry of files[] to its target path.`,
    `Import "@pix-ui/react/styles.css" once at the app root and render the default export on a route that fits this app.`,
    `Keep the PIX components and tokens, and wire the form actions and demo data to this project.`,
    `For component props, read ${SITE}/llms.txt rather than guessing.`,
  ].join(" ");
  return { ...handoffFor(prompt), shadcn: `npx shadcn@latest add ${url}` };
}

/** Presets whose words match a description, in list order. @param {string} description @returns {string[]} */
export function suggestPresets(description) {
  const d = String(description || "");
  return PRESETS.filter((p) => p.words.test(d)).map((p) => p.slug);
}

/**
 * The composer's prompt: an app described in the person's own words, built
 * from the Starter template (optional) and the chosen presets.
 */
/** @param {{ description?: string, slugs?: string[], starter?: boolean }} opts */
export function composePrompt({ description, slugs = [], starter = true }) {
  const app = clean(description || "An app");
  const chosen = PRESETS.filter((p) => slugs.includes(p.slug));
  const parts = [`Build this app with PIX, the design system for AI products: ${app.replace(/[.!?]+$/, "")}.`];
  if (starter) {
    parts.push(`Start from the PIX Starter template (npx shadcn@latest add ${STARTER_URL}): a two-level sidebar app with workspaces, global search, settings, a page for every area, and sign in, sign up, first run, invite and password reset pages. Connect the auth object in it to the auth provider of this app. Rename its areas, projects and demo data to fit this app.`);
  }
  if (chosen.length) {
    parts.push(`Add these PIX preset screens as their own routes: ${listInline(chosen.map((p) => `${p.title} (npx shadcn@latest add ${presetRegistryUrl(p.slug)})`))}.`);
  }
  parts.push(`Install @pix-ui/react and @pix-ui/icons, import "@pix-ui/react/styles.css" once at the app root, and use only PIX components and tokens, in light and dark.`);
  parts.push(`For component props, read ${SITE}/llms.txt or use the @pix-ui/mcp server rather than guessing.`);
  return handoffFor(parts.join(" "));
}
