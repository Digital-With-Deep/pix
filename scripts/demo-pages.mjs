#!/usr/bin/env node
// Opens every page of the demo bank (/demo/bank) in Chromium, wide in light and dark and at phone width, and fails when a page
//   - logs an error, has no heading, or is wider than the window, or
//   - has a control with no accessible name.
// Then it uses the demo the way a visitor would: sends money, pays a bill, freezes a card and so on.
//
//   pnpm build && pnpm --filter docs build      # produces apps/docs/out
//   pnpm exec playwright install chromium       # once per machine
//   node scripts/demo-pages.mjs [--site apps/docs/out] [--shots <dir>]   # --shots keeps a picture of every page
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic } from "./screenshots.mjs";
import { unnamed } from "./a11y-pages.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const pagesIn = (dir, base = dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? pagesIn(join(dir, e.name), base) : e.name === "index.html" ? [relative(base, dir)] : []));

/** What a visitor does. Each one starts with a fresh demo. */
const FLOWS = {
  "send money": async ({ go, page, see }) => {
    await go("move/send");
    await page.getByRole("button", { name: /Slateline Freight/ }).click();
    await page.getByLabel("Amount").fill("900000");
    await see(/more than the account holds/);
    await page.getByLabel("Amount").fill("1200");
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.getByRole("button", { name: "Send $1,200.00" }).click();
    await see("On its way to Slateline Freight");
    await page.getByRole("link", { name: "See it in transactions" }).click();
    await see("−$1,200.00");
    await go("accounts");
    await see("$841,116.42");
  },
  "transfer between accounts": async ({ go, page, see }) => {
    await go("move/transfer");
    await page.getByRole("button", { name: "$10,000", exact: true }).click();
    await page.getByRole("button", { name: /^Transfer \$10,000/ }).click();
    await see("From Operating to Tax reserve");
    await go("accounts/reserve");
    await see("$273,750.35");
  },
  "pay a bill": async ({ go, page, see }) => {
    await go("payments/bills");
    await page.locator("tbody tr", { hasText: "Volt and Company" }).click();
    await page.getByRole("button", { name: "Pay $4,188.32" }).click();
    await page.getByRole("button", { name: /^Paid/ }).click();
    await page.locator("tbody tr", { hasText: "Volt and Company" }).waitFor();
    await see("Paid");
  },
  "approve two expenses at once": async ({ go, page, see, shoot }) => {
    await go("spend/reimbursements");
    await page.locator("thead input[type=checkbox]").check();
    await see("2 expenses selected");
    await shoot("two selected");
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    const ask = page.getByRole("alertdialog", { name: "Approve 2 expenses for $235.10?" });
    await ask.getByRole("button", { name: "Go back" }).click();
    await see("2 expenses selected");
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await ask.getByRole("button", { name: "Approve", exact: true }).click();
    await see("Nothing to review");
  },
  "pay three bills at once, after one more question": async ({ go, page, see, shoot }) => {
    await go("payments/bills");
    for (const vendor of ["Bramble Legal", "Pinecrest Clay Supply", "Volt and Company"]) await page.locator("tbody tr", { hasText: vendor }).getByRole("checkbox").check();
    await see("3 bills selected");
    const bar = page.getByRole("button", { name: "Pay now", exact: true }), ask = page.getByRole("alertdialog", { name: "Pay 3 bills for $26,028.82?" });
    await bar.click();
    await ask.waitFor();
    await shoot("pay three bills");
    await page.evaluate(() => document.documentElement.classList.add("dark"));
    await shoot("pay three bills dark");
    await page.evaluate(() => document.documentElement.classList.remove("dark"));
    await page.setViewportSize({ width: 390, height: 844 });
    await shoot("pay three bills phone");
    await page.setViewportSize({ width: 1360, height: 900 });
    // Escape pays nothing, and the bills stay selected.
    await page.keyboard.press("Escape");
    await see("3 bills selected");
    await bar.click();
    await ask.getByRole("button", { name: "Pay now" }).click();
    await see("3 bills paid");
    await go("accounts");
    await see("$816,287.60");
  },
  "freeze a card": async ({ go, page, see }) => {
    await go("cards");
    await page.locator("tbody tr", { hasText: "9035" }).click();
    await page.getByRole("button", { name: "Freeze", exact: true }).click();
    await page.getByRole("button", { name: "Unfreeze", exact: true }).waitFor();
    await see("Card frozen");
  },
  "create a card": async ({ go, page, see }) => {
    await go("move/card");
    await page.getByRole("button", { name: "Create card" }).click();
    await see("Enter a name.");
    await page.getByRole("textbox", { name: "Card name" }).fill("Kiln parts");
    await page.getByRole("button", { name: "Create card" }).click();
    await see("Kiln parts is ready");
    await page.getByRole("link", { name: "See your cards" }).click();
    await see("Kiln parts");
  },
  "send an invoice": async ({ go, page, see, shoot }) => {
    await go("move/request");
    await page.getByRole("button", { name: /^Customer/ }).or(page.getByRole("combobox", { name: /^Customer/ })).first().click();
    await page.getByRole("option", { name: /Tidepool Market/ }).click();
    await page.getByRole("button", { name: /^Item 1/ }).or(page.getByRole("combobox", { name: /^Item 1/ })).first().click();
    await page.getByRole("option", { name: /Bedside carafe/ }).click();
    await page.getByLabel("Quantity of item 1").fill("10");
    await see("$320.00");
    await shoot("invoice form");
    await page.getByRole("button", { name: "Send invoice" }).click();
    await see("Invoice sent");
    await go("invoices");
    await see("LK-1053");
  },
  "filter and search payments": async ({ go, page, see }) => {
    await go("transactions");
    await page.getByPlaceholder("Search payments").fill("Osprey");
    await see("12 of 479");
    await page.getByRole("button", { name: /^Category/ }).click();
    await page.getByRole("checkbox", { name: "Rent" }).check();
    await see("0 of 479");
  },
  "open a payment and change its category": async ({ go, page, see, shoot }) => {
    await go("transactions");
    await page.locator("tbody tr", { hasText: "Tern Air" }).first().click();
    await see("Categorized");
    await shoot("payment details");
    await page.getByRole("dialog").getByRole("button", { name: /Category/ }).or(page.getByRole("dialog").getByRole("combobox", { name: /Category/ })).first().click();
    await page.getByRole("option", { name: "Travel" }).click();
    await see("Category changed");
  },
  "finish a month's reconciliation": async ({ go, page, see }) => {
    await go("books/reconcile");
    await see("Look for a payment of this size");
    await page.locator("tbody tr", { hasText: "Maple and Main" }).filter({ hasText: "$18,450.00" }).getByRole("checkbox").check();
    await page.getByRole("button", { name: "Finish December" }).click();
    await see("December is matched. Nothing is left to do.");
  },
  "put a rule first by keyboard": async ({ go, page, see }) => {
    await go("books/rules");
    const handle = page.getByRole("button", { name: /Freight/ }).first();
    await handle.focus();
    await page.keyboard.press("Space"); await page.keyboard.press("ArrowUp"); await page.keyboard.press("Space");
    await see("Order saved");
    if (!/Freight/.test(await page.locator(".lw-main li").first().innerText())) throw new Error("Freight is not first");
  },
  "open an invoice, a card and the phone menu": async ({ go, page, see, shoot }) => {
    await go("invoices");
    await page.locator("tbody tr", { hasText: "LK-1051" }).click();
    await see("Lobby mug, cobalt glaze");
    await shoot("invoice details");
    await go("cards");
    await page.locator("tbody tr", { hasText: "5520" }).click();
    await see("Latest payments");
    await shoot("card details");
    await page.setViewportSize({ width: 390, height: 844 });
    await go("cards");
    await page.getByRole("button", { name: "Open the menu" }).click();
    await page.getByRole("link", { name: "Bills", exact: true }).first().click();
    await see("Past due");
  },
  "look as an employee": async ({ go, page, see }) => {
    await go("");
    await page.getByRole("button", { name: "Who you are in the demo" }).click();
    await page.getByRole("menuitem", { name: /Employee/ }).click();
    await page.getByRole("button", { name: "Who you are in the demo" }).filter({ hasText: "employee" }).waitFor();
    await go("books/balance-sheet");
    await see("is for admins and bookkeepers");
  },
  "hide the amounts": async ({ go, page }) => {
    await go("accounts");
    await page.locator("#lw-hide").click();
    await page.waitForTimeout(300);
    if (/\$\d/.test(await page.locator(".lw-main table").first().innerText())) throw new Error("an amount still shows");
  },
  "find a page from the search": async ({ go, page, see }) => {
    await go("");
    await page.keyboard.press("Control+k");
    await page.keyboard.type("balance sheet");
    await page.waitForTimeout(400);
    await page.keyboard.press("Enter");
    await see("What the company has, what it owes");
    if (await page.getByRole("dialog").filter({ visible: true }).count()) throw new Error("a search is still open over the page");
  },
};

