#!/usr/bin/env node
// Renders PNG screenshots of PIX component previews and block layouts from the
// static docs export, in light and dark, so they can be reviewed without
// running a browser locally.
//
//   pnpm build && pnpm --filter docs build      # produces apps/docs/out
//   pnpm exec playwright install chromium       # once per machine
//   node scripts/screenshots.mjs                # writes ./screenshots/*.png
//
// Options:
//   --out <dir>       output folder (default: screenshots)
//   --site <dir>      static export to serve (default: apps/docs/out)
//   --only <a,b>      only these component slugs or block slugs
//   --list            print the expected file names and exit (no browser)
//   --strict          exit 1 if any single capture fails
//
// Component pages: each <Preview> on a docs page renders a wrapper with
// `data-preview="<example name>"` and an inner `data-preview-pane` (the live
// example without the tab bar). The script screenshots each pane, named
//   <component>--<variant>--<theme>.png   e.g. approval-card--pending--light.png
// where <variant> is the example name without the component prefix.
// Dialog, Popover and Tooltip also get an `--open` shot with the overlay shown.
// Blocks: a full-page screenshot of the full-screen demo at
// /blocks/preview/<slug>/, named
//   block--<slug>--<theme>.png
// Sections: one element of a marketing page (the home page's What's new), named
//   section--<slug>--<theme>.png
import { createServer } from "node:http";
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// [docs page slug, optional list of example names to keep]
export const COMPONENTS = [
  ["approval-card"],
  ["action-form"],
  ["day-schedule"],
  ["tool-call"],
  ["conversation"],
  ["markdown"],
  ["ai-response", ["ai-response-streaming"]],
  ["plan-view"],
  ["execution-steps", ["execution-steps-overview", "execution-steps-collapsed", "execution-steps-failed", "execution-steps-loading"]],
  ["inline-citation"],
  ["source-panel"],
  ["confidence-badge"],
  ["action-history"],
  ["autonomy-setting"],
  ["dialog"],
  ["popover"],
  ["tooltip"],
  ["walkthrough", ["walkthrough-overview"]],
  ["toast"],
  ["text-field"],
  ["textarea"],
  ["checkbox"],
  ["card"],
  ["breadcrumb"],
  ["tree", ["tree-overview", "tree-files", "tree-loading"]],
  ["secondary-nav", ["secondary-nav-overview", "secondary-nav-groups", "secondary-nav-loading"]],
  ["model-selector", ["model-selector-overview", "model-selector-basic", "model-selector-compact", "model-selector-loading"]],
  ["global-search", ["global-search-overview", "global-search-icon", "global-search-loading"]],
  ["workspace-switcher", ["workspace-switcher-overview", "workspace-switcher-rail", "workspace-switcher-loading"]],
  ["page"],
  ["amount"],
  ["amount-field"],
  ["masked-value"],
  ["description-list"],
  ["filter-bar"],
  ["bulk-action-bar"],
  ["allocation-bar"],
  ["sankey-chart"],
  ["time-brush"],
  ["statement-table"],
  ["sortable-list"],
  ["invoice-preview"],
  ["milestone-track"],
  ["data-table", ["data-table-select"]],
  ["bar-chart", ["bar-chart-stacked"]],
];

// Overlay components: also capture the first preview with its overlay open.
const OPEN_SHOTS = { dialog: "click", popover: "click", tooltip: "focus" };

