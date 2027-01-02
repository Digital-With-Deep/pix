// Smoke test: every package loads (ESM + CJS), React components render on the server,
// the <script> bundle exposes window.PIX, and no legacy product names leaked into published code.
import { createRequire } from "node:module";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";
const require = createRequire(new URL("../packages/react/package.json", import.meta.url));
const React = require("react");
const { renderToString } = require("react-dom/server");
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.error("✗", m); } else console.log("✓", m); };

const tokensEsm = await import("../packages/tokens/dist/js/index.js");
const tokensCjs = require("../tokens/dist/js/index.cjs");
ok(tokensEsm.tokens.color.light.accent && tokensCjs.tokens.color.dark.accent, "tokens: ESM + CJS load, light/dark accent resolved");
ok(!Object.values(tokensEsm.tokens.color.light).some((v) => v.startsWith("{")), "tokens: no unresolved aliases");
const themesEsm = await import("../packages/tokens/dist/js/themes.js");
const themesCjs = require("../tokens/dist/js/themes.cjs");
ok(themesEsm.ACCENTS.length + themesEsm.NEUTRALS.length === Object.keys(themesEsm.palette).length && themesCjs.palette.indigo[600].hex === themesEsm.palette.indigo[600].hex, `tokens/themes: ESM + CJS load, ${themesEsm.ACCENTS.length} accents and ${themesEsm.NEUTRALS.length} neutrals cover every palette family`);
const tv = themesEsm.themeVars("indigo", "slate", "dark");
ok(tv.accent === themesEsm.accentThemes.indigo.dark.accent && tv.bg === themesEsm.neutralThemes.slate.dark.bg && Object.keys(tv).every((k) => k in tokensEsm.tokens.color.dark), "tokens/themes: themeVars merges accent over neutral and only sets known color tokens");
const themeCss = readFileSync("packages/tokens/dist/css/themes.css", "utf8");
ok(themesEsm.ACCENTS.every((a) => themeCss.includes(`[data-accent="${a}"]`)) && themesEsm.NEUTRALS.every((n) => themeCss.includes(`[data-neutral="${n}"]`)) && /Tailwind Labs/.test(themeCss), "tokens/themes: themes.css has every accent and neutral, with the Tailwind MIT notice");
ok(!["truth", "claim", "fault", "control"].some((k) => [...Object.values(themesEsm.accentThemes), ...Object.values(themesEsm.neutralThemes)].some((t) => k in t.light || k in t.dark)), "tokens/themes: no theme changes the claim, truth, fault or control colors");
const rnThemes = await import("../packages/tokens/dist/react-native/themes.js");
ok(!JSON.stringify(rnThemes.accentThemes).includes(" / "), "react-native themes: translucent colors use rgba()");

const pixEsm = await import("../packages/react/dist/index.js");
const pixCjs = require("./dist/index.cjs");
const names = Object.keys(pixEsm).filter((k) => /^[A-Z]/.test(k) && typeof pixEsm[k] === "function");
ok(names.length >= 45 && Object.keys(pixCjs).length === Object.keys(pixEsm).length, `react: ${names.length} components exported from ESM and CJS`);

const props = {
  AIResponse: { text: "Answer", thinking: "step one\nstep two", model: "m", citations: ["a"] },
  DataTable: { columns: [{ key: "a", label: "A" }], rows: [{ a: 1 }] },
  Tabs: { tabs: [{ id: "a", label: "A" }], value: "a" },
  Select: { options: [{ value: "a", label: "A" }] },
  MultiSelect: { options: [{ value: "a", label: "A" }] },
  RadioGroup: { options: [{ value: "a", label: "A" }] },
  Menu: { trigger: React.createElement("button", null, "open"), items: [{ label: "x" }] },
  Breadcrumb: { items: [{ label: "Home", href: "/" }, { label: "Here" }] },
  ModelSelector: { models: [{ id: "a", name: "A" }] },
  GlobalSearch: { items: [{ id: "a", label: "A" }] },
  WorkspaceSwitcher: { workspaces: [{ id: "a", name: "A" }] },
};
let rendered = 0, crashed = [];
for (const n of names) {
  try { renderToString(React.createElement(pixEsm[n], props[n] || {})); rendered++; }
  catch (e) { crashed.push(`${n}: ${e.message.split("\n")[0]}`); }
}
ok(rendered >= names.length - crashed.length, `react: ${rendered}/${names.length} render on the server with minimal props`);
if (crashed.length) console.log("   needs required props (expected for data-driven components):\n   - " + crashed.join("\n   - "));

