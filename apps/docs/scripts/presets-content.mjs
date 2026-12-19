// The screens on /presets: their metadata, and the prompts that hand one or
// several of them to a coding agent. No Node or browser APIs, so the docs page,
// its client composer and the tests can all import it.
//
// Each preset is a docs example, registry/examples/preset-<slug>.tsx, so it is
// also a shadcn registry item at /r/preset-<slug>.json and renders in <Preview>.
export const SITE = "https://pixui.digitalwithdeep.com";

export const PRESETS = [
  { slug: "sign-in", title: "Sign in", group: "Auth", blurb: "Email and password, single sign-on, keep me signed in and a link to sign up.", words: /sign.?in|log.?in|auth|account|login/i },
  { slug: "sign-up", title: "Sign up", group: "Auth", blurb: "A two-step sign-up: the account, then the workspace, with a password strength hint.", words: /sign.?up|register|account|auth|trial|onboard/i },
  { slug: "onboarding", title: "Onboarding", group: "Auth", blurb: "First run in three steps: name the workspace, invite people, choose what to set up.", words: /onboard|first run|invite|welcome|workspace/i },
  { slug: "settings", title: "Settings", group: "Account", blurb: "Profile, notifications and two-step sign-in in tabs, with a save toast.", words: /setting|profile|preference|notification|account/i },
  { slug: "billing", title: "Plans and billing", group: "Account", blurb: "The current plan, usage against its limits, plans to switch to and past invoices.", words: /billing|plan|pricing|subscription|invoice|payment|saas/i },
  { slug: "dashboard-overview", title: "Dashboard overview", group: "Dashboards", blurb: "A range switch, four KPI cards, a trend chart and what needs attention.", words: /dashboard|kpi|overview|metric|analytics|report/i },
  { slug: "dashboard-analytics", title: "Analytics dashboard", group: "Dashboards", blurb: "Filters in a side panel, a budget meter, charts and a breakdown by service.", words: /analytic|finops|spend|cost|budget|cloud|chart|report/i },
  { slug: "dashboard-table", title: "Table dashboard", group: "Dashboards", blurb: "A searchable, filterable, sortable table of records with row selection and actions.", words: /table|list|admin|crm|customer|record|inventory|manage/i },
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
    parts.push(`Start from the PIX Starter template (npx shadcn@latest add ${STARTER_URL}): a two-level sidebar app with workspaces, global search, settings and a page for every area. Rename its areas, projects and demo data to fit this app.`);
  }
  if (chosen.length) {
    parts.push(`Add these PIX preset screens as their own routes: ${listInline(chosen.map((p) => `${p.title} (npx shadcn@latest add ${presetRegistryUrl(p.slug)})`))}.`);
  }
  parts.push(`Install @pix-ui/react and @pix-ui/icons, import "@pix-ui/react/styles.css" once at the app root, and use only PIX components and tokens, in light and dark.`);
  parts.push(`For component props, read ${SITE}/llms.txt or use the @pix-ui/mcp server rather than guessing.`);
  return handoffFor(parts.join(" "));
}
