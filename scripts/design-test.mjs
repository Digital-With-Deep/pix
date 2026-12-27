// Design system test: keeps the source of the components, the CSS classes and the copyable examples
// on the scales the design guidelines describe (apps/docs/content/docs/guidelines).
//
//   - text sizes come from the type scale, so nothing is 12.5px or smaller than 11px
//   - text weights are 400, 500, 600 or 700
//   - --fg-muted is ink for icons and marks, never for words (it is 3:1, words need 4.5:1)
//   - gaps come from the spacing scale and its half steps
//   - corners in the components read the radius tokens, so one theme changes all of them
//   - words are spelled the US way (color, neighbor, labeled) in every tracked file
//   - every --token a component reads exists, so no component falls back to a fixed color in dark mode
//
// A letter drawn as a picture (a file type inside a file icon, an initial in a 14px tile) may be
// smaller than the scale, and a drawing of a real object may have its own corners: put `mark-text` in a comment on its line, or hide it with aria-hidden.
// Pure JavaScript, no dependencies. Run `pnpm build` first; `pnpm test` runs this script.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
export const SIZES = [11, 12, 13, 14, 16, 18, 20, 24, 30, 36, 48, 60];
export const WEIGHTS = [400, 500, 600, 700];
export const GAPS = [0, 1, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 40, 48, 64, 80, 96];

const isMark = (line) => /mark-text|aria-hidden/.test(line);

/** Problems in one source file, as "line: what is wrong". `strict` also checks gaps and corners. */
export function check(source, { strict = true, tokens = null } = {}) {
  const out = [];
  source.split("\n").forEach((line, i) => {
    const say = (msg) => out.push(`${i + 1}: ${msg}`);
    const sizes = [...line.matchAll(/\b[1-9]\d0 (\d+(?:\.\d+)?)px/g), ...line.matchAll(/font-?[sS]ize: ?(\d+(?:\.\d+)?)(?=[ ,;}]|px|$)/g)].map((m) => +m[1]);
    for (const s of sizes) if (!SIZES.includes(s) && !isMark(line)) say(`text size ${s}px is not on the type scale (${SIZES.join(", ")})`);
    for (const m of line.matchAll(/(?:font(?:-w|W)eight: ?["']?|font: ?["'`]?)(\d{3})\b/g)) if (!WEIGHTS.includes(+m[1])) say(`text weight ${m[1]} is not one of ${WEIGHTS.join(", ")}`);
    // A style that sets a font and --fg-muted in the same braces is coloring words.
    for (const m of line.matchAll(/\{[^{}]*--fg-muted[^{}]*\}/g)) if (/font(Size|Family|-size)?:/.test(m[0])) say("--fg-muted colors words here; use --fg3, the quietest ink for text");
    if (strict) {
      for (const m of line.matchAll(/\b(?:gap|rowGap|columnGap): ?(\d+)(?=[ ,;}]|px|$)/g)) if (!GAPS.includes(+m[1])) say(`gap ${m[1]}px is not on the spacing scale (${GAPS.join(", ")})`);
      for (const m of line.matchAll(/border-?[rR]adius: ?(\d+)(?=[ ,;}]|px|$)/g)) if (+m[1] >= 2 && +m[1] < 100 && !isMark(line)) say(`corner ${m[1]}px is fixed; read a --radius token so themes reach it`);
    }
    if (tokens) for (const m of line.matchAll(/var\((--[a-z][a-z0-9-]*)/g)) if (!tokens.has(m[1]) && !m[1].startsWith("--pix-")) say(`${m[1]} is not a PIX token, so it always shows its fallback`);
  });
  return out;
}

// UK spellings the project does not use, as word stems with the US one. Names owned by others stay as they are:
// findNeighbour (Fumadocs) and "cancelled" in quotes or a path (AG-UI and MCP status values).
const UK = [["colo" + "ur", "color"], ["neighbo" + "ur", "neighbor"], ["behavio" + "ur", "behavior"], ["hono" + "ur", "honor"], ["favo" + "ur", "favor"], ["cent" + "re", "center"], ["gr" + "ey", "gray"], ["label" + "led(?!by)", "labeled"], ["cancel" + "led", "canceled"], ["organi" + "sation", "organization"], ["(?:recogn|organ|normal|optim|custom|summar|initial|token|annual|author|visual)i" + "s(?:e|ed|es|ing)\\b", "the -ize form"]];
const ukWords = new RegExp(UK.map(([w]) => `(\\b\\w*?${w}\\w*)`).join("|"), "gi");

/** UK spellings in one file, as "line: what to write". */
export function spelling(source) {
  const out = [];
  source.replace(/findNeighbour|labelledby|["/]cancelled["]/gi, "").split("\n").forEach((line, i) => {
    for (const m of line.matchAll(ukWords)) out.push(`${i + 1}: "${m[0]}" is the UK spelling; write ${UK[m.slice(1).findIndex(Boolean)][1]}`);
  });
  return out;
}

const walk = (dir, ext) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : []; });

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let css;
  try { css = readFileSync(join(root, "packages/css/dist/pix.css"), "utf8"); }
  catch (e) { console.error(`✗ design: cannot read the built stylesheet (${e.message}); run pnpm build first`); process.exit(1); }
  const react = walk(join(root, "packages/react/src"), ".jsx");
  const sources = react.map((f) => readFileSync(f, "utf8")).join("\n");
  // Tokens, plus the variables a component sets for itself and the knobs an app may set (--pix-*, --radius-card).
  const tokens = new Set([...css.matchAll(/^\s*(--[a-z0-9-]+):/gm), ...sources.matchAll(/["'`{;(\s](--[a-z0-9-]+)["'`]?\]?:/g)].map((m) => m[1]));
  for (const t of ["--radius-card", "--blue-500"]) tokens.add(t);
  const files = [
    ...react.map((f) => [f, { tokens }]),
    [join(root, "packages/css/src/components.css"), {}],
    ...walk(join(root, "apps/docs/registry/examples"), ".tsx").map((f) => [f, { strict: false }]),
  ];
  const problems = files.flatMap(([f, opt]) => check(readFileSync(f, "utf8"), opt).map((p) => `${relative(root, f)}:${p}`));
  let tracked = [];
  try { tracked = execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" }).split("\n").filter((f) => /\.(mdx?|[jt]sx?|mjs|css|json|html|ya?ml|vue|svelte)$/.test(f) && f !== "pnpm-lock.yaml" && f !== "scripts/design-test.mjs"); }
  catch { /* not a git checkout: the scales above are still checked */ }
  for (const f of tracked) {
    let text;
    try { text = readFileSync(join(root, f), "utf8"); } catch { continue; } // deleted but not committed yet
    problems.push(...spelling(text).map((p) => `${f}:${p}`));
  }
  if (problems.length) { console.error(`✗ design: ${problems.length} place(s) off the scales in the design guidelines:\n   - ${problems.join("\n   - ")}`); process.exit(1); }
  console.log(`✓ design: ${files.length} files use the type, weight, spacing and corner scales, and only tokens that exist; ${tracked.length} files are in US English`);
}
