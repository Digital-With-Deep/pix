#!/usr/bin/env node
// Builds @pix-ui/icons: one ES module per icon (so apps ship only what they import), a CommonJS
// bundle, types, a catalog for galleries and search, plain SVG files and the animation CSS.
// Icons come from Lucide (ISC, the lucide-static dev dependency) plus the PIX originals in src/.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { PIX_ICONS } from "./src/pix-icons.mjs";
import { INTENTS, intentCss } from "./src/intents.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "dist");
const lucideDir = join(here, "node_modules", "lucide-static");
const lucideVersion = JSON.parse(readFileSync(join(lucideDir, "package.json"), "utf8")).version;
const lucideNodes = JSON.parse(readFileSync(join(lucideDir, "icon-nodes.json"), "utf8"));
const lucideTags = JSON.parse(readFileSync(join(lucideDir, "tags.json"), "utf8"));

const LICENSE_NOTE = `PIX icons include Lucide icons (ISC, https://lucide.dev, some derived from Feather, MIT). See LICENSE.`;

/** check-circle-2 -> CheckCircle2Icon */
export const componentName = (name) => name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase()) + "Icon";

// ---- Collect -------------------------------------------------------------
const icons = [];
for (const [name, nodes] of Object.entries(lucideNodes)) {
  icons.push({ name, source: "lucide", nodes, tags: (lucideTags[name] || []).slice(0, 10) });
}
for (const [name, def] of Object.entries(PIX_ICONS)) {
  if (lucideNodes[name]) throw new Error(`PIX icon "${name}" collides with a Lucide icon of the same name`);
  icons.push({ name, source: "pix", nodes: def.nodes, tags: def.tags });
}
icons.sort((a, b) => a.name.localeCompare(b.name));
for (const name of Object.keys(INTENTS)) {
  if (!icons.some((i) => i.name === name)) throw new Error(`intent for "${name}", which is not an icon`);
}
const seen = new Map();
for (const icon of icons) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(icon.name)) throw new Error(`bad icon name: ${icon.name}`);
  icon.component = componentName(icon.name);
  if (!/^[A-Z]/.test(icon.component)) icon.component = "I" + icon.component;
  if (seen.has(icon.component)) throw new Error(`${icon.name} and ${seen.get(icon.component)} both become ${icon.component}`);
  seen.set(icon.component, icon.name);
  const intent = INTENTS[icon.name];
  if (intent) {
    for (const [child] of intent.parts) {
      if (child !== "*" && !(child >= 1 && child <= icon.nodes.length)) throw new Error(`${icon.name}: intent animates shape ${child}, but the icon has ${icon.nodes.length}`);
    }
    icon.intent = intent.does;
    icon.intentCss = intentCss(icon.name, intent);
  }
  for (const [tag, attrs] of icon.nodes) {
    if (!["path", "circle", "rect", "line", "ellipse", "polyline", "polygon"].includes(tag)) throw new Error(`${icon.name}: unexpected <${tag}>`);
    if (Object.keys(attrs).some((k) => k === "style" || k.startsWith("on"))) throw new Error(`${icon.name}: unexpected attribute`);
  }
}

// ---- Emit ----------------------------------------------------------------
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "icons"), { recursive: true });
mkdirSync(join(dist, "svg"), { recursive: true });

const rawCss = readFileSync(join(here, "src", "animations.css"), "utf8");
const minCss = rawCss.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "").replace(/\s*([{};,>])\s*/g, "$1").replace(/;}/g, "}").trim();
writeFileSync(join(dist, "animations.css"), rawCss);
const runtime = readFileSync(join(here, "src", "runtime.js"), "utf8").replace('"__PIX_ICON_CSS__"', JSON.stringify(minCss));
if (runtime.includes("__PIX_ICON_CSS__")) throw new Error("animation CSS placeholder not replaced");
writeFileSync(join(dist, "runtime.js"), `/*! @pix-ui/icons | MIT | ${LICENSE_NOTE} */\n` + runtime);

const runtimeTypes = readFileSync(join(here, "src", "runtime.d.ts"), "utf8");
const indexJs = [`/*! @pix-ui/icons | MIT | ${LICENSE_NOTE} */`, `export { createIcon, ensureIconStyles, ICON_ANIMATIONS } from "./runtime.js";`];
const indexDts = [runtimeTypes, ""];

