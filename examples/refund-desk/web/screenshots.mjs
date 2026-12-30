// Take the pictures for the README and the docs, from the version of the page that needs no server.
//   npm run build:demo && npx playwright install chromium && node screenshots.mjs ../docs/images
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { preview } from "vite";

const out = process.argv[2] ?? "screenshots";
mkdirSync(out, { recursive: true });
const site = await preview({ build: { outDir: "dist-demo" }, preview: { port: 4199 } });
const browser = await chromium.launch();

async function shoot({ name, width = 1280, height = 900, scheme = "light", fullPage = false, steps }) {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme, deviceScaleFactor: 2 });
  await page.goto("http://localhost:4199");
  await steps(page);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) console.error(`${name}: the page is ${wide}px too wide`);
  await page.close();
}

const start = (page) => page.getByRole("button", { name: "Start the agent" }).click();
const untilChecked = (page) => page.getByText("Every request is checked").waitFor({ timeout: 60_000 });
const toNeedsYou = async (page) => { await start(page); await untilChecked(page); await page.waitForTimeout(600); };

await Promise.all([
  shoot({ name: "start", steps: (page) => page.getByText("12 refund requests waiting").waitFor() }),
  shoot({ name: "needs-you", height: 1000, steps: toNeedsYou }),
  shoot({ name: "needs-you-dark", height: 1000, scheme: "dark", steps: toNeedsYou }),
  shoot({ name: "needs-you-full", fullPage: true, steps: toNeedsYou }),
  shoot({ name: "phone", width: 390, height: 844, steps: toNeedsYou }),
  shoot({ name: "phone-full", width: 390, height: 844, fullPage: true, steps: toNeedsYou }),
  shoot({ name: "words", height: 1000, steps: async (page) => {
    await toNeedsYou(page);
    await page.getByRole("button", { name: "What Tom will read" }).click();
  } }),
  shoot({ name: "answered", height: 1000, steps: async (page) => {
    await toNeedsYou(page);
    for (const answer of ["Ask the courier to check", "Refund $184.00", "Ask Elise for a photo"]) {
      await page.getByRole("button", { name: answer }).click();
      await page.waitForTimeout(700);
    }
  } }),
]);

await browser.close();
await site.close();
