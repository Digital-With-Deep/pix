// Take the pictures for the README and the docs, from the version of the page that needs no server.
//   npm run build:demo && npm install --no-save playwright geist && npx playwright install chromium && node screenshots.mjs ../docs/images
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
import { preview } from "vite";

const out = process.argv[2] ?? "screenshots";
mkdirSync(out, { recursive: true });
const site = await preview({ build: { outDir: "dist-demo" }, preview: { port: 4199 } });
const browser = await chromium.launch();
// Whatever fonts this computer has, the pictures use the same one.
const face = (name, file) => `@font-face { font-family: "${name}"; font-weight: 100 900; src: url(data:font/woff2;base64,${readFileSync(`node_modules/geist/dist/fonts/${file}`, "base64")}); }`;
const FONTS = `${face("Geist", "geist-sans/Geist-Variable.woff2")} ${face("Geist Mono", "geist-mono/GeistMono-Variable.woff2")} :root, [data-theme] { --font-sans: "Geist"; --font-mono: "Geist Mono"; }`;

async function shoot({ name, width = 1280, height = 900, scheme = "light", fullPage = false, target, scale = 2, steps }) {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme, deviceScaleFactor: scale });
  await page.goto("http://localhost:4199");
  await page.addStyleTag({ content: FONTS });
  await page.evaluate(() => document.fonts.ready);
  await steps(page);
  await (target ? page.locator(target) : page).screenshot({ path: `${out}/${name}.png`, ...(!target && { fullPage }) });
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) console.error(`${name}: the page is ${wide}px too wide`);
  await page.close();
}

const press = (page, name) => page.getByRole("button", { name, exact: true }).click();
const reviewed = async (page) => {
  await press(page, "Start the agent");
  await page.getByText("Every expense is reviewed").waitFor({ timeout: 60_000 });
  await page.waitForTimeout(600);
};
const toPriya = async (page) => { await reviewed(page); await page.waitForTimeout(200); }; // hers is the first
const toDraft = async (page) => {
  await reviewed(page);
  await page.getByRole("button", { name: /^Policies/ }).click();
  await press(page, "Change Meals");
  await page.getByLabel("Condition 2: dollars").fill("70");
  await press(page, "Add to the draft");
  await page.getByText("would come out differently").waitFor();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
};

await Promise.all([
  shoot({ name: "start", steps: (page) => page.getByText("16 expenses waiting").waitFor() }),
  shoot({ name: "needs-you", height: 1000, steps: toPriya }),
  shoot({ name: "needs-you-dark", height: 1000, scheme: "dark", steps: toPriya }),
  shoot({ name: "needs-you-full", fullPage: true, steps: toPriya }),
  shoot({ name: "phone", width: 390, height: 844, steps: toPriya }),
  shoot({ name: "phone-full", width: 390, height: 844, fullPage: true, steps: toPriya }),
  shoot({ name: "policies", height: 1000, steps: toDraft }),
  shoot({ name: "policies-dark", height: 1000, scheme: "dark", steps: toDraft }),
  shoot({ name: "policies-phone", width: 390, height: 844, steps: toDraft }),
  shoot({ name: "policies-phone-full", width: 390, height: 844, fullPage: true, steps: toDraft }),
  shoot({ name: "editor", height: 900, steps: async (page) => {
    await page.getByRole("button", { name: /^Policies/ }).click();
    await press(page, "Change Alcohol without a client");
    await page.waitForTimeout(400);
  } }),
  shoot({ name: "editor-phone", width: 390, height: 844, steps: async (page) => {
    await page.getByRole("button", { name: /^Policies/ }).click();
    await press(page, "Add something to approve");
    await page.waitForTimeout(400);
  } }),
  shoot({ name: "draft-card", height: 1000, target: ".draft", scale: 4, steps: async (page) => {
    await toDraft(page);
    await press(page, "Change Alcohol without a client");
    await page.getByRole("button", { name: "Remove it" }).click();
    await page.getByText("2 of the 16").waitFor();
  } }),
  shoot({ name: "submit", height: 900, steps: async (page) => { await press(page, "Submit an expense"); await page.waitForTimeout(400); } }),
]);

await browser.close();
await site.close();