for (const icon of icons) {
  const nodes = JSON.stringify(icon.nodes);
  writeFileSync(join(dist, "icons", `${icon.name}.js`),
    `import { createIcon } from "../runtime.js";\nexport const ${icon.component} = /*#__PURE__*/ createIcon(${JSON.stringify(icon.name)}, ${nodes}, ${JSON.stringify(icon.component)}${icon.intentCss ? ", " + JSON.stringify(icon.intentCss) : ""});\nexport default ${icon.component};\n`);
  writeFileSync(join(dist, "icons", `${icon.name}.d.ts`),
    `import type { PixIcon } from "../index.js";\nexport declare const ${icon.component}: PixIcon;\nexport default ${icon.component};\n`);
  indexJs.push(`export { ${icon.component} } from "./icons/${icon.name}.js";`);
  indexDts.push(`/** \`${icon.name}\`${icon.source === "pix" ? " (PIX original)" : ""} */\nexport declare const ${icon.component}: PixIcon;`);

  const attrs = (a) => Object.entries(a).map(([k, v]) => ` ${k}="${String(v).replace(/"/g, "&quot;")}"`).join("");
  const inner = icon.nodes.map(([tag, a]) => `<${tag}${attrs(a)} pathLength="1"/>`).join("");
  const note = icon.source === "lucide" ? `<!-- Lucide v${lucideVersion}, ISC -->\n` : "";
  writeFileSync(join(dist, "svg", `${icon.name}.svg`),
    `${note}<svg xmlns="http://www.w3.org/2000/svg" class="pix-icon pix-icon-${icon.name}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>\n`);
}
writeFileSync(join(dist, "index.js"), indexJs.join("\n") + "\n");

// Every icon's intent animation in one file, for plain HTML and other frameworks. React icons
// add their own when they play, so apps never load intents for icons they don't use.
const withIntent = icons.filter((i) => i.intentCss);
writeFileSync(join(dist, "intents.css"),
  `/* @pix-ui/icons intent animations: each icon's own motion. Use with animations.css and the\n   classes pix-icon pix-icon-<name> pix-icon--intent pix-icon--hover (or --loop, --once). */\n` +
  withIntent.map((i) => `/* ${i.name}: ${i.intent} */\n${i.intentCss}`).join("\n") + "\n");
// The same CSS as a module, for galleries that load it on demand instead of on every page.
writeFileSync(join(dist, "intents.js"), `/*! @pix-ui/icons intents */\nexport const intentStyles = ${JSON.stringify(Object.fromEntries(withIntent.map((i) => [i.name, i.intentCss])))};\n`);
writeFileSync(join(dist, "intents.d.ts"), `/** Each icon's intent animation CSS, by icon name, for icons that have one. */\nexport declare const intentStyles: Record<string, string>;\n`);
writeFileSync(join(dist, "index.d.ts"), indexDts.join("\n") + "\n");

// Catalog: names, tags and inner SVG markup for galleries, pickers and search. Kept out of the
// main entry so apps that only render icons never download it.
const markup = (nodes) => nodes.map(([tag, a]) => `<${tag}${Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join("")}/>`).join("");
const catalog = icons.map((i) => ({ name: i.name, component: i.component, source: i.source, tags: i.tags, svg: markup(i.nodes), ...(i.intent ? { intent: i.intent } : {}) }));
writeFileSync(join(dist, "catalog.js"),
  `/*! @pix-ui/icons catalog | ${LICENSE_NOTE} */\nexport const lucideVersion = ${JSON.stringify(lucideVersion)};\nexport const icons = ${JSON.stringify(catalog)};\n`);
writeFileSync(join(dist, "catalog.d.ts"), `export interface IconEntry {
  /** File and class name, such as \`check-circle\`. */
  name: string;
  /** React export, such as \`CheckCircleIcon\`. */
  component: string;
  /** \`pix\` for PIX originals, \`lucide\` for icons from Lucide. */
  source: "pix" | "lucide";
  /** Search words. */
  tags: string[];
  /** The icon's inner SVG markup on a 24 by 24 grid, without the outer <svg>. */
  svg: string;
  /** What the icon's own animation does (\`animation="intent"\`), for icons that have one. */
  intent?: string;
}
/** Every icon, sorted by name. */
export declare const icons: IconEntry[];
/** The Lucide release the set was built from. */
export declare const lucideVersion: string;
`);

// CommonJS: one file for require() users. ESM users get per-icon modules instead.
await build({ entryPoints: [join(dist, "index.js")], outfile: join(dist, "index.cjs"), bundle: true, format: "cjs", platform: "neutral",
  external: ["react"], target: "es2019", minifyWhitespace: true, legalComments: "eof", logLevel: "warning" });

copyFileSync(join(here, "LICENSE"), join(dist, "LICENSE"));
const pix = icons.filter((i) => i.source === "pix").length;
console.log(`@pix-ui/icons: ${icons.length} icons (${pix} PIX originals, ${icons.length - pix} from Lucide ${lucideVersion}), ${withIntent.length} with intent animations`);
