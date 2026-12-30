// Concatenate tokens + base + components into dist/pix.css, and ship the parts.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { createRequire } from "node:module";
import { AVATARS, avatarSvg } from "./src/avatars.mjs";
const require = createRequire(import.meta.url);
const tokens = readFileSync(require.resolve("@pix-ui/tokens/css"), "utf8");
const base = readFileSync("src/base.css", "utf8");
const comps = readFileSync("src/components.css", "utf8");
mkdirSync("dist", { recursive: true });
const head = "/*! PIX — Primitives for Intelligent eXperiences · @pix-ui/css · MIT */\n";
writeFileSync("dist/pix.css", head + tokens + "\n" + base + "\n" + comps);
// Opt-in cascade layers (Modern Web Guidance: declare @layer order up front).
// Same rules, wrapped so any unlayered app CSS overrides PIX without
// specificity fights. pix.css stays unlayered, so existing apps don't change.
writeFileSync(
  "dist/pix.layered.css",
  head +
    "@layer pix.tokens, pix.base, pix.components;\n" +
    `@layer pix.tokens {\n${tokens}}\n` +
    `@layer pix.base {\n${base}}\n` +
    `@layer pix.components {\n${comps}}\n`
);
copyFileSync("src/base.css", "dist/base.css");
copyFileSync("src/components.css", "dist/components.css");
// Opt-in color themes (accent and neutral, built from the Tailwind CSS palette): load after pix.css.
copyFileSync(require.resolve("@pix-ui/tokens/css/themes"), "dist/themes.css");
copyFileSync(require.resolve("@pix-ui/tokens/css/themes/auto-dark"), "dist/themes.auto-dark.css");
// Avatars: one SVG file per preset, plus the functions that draw them in other colors.
mkdirSync("dist/avatars", { recursive: true });
for (const a of AVATARS) writeFileSync(`dist/avatars/${a.id}.svg`, avatarSvg(a.id) + "\n");
copyFileSync("src/avatars.mjs", "dist/avatars.js");
copyFileSync("src/avatars.d.ts", "dist/avatars.d.ts");
console.log("@pix-ui/css: dist/pix.css (tokens + base + components) dist/pix.layered.css and dist/themes.css; " + AVATARS.length + " avatars");