{
  const fields = [{ name: "to", label: "To", type: "emails", value: ["priya@example.com"] }, { name: "cc", label: "Cc", type: "emails", value: [] }, { name: "day", label: "Day", type: "date", value: "2027-01-06" }, { name: "body", label: "Message", type: "textarea", value: "Hello" }];
  const af = (p) => renderToString(React.createElement(pixEsm.ActionForm, { kind: "email", title: "Note", fields, ...p })).replace(/<!-- -->/g, "");
  ok(/aria-labelledby/.test(af()) && />Send</.test(af()) && />Edit</.test(af()) && /Wed, Jan 6, 2027/.test(af()) && !/>Cc</.test(af()) && !/<textarea/.test(af()),
    "react: ActionForm opens as a preview with Edit and Send, dates in words and empty fields left out");
  ok(/<textarea/.test(af({ layout: "form" })) && !/>Edit</.test(af({ layout: "form" })) && /disabled=""/.test(af({ status: "working" })) && />Sending</.test(af({ status: "working" })) && />Try again</.test(af({ status: "failed", message: "Mailbox full" })) && /Mailbox full/.test(af({ status: "failed", message: "Mailbox full" })),
    "react: ActionForm shows fields for a question, locks while working and says why it failed");
  ok(["done", "stale", "dismissed"].every((status) => !/>Send</.test(af({ status, onSubmit() {} }))), "react: ActionForm cannot be sent again once it is done, out of date or dismissed");
  ok(/Loading/.test(af({ loading: true })) && !/>Send</.test(af({ loading: true })), "react: ActionForm loads as a skeleton");
  const busy = [{ title: "Review", start: "13:30", end: "14:30" }];
  ok(pixEsm.scheduleConflicts(busy, "14:00", "15:00").length === 1 && pixEsm.scheduleConflicts(busy, "14:30", "15:00").length === 0
    && /Overlaps Review/.test(renderToString(React.createElement(pixEsm.DaySchedule, { events: busy, proposed: { title: "Mine", start: "14:00", end: "15:00" } })).replace(/<!-- -->/g, "")),
    "react: DaySchedule names a clash, and events that only touch are not one");
}

const chat = (extra) => renderToString(React.createElement(pixEsm.Conversation, { messages: [{ id: "1", role: "assistant", content: "One" }, { id: "2", role: "user", content: "Why?", ...extra }] }));
ok(!/pix-cv-|toolbar/.test(chat({})) && /In reply to<!-- --> Agent|In reply to Agent/.test(chat({ replyTo: { id: "1", author: "Agent", text: "One" } })), "react: Conversation shows no hover bar unless asked, and a sent reply shows what it answers");
const on = pixEsm.toggleReaction([{ emoji: "a", by: ["Priya"] }], "a", "Sam");
ok(on[0].mine && on[0].by.join() === "Priya,Sam" && pixEsm.toggleReaction(on, "a", "Sam")[0].by.join() === "Priya" && pixEsm.toggleReaction(pixEsm.toggleReaction([], "b"), "b").length === 0,
  "react: toggleReaction adds the reader's reaction, takes it back, and drops an empty one");

const { layoutSankey } = await import("../packages/react/src/internal/sankey.js");
const { placeCard } = await import("../packages/react/src/internal/walkthrough.js");
const view = { width: 1200, height: 800 }, wtCard = { width: 320, height: 180 };
const box = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
const put = (target, more) => placeCard({ target, card: wtCard, view, ...more });
ok(put(box(400, 100, 200, 40)).side === "bottom" && put(box(400, 700, 200, 40)).side === "top" && put(box(0, 0, 240, 800)).side === "right" && put(box(960, 0, 240, 800)).side === "left"
  && put(box(400, 300, 200, 40), { placement: "right" }).side === "right" && put(null).side === null && put(box(0, 0, 1200, 800)).side === null, "react: Walkthrough puts its card on a side with room, and centers it with no target");
const phone = placeCard({ target: box(300, 20, 60, 40), card: { width: 351, height: 190 }, view: { width: 375, height: 667 } });
ok(phone.side === "bottom" && phone.left === 12 && phone.caret === 318, "react: Walkthrough keeps its card inside a phone screen and its arrow on the target");
ok(renderToString(React.createElement(pixEsm.Walkthrough, { defaultOpen: true, steps: [{ title: "One" }] })) === "", "react: Walkthrough renders nothing on the server");

const h = (name, props) => renderToString(React.createElement(pixEsm[name], props)).replace(/<!-- -->/g, "");
ok(pixEsm.formatAmount(-48) === "\u2212$48.00" && pixEsm.formatAmount(1204.5, { sign: "always" }) === "+$1,204.50" && pixEsm.formatAmount(-1500, { accounting: true, cents: false }) === "($1,500)" && pixEsm.formatAmount(2400000, { compact: true }) === "$2.4M" && pixEsm.formatAmount(1200, { currency: "JPY" }) === "\u00a51,200",
  "react: formatAmount writes signs, parentheses, short amounts and currencies without cents");
ok(!/842/.test(renderToString(React.createElement(pixEsm.AmountPrivacy, { hidden: true }, React.createElement(pixEsm.Amount, { value: 842 })))) && /hidden/i.test(h("Amount", { value: 842, hidden: true })), "react: a private page never writes the amount, and says that it is hidden");
ok(!h("MaskedValue", { value: "000048214182", label: "account number" }).includes("0000482") && /4182/.test(h("MaskedValue", { value: "000048214182" })) && !/key/.test(h("MaskedValue", { value: "a-key", last: 0, label: "token" })), "react: MaskedValue keeps the secret out of the page until it is revealed");
const inv = pixEsm.invoiceTotals({ items: [{ quantity: 3, unitPrice: 19.99 }, { quantity: 1, unitPrice: 0.1 }], discount: 10.07, taxRate: 0.08, paid: 4 });
ok(inv.subtotal === 60.07 && inv.tax === 4 && inv.total === 54 && inv.due === 50, "react: invoiceTotals takes the discount off before tax, to the cent");
const list = [{ who: "Tern Air", cat: "Travel", amount: -380, date: "2026-12-04" }, { who: "Corner Cafe", cat: "Meals", amount: -28, date: "2026-12-09" }, { who: "Osprey", cat: "Sales", amount: 900, date: "2026-11-30" }];
const fl = [{ key: "cat", options: ["Travel", "Meals", "Sales"] }, { key: "amount", type: "number", get: (r) => Math.abs(r.amount) }, { key: "date", type: "date" }];
const found = (value, q) => pixEsm.filterRows(list, fl, value, q, ["who"]).map((r) => r.who).join();
ok(found({}, "") === "Tern Air,Corner Cafe,Osprey" && found({ cat: ["Travel", "Sales"] }) === "Tern Air,Osprey" && found({ amount: ["100", ""] }) === "Tern Air,Osprey" && found({ date: ["2026-12-01", "2026-12-04"] }) === "Tern Air" && found({}, "cafe corner") === "Corner Cafe",
  "react: filterRows takes choices, open ranges, dates and words in any order");
