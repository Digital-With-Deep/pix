#!/usr/bin/env node
// Takes the pictures of the demo bank that the home page shows: each page in light and dark, wide and on a phone, as WebP.
// Run it after a change to those pages, and commit what it writes.
//
//   pnpm build && pnpm --filter docs build      # produces apps/docs/out
//   pnpm exec playwright install chromium       # once per machine
//   node scripts/demo-pictures.mjs [--site apps/docs/out] [--out apps/docs/public/demo-pictures]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { serveStatic } from "./screenshots.mjs";
import { DEMO_PICTURES, PICTURE_SIZES, pictureFile } from "../apps/docs/scripts/demo-pictures.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name, fallback) => { const i = process.argv.indexOf(name); return resolve(root, i > 0 ? process.argv[i + 1] : fallback); };
const site = arg("--site", "apps/docs/out"), out = arg("--out", "apps/docs/public/demo-pictures");

const { chromium } = await import("playwright");
const { server, origin } = await serveStatic(site), browser = await chromium.launch();
try {
  mkdirSync(out, { recursive: true });
  const blank = await browser.newPage();
  for (const [size, { width, height, scale }] of Object.entries(PICTURE_SIZES)) for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: "reduce" }), page = await context.newPage();
    await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
    for (const { slug, path } of DEMO_PICTURES) {
      await page.goto(`${origin}/demo/bank/${path}`, { waitUntil: "load" });
      await page.addStyleTag({ content: "*{scrollbar-width:none!important}" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(500);
      const png = (await page.screenshot({ animations: "disabled" })).toString("base64");
      // Chromium writes the WebP, so nothing else has to be installed.
      const webp = await blank.evaluate(async (src) => {
        const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode();
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; c.getContext("2d").drawImage(img, 0, 0);
        return c.toDataURL("image/webp", 0.86).split(",")[1];
      }, png);
      const file = join(out, pictureFile(slug, size, theme)), bytes = Buffer.from(webp, "base64");
      writeFileSync(file, bytes);
      console.log(`✓ ${pictureFile(slug, size, theme)} ${Math.round(bytes.length / 1024)} KB`);
    }
    await context.close();
  }
} finally { await browser.close(); server.close(); }
