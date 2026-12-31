// Shared readers for the docs content, used by build-shadcn-registry.mjs and by
// the @pix-ui/mcp data build. Zero dependencies beyond Node, so other packages
// can import it without pulling in the docs app's toolchain.
import { readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const docsRoot = join(here, "..");
export const examplesDir = join(docsRoot, "registry", "examples");
export const componentPagesDir = join(docsRoot, "content", "docs", "components");
export const siteUrl = "https://pixui.digitalwithdeep.com";

/** Splits `---\nkey: value\n---` frontmatter from an mdx body. Values are single-line strings. */
export function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    data[kv[1]] = v;
  }
  return { data, body: text.slice(m[0].length) };
}

const attr = (tag, name) => new RegExp(`\\b${name}=["']([^"']*)["']`).exec(tag)?.[1] ?? null;

/** `<Preview title="…" name="…" />` and `<Compare name="…" … />` references in document order. */
export function findPreviews(body) {
  return [...body.matchAll(/<(?:Preview|Compare)\b[^>]*\/?>/g)].map((m) => ({ name: attr(m[0], "name"), title: attr(m[0], "title") })).filter((p) => p.name);
}

const parts = (v) => String(v).split("-")[0].split(".").map(Number);
/** True when version `a` is newer than version `b`: "0.14.0" than "0.13.2". */
export function newerThan(a, b) {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

/**
 * Examples that need a newer @pix-ui/react than the one released. `<Since version="…" />` above the
 * first heading covers the whole page; under a heading it covers that section.
 */
export function findWaiting(body, released) {
  const out = [], [top, ...sections] = body.split(/^## /m);
  const waits = (text) => [...text.matchAll(/<Since\b[^>]*\/>/g)].some((m) => newerThan(attr(m[0], "version"), released));
  if (waits(top)) return findPreviews(body).map((p) => p.name);
  for (const s of sections) if (waits(s)) out.push(...findPreviews(s).map((p) => p.name));
  return out;
}

/** `<PropsTable component="…" />` references in document order. */
export function findPropsTables(body) {
  return [...body.matchAll(/<PropsTable\b[^>]*\/?>/g)].map((m) => attr(m[0], "component")).filter(Boolean);
}

/**
 * Turns an mdx body into plain markdown: drops import/export lines and
 * replaces each Preview and PropsTable tag with a one-line pointer to the
 * example or props table it stood for. Fenced code blocks are left untouched.
 */
export function mdxToText(body) {
  const out = [];
  let fence = null;
  for (const line of body.split(/\r?\n/)) {
    const f = /^\s*(```+|~~~+)/.exec(line);
    if (fence) {
      out.push(line);
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
      continue;
    }
    if (f) { fence = f[1]; out.push(line); continue; }
    if (/^\s*(import|export)\s/.test(line)) continue;
    const compare = /^\s*<Compare\b[^>]*\/>\s*$/.test(line);
    if (compare) {
      out.push(`- Avoid: ${attr(line, "avoid")}\n- Prefer: ${attr(line, "prefer")} See example \`${attr(line, "name")}\`.`);
      continue;
    }
    if (/^\s*<PropsTable\b[^>]*\/>\s*$/.test(line)) {
      const component = attr(line, "component");
      if (component) out.push(`Props for \`${component}\` are listed in its props table.`);
      continue;
    }
    if (/^\s*<Since\b[^>]*\/>\s*$/.test(line)) {
      out.push(`Needs \`@pix-ui/react\` ${attr(line, "version")} or newer.`);
      continue;
    }
    const preview = /^\s*<Preview\b[^>]*\/>\s*$/.exec(line);
    if (preview) {
      const name = attr(line, "name");
      const title = attr(line, "title");
      out.push(`Example \`${name}\`${title ? ` (${sentenceCase(title)})` : ""}.`);
      continue;
    }
    out.push(line);
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** "WITH ICON" → "with icon"; leaves mixed-case text alone. */
export function sentenceCase(s) {
  return s === s.toUpperCase() ? s.toLowerCase() : s;
}

/** Every component page: slug, frontmatter, previews and prop tables. */
export function readComponentPages(dir = componentPagesDir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .sort()
    .map((f) => {
      const { data, body } = parseFrontmatter(readFileSync(join(dir, f), "utf8"));
      return {
        slug: basename(f, ".mdx"),
        title: data.title ?? basename(f, ".mdx"),
        description: data.description ?? "",
        body,
        previews: findPreviews(body),
        components: findPropsTables(body),
      };
    });
}

/**
 * Pages whose previews map examples to docs: every component page, the page examples, the design
 * guidelines, then any top-level docs page that has previews of its own (such as Icons).
 */
export function readPreviewPages() {
  const topLevel = readComponentPages(join(docsRoot, "content", "docs")).filter((page) => page.previews.length);
  const examples = readComponentPages(join(docsRoot, "content", "docs", "examples"));
  const guidelines = readComponentPages(join(docsRoot, "content", "docs", "guidelines"));
  return [...readComponentPages(), ...examples, ...guidelines, ...topLevel];
}

/**
 * React examples (`*.tsx`) only; the html/Angular `*.css.ts` examples are skipped, and so are the
 * `*-avoid.tsx` halves of a <Compare>, which nobody should install.
 */
export function readTsxExamples(dir = examplesDir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".tsx") && !f.endsWith("-avoid.tsx"))
    .sort()
    .map((f) => ({ name: basename(f, ".tsx"), file: f, source: readFileSync(join(dir, f), "utf8") }));
}

export const docsUrl = (slug) => `${siteUrl}/docs/components/${slug}/`;
export const registryItemUrl = (name) => `${siteUrl}/r/${name}.json`;