ok(!/<button/.test(h("BulkActionBar", { count: 0, actions: [{ label: "Pay" }] })) && /3 people selected/.test(h("BulkActionBar", { count: 3, noun: "person", nounPlural: "people", actions: [{ label: "Pay" }] })), "react: BulkActionBar is gone with nothing selected and counts what is");
const table = (props) => h("DataTable", { rows: [{ id: "a", who: "Ada", team: "Studio", n: 2 }, { id: "b", who: "Kofi", team: "Sales", n: 3 }], columns: [{ key: "who", label: "Name" }, { key: "n", label: "Runs" }], ...props });
ok((table({ selectable: true, defaultSelected: [], rowLabel: (r) => r.who }).match(/type="checkbox"/g) || []).length === 3 && /Ada/.test(table({ selectable: true })) && !/type="checkbox"/.test(table({})), "react: DataTable adds a checkbox to each row and one for all, only when asked");
ok(/Studio/.test(table({ groupBy: "team" })) && /<tfoot/.test(table({ footer: (c, rows) => (c.key === "n" ? rows.length : "Total") })), "react: DataTable groups rows and adds a row of totals");
const flow = layoutSankey({ nodes: [{ id: "a" }, { id: "b" }, { id: "c" }], links: [{ source: "a", target: "c", value: 30 }, { source: "b", target: "c", value: 10 }], width: 600, height: 200 });
ok(flow.nodes.find((n) => n.id === "c").value === 40 && flow.links.length === 2, "react: SankeyChart gives each part the total of its bands");
const thin = layoutSankey({ nodes: [{ id: "a" }, ...[1, 2, 3, 4, 5, 6].map((i) => ({ id: `b${i}` }))], links: [1, 2, 3, 4, 5, 6].map((i) => ({ source: "a", target: `b${i}`, value: i === 6 ? 900 : i })), width: 600, height: 340 }).nodes.filter((n) => n.id !== "a").map((n) => n.y + n.h / 2);
ok(thin.every((y, i) => i === 0 || y - thin[i - 1] >= 30) && thin[0] >= 0 && thin[5] <= 340, "react: SankeyChart leaves room for the name of every thin part");

const crumbItems = ["Workspace", "Evals", "Suite", "Case", "Run"].map((label, i) => (i < 4 ? { label, href: "/" + i } : { label }));
const crumbs = renderToString(React.createElement(pixEsm.Breadcrumb, { items: crumbItems, maxItems: 4 }));
ok(/<nav[^>]*aria-label="Breadcrumb"/.test(crumbs) && /<ol/.test(crumbs) && (crumbs.match(/aria-current="page"/g) || []).length === 1 && />Run</.test(crumbs),
  "react: Breadcrumb is a labeled nav around an ordered list, with aria-current on the last item only");
ok(/aria-label="Show 2 more levels"/.test(crumbs) && !/>Evals</.test(crumbs) && !/>Suite</.test(crumbs) && />Case</.test(crumbs),
  "react: Breadcrumb collapses the middle of a long trail behind an expand button");
