// The groups the docs sidebar, the overview pages and the Presets page use.
// Component pages stay flat in content/docs/components, so their addresses
// never change when a component moves to another group. No Node or browser
// APIs: the docs layout, the gallery and the tests all import it.

/** @typedef {{ id: string, title: string, overview: string, blurb: string, base: string, slugs: string[] }} DocsGroup */

/** @type {DocsGroup[]} */
export const GROUPS = [
  {
    id: "core",
    title: "Core components",
    overview: "core-components",
    blurb: "Buttons, inputs, avatars and the other small parts every screen is made of.",
    base: "components",
    slugs: [
      "amount", "amount-field", "avatar", "badge", "badge-group", "button", "button-group", "card", "checkbox", "context-menu",
      "description-list", "disclosure", "featured-icon", "icon-button", "illustration", "layout", "markdown-editor", "masked-value",
      "menu", "multi-select", "payment-card", "popover", "progress", "qr-code", "radio-group", "rating", "select", "skeleton", "slider",
      "social-button", "switch", "tags-input", "text-field", "textarea", "tooltip", "verification-code-input", "video-player",
    ],
  },
  {
    id: "ai",
    title: "AI components",
    overview: "ai-components",
    blurb: "Conversations, agent runs, approvals, sources and evaluations. The parts only AI products need.",
    base: "components",
    slugs: [
      "action-form", "action-history", "ai-response", "approval-card", "autonomy-setting", "confidence-badge", "conversation", "coverage-matrix",
      "execution-steps", "execution-trace", "fingerprint-diff", "inference-chain", "inline-citation", "invariant-panel", "markdown",
      "message-actions", "model-selector", "plan-view", "prompt-input", "provider-config", "source-panel", "stage-flow",
      "taxonomy-tree", "thinking-trace", "tool-call",
    ],
  },
  {
    id: "app",
    title: "Application UI components",
    overview: "application-ui",
    blurb: "Navigation, tables, charts, dialogs and feedback for the app around your agent.",
    base: "components",
    slugs: [
      "activity-feed", "activity-gauge", "alert", "allocation-bar", "audit-log", "bar-chart", "breadcrumb", "bulk-action-bar",
      "calendar", "callout", "carousel", "code-editor", "color-picker", "data-table", "date-field", "date-picker", "day-schedule",
      "dialog", "divider", "drawer", "empty-state", "file-upload", "filter-bar", "form-actions", "getting-started", "global-search",
      "gradient-picker", "header-nav", "image-picker", "inline-cta", "invoice-preview", "license-banner", "line-chart", "metric-card",
      "milestone-track", "next-steps", "page", "pagination", "pie-chart", "plan-card", "radar-chart", "rate-bars", "sankey-chart",
      "saved-search", "search-field", "secondary-nav", "section-header", "sidebar", "sortable-list", "spinner", "statement-table",
      "stepper", "tabs", "time-brush", "toast", "tree", "usage-meter", "walkthrough", "workspace-switcher",
    ],
  },
  {
    id: "app-pages",
    title: "Application UI examples",
    overview: "application-ui-examples",
    blurb: "Whole screens for the signed-in app: dashboards, settings and detail pages.",
    base: "examples",
    slugs: ["dashboards", "settings-pages", "detail-pages"],
  },
  {
    id: "shared-pages",
    title: "Shared page examples",
    overview: "shared-page-examples",
    blurb: "The screens around the app: log in, sign up, verification, password reset and not found.",
    base: "examples",
    slugs: ["log-in-pages", "sign-up-pages", "verification-pages", "forgot-password-pages", "not-found-pages"],
  },
];

/** Documentation pages that come after the groups, in folders of their own. */
export const AFTER = [
  { title: "Foundations", slugs: ["principles", "themes", "dark-mode", "icons", "css-classes"] },
  { title: "Tools and updates", slugs: ["presets", "ai-tools", "a2ui", "changelog"] },
];

export const groupOf = (slug, base = "components") => GROUPS.find((g) => g.base === base && g.slugs.includes(slug)) ?? null;

/**
 * Turns the docs page tree (documentation pages plus the flat Components and
 * Examples folders) into the grouped sidebar: getting started first, then one
 * folder per group with its overview on top, then the other documentation. A page no group lists stays in
 * its original folder, so it is never lost from the sidebar.
 * @template {{ children: any[] }} T
 * @param {T} tree
 * @returns {T}
 */
export function groupTree(tree) {
  const pages = new Map();
  const visit = (nodes) => nodes.forEach((n) => {
    if (n.type === "page") pages.set(n.url.replace(/\/+$/, ""), n);
    if (n.index) pages.set(n.index.url.replace(/\/+$/, ""), n.index);
    if (n.children) visit(n.children);
  });
  visit(tree.children);
  const find = (path) => [...pages.values()].find((p) => p.url.replace(/\/+$/, "").endsWith(path));
  const taken = new Set();
  const take = (path, name) => {
    const page = find(path);
    if (!page) return [];
    taken.add(page.url);
    return [name ? { ...page, name } : page];
  };
  const folders = GROUPS.map((g) => ({
    type: "folder",
    $id: `group-${g.id}`,
    name: g.title,
    children: [...take(`/docs/${g.overview}`, "Overview"), ...g.slugs.flatMap((s) => take(`/docs/${g.base}/${s}`))],
  })).filter((f) => f.children.length);
  const after = AFTER.map((a) => ({ type: "folder", $id: `after-${a.title}`, name: a.title, children: a.slugs.flatMap((s) => take(`/docs/${s}`)) })).filter((f) => f.children.length);
  const prune = (nodes) => nodes.flatMap((n) => {
    if (n.type === "page") return taken.has(n.url) ? [] : [n];
    if (n.type === "folder") {
      const children = prune(n.children);
      return children.length || n.index ? [{ ...n, children }] : [];
    }
    return [n];
  });
  const rest = prune(tree.children);
  const bases = new Set(GROUPS.map((g) => g.base));
  // Leftovers of the flat folders go after the groups; everything else is documentation and stays on top.
  const isBase = (n) => n.type === "folder" && n.children.length > 0 && n.children.every((c) => c.type === "page" && bases.has(c.url.replace(/\/+$/, "").split("/").at(-2)));
  return { ...tree, children: [...rest.filter((n) => !isBase(n)), ...folders, ...after, ...rest.filter(isBase)] };
}