export const BLOCKS = ["helm", "copilot", "approvals", "research", "workspace", "relay", "lumen", "starter", "orbit", "sentinel", "forge", "atlas"];
// Marketing sections of the home page, captured as one element each.
// With `open`, the trigger it names is clicked first and the viewport is captured, so a popover
// that reaches past its card shows in full. `then` is pressed after it. `width` sets a narrower window. `motion` checks that the
// illustrations play on hover and stay still under reduced motion, then freezes them all at that millisecond.
// The demo bank, page by page.
const BANK = ["", "transactions", "insights", "accounts/operating", "cards", "cards/credit", "spend/budgets", "payments/bills", "payments/debits", "invoices", "tasks", "treasury", "payroll", "payroll/runs/2027-01-15", "payroll/reports", "books", "books/transactions", "books/profit-and-loss", "books/balance-sheet", "books/reconcile", "books/rules", "settings/activity", "settings/agents", "settings/plan", "settings/notifications", "move/send", "move/request", "move/card", "settings/approvals", "accounting", "spend", "payments/taxes"];
const BANK_PHONE = ["", "transactions", "insights", "cards", "payments/bills", "books/profit-and-loss", "books/reconcile", "payroll", "move/request", "settings/notifications", "books/rules", "settings/agents"];
const bankSlug = (p) => (p || "home").replaceAll("/", "-");
export const SECTIONS = [
  { slug: "home-hero", path: "/", selector: "main > section:first-of-type" },
  { slug: "home-starter", path: "/", selector: "#starter" },
  { slug: "home-whats-new", path: "/", selector: "#whats-new" },
  { slug: "presets-composer", path: "/presets/", selector: "#composer" },
  { slug: "presets-page", path: "/presets/", selector: "main" },
  { slug: "home-model-selector-open", path: "/", selector: "#whats-new", open: "#whats-new button[aria-haspopup='listbox']" },
  { slug: "docs-guidelines", path: "/docs/guidelines/", selector: "article" },
  { slug: "home-illustrations", path: "/", selector: "#illustrations" },
  { slug: "home-illustrations-phone", path: "/", selector: "#illustrations", width: 390 },
  { slug: "home-illustrations-motion", path: "/", selector: "#illustrations", motion: 300 },
  { slug: "docs-illustration", path: "/docs/components/illustration/", selector: "article" },
  { slug: "docs-illustration-phone", path: "/docs/components/illustration/", selector: "article", width: 390 },
  { slug: "walkthrough-open", path: "/docs/components/walkthrough/", selector: "[data-preview='walkthrough-overview']", open: "[data-preview='walkthrough-overview'] [data-preview-pane] button" },
  { slug: "walkthrough-phone", path: "/docs/components/walkthrough/", selector: "[data-preview='walkthrough-overview']", open: "[data-preview='walkthrough-overview'] [data-preview-pane] button", width: 390 },
  { slug: "walkthrough-welcome", path: "/docs/components/walkthrough/", selector: "[data-preview='walkthrough-welcome']", open: "[data-preview='walkthrough-welcome'] [data-preview-pane] button" },
  { slug: "walkthrough-plain", path: "/docs/components/walkthrough/", selector: "[data-preview='walkthrough-plain']", open: "[data-preview='walkthrough-plain'] [data-preview-pane] button" },
  { slug: "docs-walkthrough-phone", path: "/docs/components/walkthrough/", selector: "article", width: 390 },
  { slug: "docs-introduction", path: "/docs/", selector: "article" },
  { slug: "docs-model-selector-open", path: "/docs/components/model-selector/", selector: "[data-preview='model-selector-long']", open: "[data-preview='model-selector-long'] button[aria-haspopup='listbox']" },
  { slug: "action-form-editing", path: "/docs/components/action-form/", selector: "[data-preview='action-form-overview']", open: "[data-preview='action-form-overview'] button[data-pix-edit]" },
  { slug: "action-form-phone", path: "/docs/components/action-form/", selector: "article", width: 390 },
  { slug: "conversation-email-editing", path: "/docs/components/conversation/", selector: "[data-preview='conversation-email']", open: "[data-preview='conversation-email'] button[data-pix-edit]" },
  { slug: "conversation-email-editing-phone", path: "/docs/components/conversation/", selector: "[data-preview='conversation-email']", open: "[data-preview='conversation-email'] button[data-pix-edit]", width: 390 },
  { slug: "conversation-calendar-phone", path: "/docs/components/conversation/", selector: "[data-preview='conversation-calendar']", width: 390 },
  { slug: "conversation-feedback-phone", path: "/docs/components/conversation/", selector: "[data-preview='conversation-feedback']", width: 390 },
  { slug: "a2ui-action-forms", path: "/docs/a2ui/", selector: "[data-preview='a2ui-action-forms']" },
  // Pages inside the Starter, by their address.
  { slug: "starter-channel", path: "/blocks/preview/starter/#/home/p/finance/invoice-exceptions", selector: ".pxs", open: "#pxs-content button:has-text('Messages')" },
  { slug: "starter-channel-phone", path: "/blocks/preview/starter/#/home/p/finance/invoice-exceptions", selector: ".pxs", open: "#pxs-content button:has-text('Messages')", width: 390 },
  { slug: "starter-draft", path: "/blocks/preview/starter/#/home/p/support/escalations", selector: ".pxs" },
  { slug: "starter-draft-phone", path: "/blocks/preview/starter/#/home/p/support/escalations", selector: ".pxs", width: 390 },
  { slug: "starter-draft-editing", path: "/blocks/preview/starter/#/inbox/approvals", selector: ".pxs", open: "#pxs-content li button:has-text('macro')", then: "[data-pix-edit]" },
  { slug: "starter-tour", path: "/blocks/preview/starter/", selector: ".pxs", open: "button:has-text('Show me around')", then: "[data-pix-wt-next]" },
  { slug: "starter-tour-phone", path: "/blocks/preview/starter/", selector: ".pxs", open: "button:has-text('Show me around')", then: "[data-pix-wt-next]", width: 390 },
  { slug: "starter-activity", path: "/blocks/preview/starter/#/home/activity", selector: ".pxs" },
  ...BANK.map((p) => ({ slug: `bank-${bankSlug(p)}`, path: `/demo/bank/${p ? `${p}/` : ""}`, selector: ".lw", width: 1360 })),
  ...BANK_PHONE.map((p) => ({ slug: `bank-${bankSlug(p)}-phone`, path: `/demo/bank/${p ? `${p}/` : ""}`, selector: ".lw", width: 390 })),
  { slug: "bank-payment-open", path: "/demo/bank/transactions/", selector: ".lw", open: "tbody tr:nth-of-type(4)", width: 1360 },
  { slug: "bank-bulk", path: "/demo/bank/payments/bills/", selector: ".lw", open: "tbody tr:nth-of-type(2) input[type='checkbox']", width: 1360 },
  { slug: "bank-invoice-open", path: "/demo/bank/invoices/", selector: ".lw", open: "tbody tr:nth-of-type(2)", width: 1360 },
  { slug: "starter-verify-email", path: "/blocks/preview/starter/#/verify-email", selector: ".pxs" },
];
export const THEMES = ["light", "dark"];
const WIDTH = 1600;
const HEIGHT = 1000;