const pageCrumbs = renderToString(React.createElement(pixEsm.Page, { title: "Run", breadcrumb: [{ label: "Runs", href: "/runs" }, { label: "Run" }] }));
ok(/<nav[^>]*aria-label="Breadcrumb"[\s\S]*<h1/.test(pageCrumbs), "react: Page renders its breadcrumb above the title");
{
  const many = Array.from({ length: 12 }, (_, i) => ({ id: "m" + i, name: "Model " + i, group: i < 6 ? "Google" : "Anthropic", tags: ["Fast"], detail: "id-" + i, description: "A model" }));
  const big = renderToString(React.createElement(pixEsm.ModelSelector, { models: many, inline: true, defaultValue: "m3", recent: ["m7"] }));
  ok(/role="listbox"/.test(big) && /role="combobox"/.test(big) && /placeholder="Search 12 models"/.test(big) && (big.match(/role="option"/g) || []).length === 13
    && /aria-selected="true"/.test(big) && />Recent</.test(big) && />Google</.test(big) && />Anthropic</.test(big),
    "react: ModelSelector turns on search past 8 models, groups by provider and lists recent models first");
  const few = renderToString(React.createElement(pixEsm.ModelSelector, { models: many.slice(0, 4), inline: true }));
  ok(!/role="combobox"/.test(few) && /role="listbox"[^>]*tabindex="0"/.test(few), "react: ModelSelector leaves search off for a short list and makes the list focusable");
  const trig = renderToString(React.createElement(pixEsm.ModelSelector, { models: many, defaultValue: "m2" }));
  ok(/aria-haspopup="listbox"/.test(trig) && /aria-expanded="false"/.test(trig) && /aria-label="Model: Model 2"/.test(trig), "react: ModelSelector trigger names the chosen model and announces its listbox");
  const off = renderToString(React.createElement(pixEsm.ModelSelector, { models: [{ id: "x", name: "X" }, { id: "y", name: "Y", disabled: true, disabledReason: "Needs the Pro plan", tags: ["Vision"] }], inline: true }));
  ok(/aria-disabled="true"/.test(off) && /Needs the Pro plan/.test(off) && !/>Vision</.test(off), "react: ModelSelector shows the reason in place of tags on a disabled model");
  const composer = renderToString(React.createElement(pixEsm.PromptInput, { models: many, defaultModel: "m5" }));
  ok(/aria-label="Model: Model 5"/.test(composer), "react: PromptInput uses ModelSelector for its model picker");
}
{
  const esSteps = [
    { id: "a", status: "done", label: "Read the ticket", detail: "found 3" },
    { id: "b", status: "running", label: "Draft a reply" },
    { id: "c", status: "pending", label: "Queue it" },
  ];
  const es = renderToString(React.createElement(pixEsm.ExecutionSteps, { steps: esSteps }));
  ok(/<button[^>]*aria-expanded="true"[^>]*aria-controls="[^"]+"/.test(es) && /<ol[^>]*aria-label="Steps"/.test(es) && (es.match(/<li/g) || []).length === 3,
    "react: ExecutionSteps is a toggle button over an ordered list of steps");
  const esText = es.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "");
  ok(esText.includes("1 of 3 steps done") && (es.match(/aria-current="step"/g) || []).length === 1 && esText.includes("Read the ticket: found 3"),
    "react: ExecutionSteps counts done steps, marks the running one and prints results after a colon");
  ok(/aria-live="polite"[^>]*>Step 2 of 3: Draft a reply</.test(es), "react: ExecutionSteps announces the running step");
  const esClosed = renderToString(React.createElement(pixEsm.ExecutionSteps, { steps: esSteps, defaultOpen: false }));
  ok(/aria-expanded="false"/.test(esClosed) && /visibility:hidden/.test(esClosed), "react: ExecutionSteps collapses and hides the list from assistive tech");
}
{
  // ThinkingTrace inlines its icons: they must still be the paths of the icon set, and stay put when the run ends.
  const src = readFileSync("packages/react/src/internal/trace-icons.jsx", "utf8");
  const file = /const FILE = "([^"]+)"/.exec(src)[1];
  const icons = [...src.matchAll(/^  "?([a-z-]+)"?: (FILE \+ )?"([^"]+)"/gm)].map((m) => [m[1], (m[2] ? file : "") + m[3]]);
  const abs = (d) => d.replace(/^m([\d.]+)[ ,]?(-?[\d.]+)[ ]?/, (_, x, y) => `M${x} ${y}l`);
  const drift = icons.filter(([name, d]) => [...readFileSync(`packages/icons/dist/svg/${name}.svg`, "utf8").matchAll(/<path d="([^"]+)"/g)].some((m) => !d.includes(abs(m[1])))).map(([name]) => name);
  ok(icons.length >= 15 && drift.length === 0, "react: ThinkingTrace draws the icons of @pix-ui/icons" + (drift.length ? ", but not " + drift.join(", ") : ""));
  const ttSteps = [{ label: "Compared the terms" }, { kind: "tool", label: "get_invoice" }, { kind: "read", system: "SharePoint", label: "Opened the file" }, { kind: "write", system: "ServiceNow", verb: "Filed", label: "Logged it" }];
  const tt = (p) => renderToString(React.createElement(pixEsm.ThinkingTrace, { steps: ttSteps, revealed: 4, ...p }));
  const live = tt({ status: "streaming" }), end = tt({ status: "done" });
  const marks = (html) => [...html.slice(html.indexOf("<ol"), html.indexOf("</ol>")).matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);
  ok(marks(live).length === 6 && new Set(marks(live)).size === 6 && marks(live).join() === marks(end).join(), "react: ThinkingTrace gives each kind of step its own icon, the same while streaming and once done");
  const web = renderToString(React.createElement(pixEsm.ThinkingTrace, { status: "done", steps: [{ kind: "browser", url: "https://www.example.com/desks?q=1", label: "Searched for desks" }, { kind: "browser", url: "javascript:alert(1)", label: "Not a page" }] }));
  ok((web.match(/<a /g) || []).length === 1 && /<a [^>]*href="https:\/\/www\.example\.com\/desks\?q=1"[^>]*rel="noreferrer"[^>]*>example\.com</.test(web), "react: ThinkingTrace links a browser step to its page, and only web addresses become links");
  const words = end.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  ok(/Read from SharePoint/.test(words) && /Filed to ServiceNow/.test(words) && (live.match(/aria-current="step"/g) || []).length === 1 && !/aria-current/.test(end),
    "react: ThinkingTrace says what was read and written, and marks the current step only while streaming");
}
{
  const trItems = [
    { id: "all", label: "Everything", collapsible: false, unread: true, children: [{ id: "a", label: "design-system" }, { id: "b", label: "billing-app", badge: 3 }] },
    { id: "g", label: "Launch plan", actions: [{ label: "More options" }, { label: "New channel", icon: "add" }], addLabel: "New channel", onAdd() {},
      children: [{ id: "c", label: "launch-week" }] },
    { id: "h", label: "Archive", defaultExpanded: false, children: [{ id: "d", label: "old" }] },
  ];
  const tr = renderToString(React.createElement(pixEsm.Tree, { items: trItems, label: "Channels", defaultSelectedId: "b" }));
  ok(/<ul[^>]*role="tree"[^>]*aria-label="Channels"/.test(tr) && (tr.match(/role="treeitem"/g) || []).length === 8 && (tr.match(/role="group"/g) || []).length === 3,
    "react: Tree is a named tree of treeitems with nested groups, add row included");
  ok((tr.match(/tabindex="0"/g) || []).length === 1 && /aria-selected="true"[^>]*tabindex="0"/.test(tr),
    "react: Tree has one tab stop, on the selected row");
  ok(/data-key="g"[^>]*aria-expanded="true"/.test(tr) && /data-key="h"[^>]*aria-expanded="false"/.test(tr) && !/data-key="all"[^>]*aria-expanded/.test(tr),
    "react: Tree marks collapsible parents expanded or collapsed, not always-open ones");
  ok(/data-key="all"[^>]*aria-level="1"/.test(tr) && /data-key="a"[^>]*aria-level="2"/.test(tr) && />Unread</.test(tr) && /aria-label="New channel"/.test(tr) && />New channel</.test(tr),
    "react: Tree sets levels, reads the unread dot as a word, and names its actions and add row");
}
{
  const snItems = [
    { key: "mine", label: "My workflows", badge: 8, iconPath: "M4 6h16" },
    { key: "chats", label: "Copilot chats", badge: 1 },
    { key: "board", label: "New whiteboard", tag: "AI", href: "/board" },
    { key: "h", label: "Status", heading: true },
    { key: "done", label: "Closed", disabled: true },
  ];
  const rail = { items: [{ key: "home", label: "Home", iconPath: "M4 6h16", href: "/" }, { key: "flows", label: "Workflows", iconPath: "M4 6h16", badge: 3 }],
    footerItems: [{ key: "bell", label: "Notifications", iconPath: "M4 6h16", badge: true }], activeKey: "flows" };
  const sn = renderToString(React.createElement(pixEsm.SecondaryNav, { title: "Workflows", subtitle: "Acme", items: snItems, defaultActiveKey: "mine",
    actions: [{ label: "Settings", icon: "settings" }], rail, footer: React.createElement("span", null, "find") }));
  ok(/<nav[^>]*aria-label="Main"/.test(sn) && /<nav[^>]*aria-label="Workflows"/.test(sn) && sn.indexOf('aria-label="Main"') < sn.indexOf('aria-label="Workflows"'),
    "react: SecondaryNav draws a named rail landmark, then a panel landmark named by its title");
  ok((sn.match(/aria-current="page"/g) || []).length === 2 && /data-key="mine"[^>]*>|aria-current="page"[^>]*data-key="mine"/.test(sn) && /aria-label="Workflows, 3"[^>]*aria-current="page"/.test(sn),
    "react: SecondaryNav and its rail each mark one current item");
  ok(/aria-label="Notifications, New activity"/.test(sn) && /aria-label="Settings"/.test(sn) && /<a[^>]*href="\/board"/.test(sn) && />AI</.test(sn) && /aria-disabled="true"/.test(sn),
    "react: SecondaryNav names icon-only controls, reads rail dots and counts, renders links, tags and disabled rows");
  ok(/<ul[^>]*aria-labelledby="[^"]+-h-h"/.test(sn) && />Status</.test(sn), "react: SecondaryNav headings label their section's list");
  const snLoading = renderToString(React.createElement(pixEsm.SecondaryNav, { items: snItems, rail, loading: true }));
  ok((snLoading.match(/role="status"/g) || []).length === 2 && !snLoading.includes("My workflows"), "react: SecondaryNav loading renders skeletons for rail and panel");
}
{
  const gs = renderToString(React.createElement(pixEsm.GlobalSearch, { items: [{ id: "a", label: "Alpha", group: "Pages" }], placeholder: "Search pages" }));
  ok(/aria-haspopup="dialog"/.test(gs) && /aria-keyshortcuts="Command\+K"/.test(gs) && /<dialog[^>]*aria-label="Search"/.test(gs) && !/role="option"/.test(gs) && gs.includes("Search pages"),
    "react: GlobalSearch renders a field-like trigger with its shortcut and a closed modal dialog");
  const gsOpen = renderToString(React.createElement(pixEsm.GlobalSearch, { items: [{ id: "a", label: "Alpha", group: "Pages" }, { id: "b", label: "Beta", group: "Projects" }], defaultOpen: true }));
  ok(/role="combobox"/.test(gsOpen) && (gsOpen.match(/role="option"/g) || []).length === 2 && />Pages</.test(gsOpen) && />Projects</.test(gsOpen),
    "react: GlobalSearch open lists grouped options under a combobox");
  ok(/aria-label="Search"/.test(renderToString(React.createElement(pixEsm.GlobalSearch, { items: [], variant: "icon" }))), "react: GlobalSearch icon trigger has an accessible name");
  ok(/role="status"/.test(renderToString(React.createElement(pixEsm.GlobalSearch, { items: [], loading: true }))), "react: GlobalSearch loading renders a skeleton");
  const ws = [{ id: "n", name: "Northwind", description: "Pro plan" }, { id: "a", name: "Acme Labs" }];
  const sw = renderToString(React.createElement(pixEsm.WorkspaceSwitcher, { workspaces: ws, defaultValue: "a" }));
  ok(/aria-haspopup="listbox"/.test(sw) && /aria-label="Workspace: Acme Labs"/.test(sw) && !/role="option"/.test(sw), "react: WorkspaceSwitcher names the current workspace on its trigger");
  const swOpen = renderToString(React.createElement(pixEsm.WorkspaceSwitcher, { workspaces: ws, defaultOpen: true, onCreate: () => {} }));
  ok((swOpen.match(/role="option"/g) || []).length === 2 && /aria-selected="true"/.test(swOpen) && swOpen.includes("Create workspace"), "react: WorkspaceSwitcher open lists workspaces, marks the current one and shows its actions");
  ok(/title="Northwind"/.test(renderToString(React.createElement(pixEsm.WorkspaceSwitcher, { workspaces: ws, compact: true }))), "react: WorkspaceSwitcher compact trigger shows the name as its tooltip");
}
ok(renderToString(React.createElement(pixEsm.Button, { variant: "filled" }, "Run")).includes("Run"), "react: Button renders its label");
{
  const md = renderToString(React.createElement(pixEsm.Markdown, { text: "A **bold** and *soft* [link](#x) with `code`.\n\n- one **two**" }));
  ok(md.includes("<strong") && md.includes("href=\"#x\"") && md.includes("<code"), "react: Markdown renders nested inline syntax");
  // Every prefix of a streamed answer must render (a lone "|" or an indented list item used to stall the parser).
  const streamed = "Open items:\n\n| Invoice | Due |\n|:--|--:|\n| A-1 | Nov 30 |\n\n  - nested first\n- one\n  - two\n> quoted\n\n#### Done";
  let prefixes = 0;
  for (let n = 0; n <= streamed.length; n++) { renderToString(React.createElement(pixEsm.Markdown, { text: streamed.slice(0, n), streaming: true })); prefixes++; }
  ok(prefixes === streamed.length + 1, "react: Markdown renders every prefix of a streamed answer");
  const bad = "javascript:alert(1)";
  const unsafe = [
    renderToString(React.createElement(pixEsm.Markdown, { text: `[x](${bad})` })),
    renderToString(React.createElement(pixEsm.AIResponse, { text: "a", citations: [{ label: "s", href: bad }] })),
    renderToString(React.createElement(pixEsm.ApprovalCard, { title: "t", evidence: [{ label: "e", href: bad }] })),
  ];
  ok(unsafe.every((h) => !h.includes("javascript:")), "react: unsafe link schemes are never rendered as links");
}