async function main() {
  const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
  const site = resolve(root, arg("--site") ?? "apps/docs/out"), shots = arg("--shots"), dir = join(site, "demo/bank");
  if (!existsSync(join(dir, "index.html"))) throw new Error(`no demo at ${dir}. Run \`pnpm build && pnpm --filter docs build\` first.`);
  if (shots) mkdirSync(shots, { recursive: true });
  const shoot = (page, name) => (shots ? page.screenshot({ path: join(shots, `${name.replace(/[^a-z0-9]+/gi, "-")}.jpg`), type: "jpeg", quality: 70, fullPage: true, animations: "disabled" }) : null);
  // One past pay run stands for all of them.
  const pages = pagesIn(dir).filter((p) => !/^payroll\/runs\/2026-/.test(p) || p.endsWith("2026-12-28")).sort();
  const { chromium } = await import("playwright");
  const { server, origin } = await serveStatic(site), browser = await chromium.launch(), problems = [];
  const url = (p) => `${origin}/demo/bank/${p ? `${p}/` : ""}`;
  const listen = (page, name) => {
    page.on("pageerror", (e) => problems.push(`${name}: ${e.message.split("\n")[0]}`));
    page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) problems.push(`${name}: ${m.text().split("\n")[0].slice(0, 220)}`); });
  };
  try {
    const work = [[1360, "light"], [1360, "dark"], [390, "light"]].flatMap(([width, theme]) => pages.map((p) => ({ width, theme, p })));
    await Promise.all([0, 1, 2, 3].map(async () => {
      for (let job = work.shift(); job; job = work.shift()) {
        const name = `${job.p || "home"} ${job.width < 600 ? "phone" : job.theme}`, page = await browser.newPage({ viewport: { width: job.width, height: 900 }, reducedMotion: "reduce" });
        listen(page, name);
        await page.addInitScript((t) => localStorage.setItem("theme", t), job.theme);
        try {
          await page.goto(url(job.p), { waitUntil: "load", timeout: 30_000 });
          await page.waitForTimeout(500);
          await shoot(page, name);
          if (!(await page.locator("h1").count())) problems.push(`${name}: no heading`);
          const wide = await page.evaluate(() => {
            const w = document.documentElement.clientWidth, over = document.documentElement.scrollWidth - w;
            if (over <= 1) return null;
            const el = [...document.querySelectorAll(".lw-main *")].find((e) => e.getBoundingClientRect().right > w + 1 && ![...e.children].some((c) => c.getBoundingClientRect().right > w + 1));
            return `${over}px wider than the window${el ? `, at <${el.tagName.toLowerCase()}> "${(el.textContent || "").slice(0, 40)}"` : ""}`;
          });
          if (wide) problems.push(`${name}: ${wide}`);
          for (const line of unnamed(await page.locator(".lw").ariaSnapshot())) problems.push(`${name}: no accessible name: ${line}`);
        } catch (err) { problems.push(`${name}: ${err.message.split("\n")[0]}`); }
        await page.close();
      }
    }));
    for (const [name, run] of Object.entries(FLOWS)) {
      const context = await browser.newContext({ viewport: { width: 1360, height: 900 }, reducedMotion: "reduce" }), page = await context.newPage();
      page.setDefaultTimeout(8000);
      listen(page, `flow "${name}"`);
      const go = async (p) => { await page.goto(url(p), { waitUntil: "load" }); await page.waitForTimeout(400); };
      const see = (text) => page.getByText(text).filter({ visible: true }).first().waitFor();
      try { await run({ page, go, see, shoot: (what) => shoot(page, `flow ${what}`) }); console.log(`✓ ${name}`); } catch (err) { problems.push(`flow "${name}": ${err.message.split("\n").slice(0, 4).join(" ").slice(0, 400)}`); }
      await shoot(page, `flow ${name}`);
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
  if (problems.length) { console.error(`✗ demo bank: ${problems.length} problem(s):\n   - ${[...new Set(problems)].join("\n   - ")}`); process.exit(1); }
  console.log(`✓ demo bank: ${pages.length} pages, wide and on a phone, light and dark, and ${Object.keys(FLOWS).length} things a visitor does`);
}

main().catch((err) => { console.error(`demo bank: ${err.message}`); process.exit(1); });