function parseArgs(argv) {
  const opts = { out: "screenshots", site: "apps/docs/out", only: null, list: false, strict: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") opts.out = argv[++i];
    else if (a === "--site") opts.site = argv[++i];
    else if (a === "--only") opts.only = new Set(String(argv[++i] || "").split(",").map((s) => s.trim()).filter(Boolean));
    else if (a === "--list") opts.list = true;
    else if (a === "--strict") opts.strict = true;
    else if (a === "--help" || a === "-h") {
      console.log("usage: node scripts/screenshots.mjs [--out dir] [--site dir] [--only a,b] [--list] [--strict]");
      process.exit(0);
    } else throw new Error(`unknown option: ${a}`);
  }
  return opts;
}

export const variantOf = (slug, exampleName) =>
  exampleName.startsWith(`${slug}-`) ? exampleName.slice(slug.length + 1) : exampleName;
export const componentFile = (slug, variant, theme) => `${slug}--${variant}--${theme}.png`;
export const blockFile = (slug, theme) => `block--${slug}--${theme}.png`;
export const sectionFile = (slug, theme) => `section--${slug}--${theme}.png`;

/** Example names previewed on a component's docs page, read from its MDX source. */
export function previewsInSource(slug) {
  const file = join(root, "apps", "docs", "content", "docs", "components", `${slug}.mdx`);
  if (!existsSync(file)) return [];
  const text = readFileSync(file, "utf8");
  return [...text.matchAll(/<Preview\b[^>]*?\bname=["']([^"']+)["']/g)].map((m) => m[1]);
}