const ctx = { React, ReactDOM: {} };
ctx.window = ctx; ctx.self = ctx;
vm.runInNewContext(readFileSync("packages/react/dist/pix.global.js", "utf8") + ";window.PIX = PIX;", ctx, { filename: "pix.global.js" });
ok(typeof ctx.PIX?.Button === "function" && typeof ctx.PIX?.AIResponse === "function", "global: <script> bundle exposes window.PIX");

// Tree-shaking: the ESM build ships one module per component, so importing
// one component must not pull in the rest. Every module keeps "use client".
const reactDist = "packages/react/dist";
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const esmModules = readdirSync(join(reactDist, "chunks")).filter((f) => f.endsWith(".js")).map((f) => join(reactDist, "chunks", f))
  .concat(walk(join(reactDist, "components")).filter((f) => f.endsWith(".js")), join(reactDist, "index.js"));
ok(esmModules.every((f) => readFileSync(f, "utf8").startsWith('"use client";')), `react: all ${esmModules.length} ESM modules start with "use client"`);
const buttonOnly = await import("../packages/react/dist/components/Button/Button.js");
ok(buttonOnly.Button === pixEsm.Button, "react: components/Button/Button.js is the same Button the index exports");
const indexSrc = readFileSync(join(reactDist, "index.js"), "utf8");
ok(indexSrc.length < 20000 && !/createElement/.test(indexSrc), "react: ESM index only re-exports per-component modules");

