#!/usr/bin/env node
// Builds a shadcn-compatible registry into public/r so that
//   npx shadcn add https://pixui.digitalwithdeep.com/r/<example>.json
// installs @pix-ui/react and drops a working example into the project.
//
// PIX ships as a package whose components import each other, so the registry
// never copies component source: each item is one example file plus a
// dependency on @pix-ui/react. Each block on /blocks is an item too, named
// block-<slug>, holding the whole screen as one file. The output is generated
// (gitignored) and served as static files by the docs export.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { docsRoot, findWaiting, readPreviewPages, readTsxExamples, sentenceCase, siteUrl } from "./docs-content.mjs";
import { BLOCKS, blockDependencies, blockKindInline, blockRegistryName, blockSourcePath, blockTarget, readBlockSource, standaloneBlockSource } from "./blocks-content.mjs";

export const ITEM_SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";
export const REGISTRY_SCHEMA = "https://ui.shadcn.com/schema/registry.json";

const INSTALL_NOTE =
  'Import the PIX stylesheet once at your app root: `import "@pix-ui/react/styles.css";`. ' +
  "Set `data-theme=\"dark\"` on `<html>` for dark mode.";

// Examples that call React hooks need the client directive under the Next.js
// App Router; it is ignored by other bundlers.
const usesHooks = (src) => /\bReact\.use[A-Z]\w*\(|\buse(State|Effect|Ref|Memo|Callback|Reducer|Id)\(/.test(src);

export function withClientDirective(src) {
  if (!usesHooks(src) || /^\s*["']use client["']/.test(src)) return src;
  return `"use client";\n\n${src}`;
}

/** The PIX packages an example needs: React always, then every other @pix-ui package it imports (icons, a2ui). */
export function exampleDependencies(src) {
  const found = new Set(["@pix-ui/react"]);
  for (const m of src.matchAll(/from\s+["'](@pix-ui\/[a-z0-9-]+)/g)) found.add(m[1]);
  return [...found];
}

/** Maps each example name to the component page that previews it. */
export function indexPagesByExample(pages) {
  const byExample = new Map();
  for (const page of pages) {
    for (const p of page.previews) if (!byExample.has(p.name)) byExample.set(p.name, { page, preview: p });
  }
  return byExample;
}

export function buildRegistryItem(example, ref) {
  const { page, preview } = ref ?? {};
  const variant = preview?.title ? sentenceCase(preview.title) : example.name.replace(page ? `${page.slug}-` : "", "").replace(/-/g, " ");
  const title = page ? `${page.title}: ${variant}` : example.name.replace(/-/g, " ");
  const description = page?.description || `PIX example ${example.name}.`;
  return {
    $schema: ITEM_SCHEMA,
    name: example.name,
    type: "registry:block",
    title,
    description,
    dependencies: exampleDependencies(example.source),
    ...(page ? { categories: [page.slug] } : {}),
    docs: INSTALL_NOTE,
    files: [
      {
        path: `registry/examples/${example.file}`,
        type: "registry:component",
        content: withClientDirective(example.source),
        target: `components/pix/${example.name}.tsx`,
      },
    ],
  };
}

/**
 * A whole block (a full screen from /blocks) as one registry item: the block's
 * page source without the docs-only theme wrapper, written to
 * components/pix/blocks/<slug>.tsx. `source` is the block's page.tsx as it is
 * in the docs app.
 */
export function buildBlockItem(block, source) {
  return {
    $schema: ITEM_SCHEMA,
    name: blockRegistryName(block.slug),
    type: "registry:block",
    title: `${block.title} block: ${blockKindInline(block.kind)}`,
    description: block.blurb,
    dependencies: blockDependencies(source),
    categories: ["blocks"],
    docs: INSTALL_NOTE + " Render the default export on a route of its own; it fills the viewport.",
    files: [
      {
        path: blockSourcePath(block.slug),
        type: "registry:component",
        content: standaloneBlockSource(source),
        target: blockTarget(block.slug),
      },
    ],
  };
}

export function buildRegistry(examples, pages, blocks = []) {
  const byExample = indexPagesByExample(pages);
  const seen = new Set();
  const claim = (name) => {
    if (seen.has(name)) throw new Error(`duplicate registry item: ${name}`);
    if (name === "registry") throw new Error("an example named \"registry\" would overwrite registry.json");
    seen.add(name);
  };
  const items = examples.map((e) => {
    claim(e.name);
    return buildRegistryItem(e, byExample.get(e.name));
  });
  for (const { block, source } of blocks) {
    const item = buildBlockItem(block, source);
    claim(item.name);
    items.push(item);
  }
  const index = {
    $schema: REGISTRY_SCHEMA,
    name: "pix",
    homepage: siteUrl,
    items: items.map(({ $schema, files, ...rest }) => ({
      ...rest,
      files: files.map(({ content, ...f }) => f),
    })),
  };
  return { items, index };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const outDir = join(docsRoot, "public", "r");
  const blocks = BLOCKS.map((block) => ({ block, source: readBlockSource(block.slug) }));
  // Examples of parts that are not on npm yet would install a package without them, so they wait for the release.
  const released = JSON.parse(readFileSync(join(docsRoot, "..", "..", "packages", "react", "package.json"), "utf8")).version;
  const pages = readPreviewPages(), waiting = new Set(pages.flatMap((p) => findWaiting(p.body, released)));
  const { items, index } = buildRegistry(readTsxExamples().filter((e) => !waiting.has(e.name)), pages, blocks);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  for (const item of items) writeFileSync(join(outDir, `${item.name}.json`), JSON.stringify(item, null, 2) + "\n");
  writeFileSync(join(outDir, "registry.json"), JSON.stringify(index, null, 2) + "\n");
  console.log(`@pix-ui/docs: shadcn registry → ${items.length} items in public/r (${blocks.length} blocks)`);
}