/** Every file name a full run is expected to write, derived from the docs sources. */
export function expectedFiles(only = null) {
  const files = [];
  for (const [slug, keep] of COMPONENTS) {
    if (only && !only.has(slug)) continue;
    const names = previewsInSource(slug).filter((n) => !keep || keep.includes(n));
    for (const theme of THEMES) {
      for (const n of names) files.push(componentFile(slug, variantOf(slug, n), theme));
      if (OPEN_SHOTS[slug] && names.length) files.push(componentFile(slug, `${variantOf(slug, names[0])}--open`, theme));
    }
  }
  for (const slug of BLOCKS) {
    if (only && !only.has(slug)) continue;
    for (const theme of THEMES) files.push(blockFile(slug, theme));
  }
  for (const { slug } of SECTIONS) {
    if (only && !only.has(slug)) continue;
    for (const theme of THEMES) files.push(sectionFile(slug, theme));
  }
  return files;
}

// --- static server ----------------------------------------------------------

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
};

/** Serves a Next.js static export (trailingSlash: true) from `dir` on 127.0.0.1. */
export function serveStatic(dir) {
  const base = resolve(dir);
  const isFile = (p) => {
    try {
      return statSync(p).isFile();
    } catch {
      return false;
    }
  };
  const server = createServer((req, res) => {
    let path;
    try {
      path = decodeURIComponent(new URL(req.url || "/", "http://localhost").pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    const target = normalize(join(base, path));
    if (target !== base && !target.startsWith(base + sep)) {
      res.writeHead(403).end();
      return;
    }
    const candidates = path.endsWith("/")
      ? [join(target, "index.html")]
      : [target, `${target}.html`, join(target, "index.html")];
    const file = candidates.find(isFile);
    if (!file) {
      const notFound = join(base, "404.html");
      res.writeHead(404, { "content-type": TYPES[".html"] });
      if (isFile(notFound)) createReadStream(notFound).pipe(res);
      else res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file).toLowerCase()] || "application/octet-stream" });
    createReadStream(file).pipe(res);
  });
  return new Promise((resolveServer, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolveServer({ server, origin: `http://127.0.0.1:${port}` });
    });
  });
}

// --- capture ----------------------------------------------------------------

const settle = (page, ms) => page.waitForTimeout(ms);

/** Puts the docs into light or dark mode the way its theme switcher does. */
async function applyTheme(page, theme) {
  await page.evaluate((t) => {
    try {
      localStorage.setItem("theme", t);
    } catch {
      /* storage unavailable */
    }
    const el = document.documentElement;
    el.classList.toggle("dark", t === "dark");
    el.classList.toggle("light", t === "light");
    el.style.colorScheme = t;
  }, theme);
}

async function openPage(page, url, theme) {
  const res = await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  if (!res || !res.ok()) throw new Error(`HTTP ${res ? res.status() : "no response"} for ${url}`);
  await applyTheme(page, theme);
  // Fonts, hydration and short demo animations (streaming text, countdowns).
  await page.evaluate(() => (document.fonts ? document.fonts.ready : null)).catch(() => {});
  await settle(page, 1500);
}

async function previewHandles(page) {
  let wrappers = await page.$$("[data-preview]");
  if (wrappers.length) return wrappers;
  // Fallback for docs built before Preview carried data-preview: the tab bar's parent.
  wrappers = await page.$$("xpath=//*[@role='tablist' and @aria-label='Preview and code']/..");
  return wrappers;
}