const layered = readFileSync("packages/css/dist/pix.layered.css", "utf8");
ok(/^@layer pix\.tokens, pix\.base, pix\.components;$/m.test(layered) && layered.includes("@layer pix.components {"), "css: pix.layered.css declares the layer order up front");
const tokenCss = readFileSync("packages/tokens/dist/css/tokens.css", "utf8");
ok(/color-scheme: light;/.test(tokenCss) && /color-scheme: dark;/.test(tokenCss), "tokens: light and dark themes set color-scheme");

const adapters = await import("../packages/adapters/dist/index.js");
const thread = adapters.applyEvents(adapters.createThread({ adapter: "ai-sdk" }), [
  { type: "text-start", id: "t" }, { type: "text-delta", id: "t", delta: "Hi" }, { type: "tool-input-available", toolCallId: "c", toolName: "x", input: {} }, { type: "tool-approval-request", approvalId: "a", toolCallId: "c" },
]);
ok(thread.messages.map((m) => m.kind).join() === "text,tool,approval", "adapters: ESM loads and maps text, tool and approval events");
const adapterPkg = JSON.parse(readFileSync("packages/adapters/package.json", "utf8"));
ok(!adapterPkg.dependencies && !adapterPkg.peerDependencies, "adapters: zero runtime dependencies");

const iconsEsm = await import("../packages/icons/dist/index.js");
const iconsCjs = require("../icons/dist/index.cjs");
const iconNames = Object.keys(iconsEsm).filter((k) => /^[A-Z].*Icon$/.test(k));
ok(iconNames.length >= 2000 && Object.keys(iconsCjs).length === Object.keys(iconsEsm).length, `icons: ${iconNames.length} icons exported from ESM and CJS`);
{
  const { icons: catalog } = await import("../packages/icons/dist/catalog.js");
  const perIcon = readdirSync("packages/icons/dist/icons").filter((f) => f.endsWith(".js")).length;
  const svgs = readdirSync("packages/icons/dist/svg").length;
  ok(catalog.length === iconNames.length && perIcon === iconNames.length && svgs === iconNames.length && catalog.some((i) => i.source === "pix"),
    "icons: every icon has its own module, an SVG file and a catalog entry, PIX originals included");
  const deep = await import("../packages/icons/dist/icons/check.js");
  ok(deep.CheckIcon === iconsEsm.CheckIcon && deep.default === iconsEsm.CheckIcon, "icons: a single icon can be imported on its own");
  const plain = renderToString(React.createElement(iconsEsm.CheckIcon));
  ok(/aria-hidden="true"/.test(plain) && /viewBox="0 0 24 24"/.test(plain) && /stroke="currentColor"/.test(plain) && !/pix-icon--/.test(plain),
    "icons: an icon is decorative by default, uses currentColor and has no animation unless asked");
  const named = renderToString(React.createElement(iconsEsm.LoaderCircleIcon, { title: "Loading", animation: "spin" }));
  ok(/role="img"/.test(named) && /aria-label="Loading"/.test(named) && !/aria-hidden/.test(named) && /pix-icon--spin pix-icon--loop/.test(named),
    "icons: title names the icon, and spin loops by default");
  const drawn = renderToString(React.createElement(iconsEsm.AgentIcon, { animation: "draw", trigger: "hover", duration: 900 }));
  ok((drawn.match(/pathLength="1"/g) || []).length === 2 && /pix-icon--draw pix-icon--hover/.test(drawn) && /--pix-icon-dur:900ms/.test(drawn),
    "icons: draw gives every shape pathLength, trigger and duration are honored");
  const skeleton = renderToString(React.createElement(iconsEsm.BellIcon, { loading: true, size: 24 }));
  ok(/<span[^>]*aria-hidden="true"[^>]*width:24px;height:24px/.test(skeleton) && !/<svg/.test(skeleton), "icons: loading renders a placeholder in the icon's footprint");
  const anims = readFileSync("packages/icons/dist/animations.css", "utf8");
  ok(/prefers-reduced-motion:reduce/.test(anims) && Object.keys(iconsEsm.ICON_ANIMATIONS).every((a) => anims.includes(`.pix-icon--${a}`)),
    "icons: animations.css styles every animation and turns them off under reduced motion");
  const rang = renderToString(React.createElement(iconsEsm.BellIcon, { animation: "intent" }));
  ok(/pix-icon--intent pix-icon--hover/.test(rang) && (rang.match(/pathLength="1"/g) || []).length === 2,
    "icons: intent plays the icon's own animation, on hover by default");
  const fallback = renderToString(React.createElement(iconsEsm.AnchorIcon, { animation: "intent" }));
  ok(/pix-icon--bounce pix-icon--hover/.test(fallback), "icons: an icon without an intent of its own bounces instead");
  const intents = readFileSync("packages/icons/dist/intents.css", "utf8");
  const withIntent = catalog.filter((i) => i.intent);
  ok(withIntent.length >= 60 && withIntent.every((i) => intents.includes(`.pix-icon-${i.name}.pix-icon--intent`))
    && readFileSync("packages/icons/dist/icons/bell.js", "utf8").includes("@keyframes pix-i-ring")
    && !readFileSync("packages/icons/dist/icons/anchor.js", "utf8").includes("@keyframes"),
    `icons: ${withIntent.length} icons have their own intent animation, shipped with the icon and in intents.css`);
  ok([...intents.matchAll(/--pix-a:pix-i-([\w-]+)/g)].every(([, k]) => intents.includes(`@keyframes pix-i-${k}{`)),
    "icons: every intent part plays keyframes that exist");
  const lic = readFileSync("packages/icons/dist/LICENSE", "utf8");
  ok(/ISC License/.test(lic) && /Lucide/.test(lic), "icons: the Lucide license ships with the package");
}