async function captureComponent(page, origin, slug, keep, theme, outDir, log) {
  const written = [];
  await openPage(page, `${origin}/docs/components/${slug}/`, theme);
  const wrappers = await previewHandles(page);
  if (!wrappers.length) throw new Error(`no previews found on /docs/components/${slug}/`);
  const shots = [];
  for (let i = 0; i < wrappers.length; i++) {
    const w = wrappers[i];
    const name = (await w.getAttribute("data-preview")) || `${slug}-${i + 1}`;
    if (keep && !keep.includes(name)) continue;
    const pane = (await w.$("[data-preview-pane]")) || w;
    shots.push({ name, pane });
  }
  for (const { name, pane } of shots) {
    const file = componentFile(slug, variantOf(slug, name), theme);
    try {
      await pane.scrollIntoViewIfNeeded();
      await settle(page, 150);
      await pane.screenshot({ path: join(outDir, file), animations: "disabled" });
      written.push(file);
    } catch (err) {
      log.push(`${file}: ${err.message.split("\n")[0]}`);
    }
  }
  const mode = OPEN_SHOTS[slug];
  if (mode && shots.length) {
    const { name, pane } = shots[0];
    const file = componentFile(slug, `${variantOf(slug, name)}--open`, theme);
    try {
      const trigger = await pane.$("button, [role='button'], a[href]");
      if (!trigger) throw new Error("no trigger in preview");
      await pane.scrollIntoViewIfNeeded();
      if (mode === "focus") {
        await trigger.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab"); // keyboard focus opens a Tooltip at once
      } else {
        await trigger.click();
      }
      await settle(page, 500);
      if (slug === "dialog") {
        await page.screenshot({ path: join(outDir, file), animations: "disabled" });
      } else {
        const box = await pane.boundingBox();
        const vp = page.viewportSize() || { width: WIDTH, height: HEIGHT };
        if (!box) throw new Error("preview has no box");
        const x = Math.max(0, box.x - 24);
        const y = Math.max(0, box.y - 24);
        const clip = { x, y, width: Math.min(vp.width - x, box.width + 48), height: Math.min(vp.height - y, box.height + 340) };
        await page.screenshot({ path: join(outDir, file), clip, animations: "disabled" });
      }
      written.push(file);
      await page.keyboard.press("Escape").catch(() => {});
    } catch (err) {
      log.push(`${file}: ${err.message.split("\n")[0]}`);
    }
  }
  return written;
}

async function captureBlock(page, origin, slug, theme, outDir) {
  const file = blockFile(slug, theme);
  await openPage(page, `${origin}/blocks/preview/${slug}/`, theme);
  await settle(page, 1500); // let streamed demo text finish
  await page.screenshot({ path: join(outDir, file), fullPage: true, animations: "disabled" });
  return file;
}

async function captureSection(page, origin, section, theme, outDir) {
  const file = sectionFile(section.slug, theme);
  if (section.width) await page.setViewportSize({ width: section.width, height: HEIGHT });
  await openPage(page, `${origin}${section.path}`, theme);
  const el = await page.$(section.selector);
  if (!el) throw new Error(`no ${section.selector} on ${section.path}`);
  if (section.open) {
    const trigger = await page.$(section.open);
    if (!trigger) throw new Error(`no ${section.open} on ${section.path}`);
    // Put the trigger in the upper third so there is room for the list below it, then open it.
    await trigger.evaluate((t) => window.scrollTo(0, window.scrollY + t.getBoundingClientRect().top - window.innerHeight / 3));
    await settle(page, 300);
    await trigger.click();
    await settle(page, 500);
    if (section.then) { await page.click(section.then); await settle(page, 500); }
    await page.screenshot({ path: join(outDir, file), animations: "disabled" });
    return file;
  }
  // A section can be taller than the window, so load the pictures further down it too.
  await el.evaluate((root) => root.querySelectorAll("img[loading='lazy']").forEach((i) => { i.loading = "eager"; }));
  await el.scrollIntoViewIfNeeded();
  await settle(page, 800);
  if (section.motion) {
    await freezeMotion(page, el, section.motion);
    await el.screenshot({ path: join(outDir, file) });
    return file;
  }
  await el.screenshot({ path: join(outDir, file), animations: "disabled" });
  return file;
}

// The context asks for reduced motion, so a hover must play nothing. Then with motion allowed it must play.
async function freezeMotion(page, el, ms) {
  const first = await el.$(".pix-illustration--hover");
  if (!first) throw new Error("no illustration to hover");
  const playing = () => first.evaluate((svg) => svg.getAnimations({ subtree: true }).length);
  await first.hover();
  if (await playing()) throw new Error("illustrations move under reduced motion");
  await page.mouse.move(0, 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await first.hover();
  if (!(await playing())) throw new Error("illustrations don't play on hover");
  await page.addStyleTag({ content: ".pix-illustration--hover [data-il]{animation:var(--a) var(--d) both!important}" });
  await el.evaluate((root, at) => root.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = at; }), ms);
}