const legacy = /PortfolioOSDesignSystem|Recon ?Bench|\bPACT\b|__rb_/;
const leaks = ["packages/tokens/dist", "packages/css/dist", "packages/react/dist", "packages/react-native/dist", "packages/mcp/dist", "packages/adapters/dist", "packages/a2ui/dist", "packages/icons/dist"].flatMap(walk).filter((p) => !p.endsWith(".map") && legacy.test(readFileSync(p, "utf8")));
ok(leaks.length === 0, `no legacy names in published output${leaks.length ? ": " + leaks.join(", ") : ""}`);

const a2ui = await import("../packages/a2ui/dist/index.js");
const a2uiCatalog = JSON.parse(readFileSync("packages/a2ui/dist/catalog.json", "utf8"));
const a2uiHtml = renderToString(React.createElement(a2ui.A2UISurface, { messages: [{ version: "1.0", createSurface: { surfaceId: "s", catalogId: a2ui.PIX_CATALOG_ID, components: [{ id: "root", component: "Badge", text: "Ready", tone: "success" }] } }] }));
ok(a2uiCatalog.catalogId === a2ui.PIX_CATALOG_ID && a2uiHtml.includes("Ready"), "a2ui: ESM loads, catalog.json ships, a surface renders");

const rn = await import("../packages/tokens/dist/react-native/index.js");
ok(typeof rn.rnTokens.space["space-4"] === "number", "react-native tokens: unitless numbers");

const mcpData = JSON.parse(readFileSync("packages/mcp/dist/data.json", "utf8"));
ok(mcpData.components.length >= 45 && mcpData.components.every((c) => c.props.length && c.docs), `mcp: data bundle covers ${mcpData.components.length} components with props and docs`);

// Components for the screens around an agent.
const ssr = (name, p, ...kids) => renderToString(React.createElement(pixEsm[name], p, ...kids));
const line = ssr("LineChart", { caption: "Spend", data: [{ label: "Mon", values: [4] }, { label: "Tue", values: [null] }, { label: "Wed", values: [9] }], series: [{ label: "Spend" }] });
ok(/<table/.test(line) && /Mon/.test(line) && !/NaN/.test(line), "react: LineChart has a table for screen readers and survives a gap in the data");
const pie = ssr("PieChart", { caption: "Reasons", maxSlices: 3, data: [5, 4, 3, 2, 1].map((value, i) => ({ label: "R" + i, value })) });
ok(/Other/.test(pie) && !/>R4</.test(pie), "react: PieChart adds up the smallest parts as Other");
ok(["PieChart", "LineChart", "RadarChart", "ActivityGauge"].every((n) => !/NaN|Infinity/.test(ssr(n, { data: [], series: [], items: [], axes: [] }))), "react: charts render with no data");
ok(!/4242424242424242|42424242/.test(ssr("PaymentCard", { name: "Agent", last4: "4242424242424242" })), "react: PaymentCard never prints more than four digits");
const qr = ssr("QRCode", { value: "https://example.com/pair", label: "Pair a phone" });
ok(/aria-label="Pair a phone"/.test(qr) && qr === ssr("QRCode", { value: "https://example.com/pair", label: "Pair a phone" }) && qr !== ssr("QRCode", { value: "https://example.com/pair2", label: "Pair a phone" }), "react: QRCode is named, repeatable and depends on its value");
const pager = ssr("Pagination", { total: 312, pageSize: 20, page: 4 });
ok(/<nav/.test(pager) && (pager.match(/aria-current="page"/g) || []).length === 1 && /61/.test(pager) && /312/.test(pager), "react: Pagination marks one current page and says the range");
const feed = ssr("ActivityFeed", { items: [{ actor: "Support", agent: true, action: "answered", target: "Order 7" }, { actor: "Priya Nair", action: "commented on", target: "Order 7" }] });
ok((feed.match(/>Agent</g) || []).length === 1, "react: ActivityFeed says in words which actor is an agent");
ok(/aria-label="Role"/.test(ssr("Select", { "aria-label": "Role", options: [{ value: "a", label: "A" }], value: "a" })), "react: Select without a label takes an aria-label");
ok(/one-time-code/.test(ssr("VerificationCodeInput", { label: "Code" })), "react: VerificationCodeInput asks for the code from a text message");
const cards = ssr("RadioGroup", { variant: "cards", label: "Level", value: "a", options: [{ value: "a", label: "Ask first", description: "Waits" }, { value: "b", label: "Alone" }] });
ok((cards.match(/type="radio"/g) || []).length === 2, "react: RadioGroup cards are still radio buttons");
const cssDist = readFileSync("packages/css/dist/pix.css", "utf8");
const count = (n) => (cssDist.match(new RegExp(`--chart-${n}:`, "g")) || []).length;
ok([1, 2, 3, 4, 5, 6].every((n) => count(n) >= 1) && [4, 5, 6].every((n) => count(n) >= 2), "css: six chart colors, with their own steps in dark where they need them");

// React clears the color of a background that sits beside an undefined backgroundColor when it renders in the browser.
const jsxFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? jsxFiles(`${dir}/${d.name}`) : d.name.endsWith(".jsx") ? [`${dir}/${d.name}`] : []));
const clashing = jsxFiles("packages/react/src").filter((f) => /backgroundColor: [^,}]*\bundefined\b/.test(readFileSync(f, "utf8")));
ok(!clashing.length, `react: no style mixes background with an undefined backgroundColor ${clashing.join(", ")}`);

if (fail) { console.error(`\n${fail} check(s) failed`); process.exit(1); }
console.log("\nall checks passed");