function writeIndex(outDir, files, failures) {
  const lines = ["# PIX screenshots", "", "Generated by `scripts/screenshots.mjs` from the static docs build.", ""];
  const groups = new Map();
  for (const f of files) {
    const key = f.startsWith("block--") ? `Block: ${f.split("--")[1]}` : f.startsWith("section--") ? `Section: ${f.split("--")[1]}` : f.split("--")[0];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(f);
  }
  for (const [key, list] of groups) {
    lines.push(`## ${key}`, "");
    for (const f of list) lines.push(`**${f}**`, "", `![${f}](./${f})`, "");
  }
  if (failures.length) {
    lines.push("## Failed captures", "");
    for (const f of failures) lines.push(`- ${f}`);
    lines.push("");
  }
  writeFileSync(join(outDir, "README.md"), lines.join("\n"));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.list) {
    for (const f of expectedFiles(opts.only)) console.log(f);
    return;
  }

  const site = resolve(root, opts.site);
  if (!existsSync(join(site, "index.html"))) {
    throw new Error(`no static export at ${site}. Run \`pnpm build && pnpm --filter docs build\` first.`);
  }
  const outDir = resolve(root, opts.out);
  mkdirSync(outDir, { recursive: true });

  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    throw new Error("playwright is not installed. Run `pnpm install`, then `pnpm exec playwright install chromium`.");
  }

  const { server, origin } = await serveStatic(site);
  const browser = await chromium.launch();
  const written = [];
  const failures = [];
  try {
    for (const theme of THEMES) {
      const context = await browser.newContext({
        viewport: { width: WIDTH, height: HEIGHT },
        deviceScaleFactor: 1,
        colorScheme: theme,
        reducedMotion: "reduce",
      });
      await context.addInitScript((t) => {
        try {
          localStorage.setItem("theme", t);
        } catch {
          /* storage unavailable */
        }
      }, theme);
      // A fresh tab for every capture, so one page that crashes can't take the rest down with it.
      const withPage = async (fn) => {
        const page = await context.newPage();
        page.on("pageerror", (err) => console.warn(`[${theme}] page error: ${err.message.split("\n")[0]}`));
        try {
          return await fn(page);
        } finally {
          await page.close().catch(() => {});
        }
      };

      for (const [slug, keep] of COMPONENTS) {
        if (opts.only && !opts.only.has(slug)) continue;
        try {
          const files = await withPage((page) => captureComponent(page, origin, slug, keep, theme, outDir, failures));
          written.push(...files);
          console.log(`✓ ${slug} (${theme}): ${files.length} shots`);
        } catch (err) {
          failures.push(`${slug} (${theme}): ${err.message.split("\n")[0]}`);
          console.error(`✗ ${slug} (${theme}): ${err.message.split("\n")[0]}`);
        }
      }
      for (const slug of BLOCKS) {
        if (opts.only && !opts.only.has(slug)) continue;
        try {
          written.push(await withPage((page) => captureBlock(page, origin, slug, theme, outDir)));
          console.log(`✓ block ${slug} (${theme})`);
        } catch (err) {
          failures.push(`block ${slug} (${theme}): ${err.message.split("\n")[0]}`);
          console.error(`✗ block ${slug} (${theme}): ${err.message.split("\n")[0]}`);
        }
      }
      for (const section of SECTIONS) {
        if (opts.only && !opts.only.has(section.slug)) continue;
        try {
          written.push(await withPage((page) => captureSection(page, origin, section, theme, outDir)));
          console.log(`✓ section ${section.slug} (${theme})`);
        } catch (err) {
          failures.push(`section ${section.slug} (${theme}): ${err.message.split("\n")[0]}`);
          console.error(`✗ section ${section.slug} (${theme}): ${err.message.split("\n")[0]}`);
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  writeIndex(outDir, written, failures);
  console.log(`\n${written.length} screenshots in ${outDir}`);
  if (failures.length) {
    console.warn(`${failures.length} captures failed:\n  ${failures.join("\n  ")}`);
  }
  if (!written.length || (opts.strict && failures.length)) process.exitCode = 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error(`screenshots: ${err.message}`);
    process.exit(1);
  });
}
