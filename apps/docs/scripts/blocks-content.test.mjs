import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { BLOCKS, blockHandoff, blocksDir, readBlockSource, standaloneBlockSource } from "./blocks-content.mjs";
import { buildRegistry } from "./build-shadcn-registry.mjs";

test("Lynx is the first block, so /blocks opens on it", () => {
  assert.equal(BLOCKS[0].slug, "lynx");
});

test("every block has a preview page and no slug clashes with the preview folder", () => {
  const slugs = BLOCKS.map((b) => b.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(!slugs.includes("preview"));
  for (const slug of slugs) assert.ok(existsSync(join(blocksDir, slug, "page.tsx")), `missing preview/${slug}/page.tsx`);
});

test("a block's source as a user gets it drops the docs-only ThemedShell", () => {
  const src = "'use client';\nimport { ThemedShell } from '@/components/ThemedShell';\nimport { Button } from '@pix-ui/react';\nexport default function X() {\n  return (\n    <ThemedShell>\n      <Button />\n    </ThemedShell>\n  );\n}\n";
  const out = standaloneBlockSource(src);
  assert.ok(!out.includes("ThemedShell"));
  assert.match(out, /<>\n\s+<Button \/>\n\s+<\/>/);
});

test("a docs-only import left in a block is an error, but the same text inside a string is not", () => {
  assert.throws(() => standaloneBlockSource("import { x } from '@/lib/x';\n"), /docs-only/);
  assert.throws(() => standaloneBlockSource("import {\n  y,\n} from './y';\n"), /docs-only/);
  assert.doesNotThrow(() => standaloneBlockSource('const s = `import { config } from "./config";`;\n'));
});

test("every real block reads back with only React and @pix-ui imports", () => {
  for (const b of BLOCKS) {
    const out = standaloneBlockSource(readBlockSource(b.slug));
    const froms = [...out.matchAll(/^(?:import|\})[^\n]*from ['"]([^'"]+)['"]/gm)].map((m) => m[1]);
    for (const f of froms) assert.ok(f === "react" || f === "@pix-ui/react" || f === "@pix-ui/icons", `${b.slug} imports ${f}`);
  }
});

test("the handoff prompt names the registry item and fits in a single-quoted shell string and a Cursor link", () => {
  for (const b of BLOCKS) {
    const h = blockHandoff(b);
    assert.ok(h.prompt.includes(h.registryUrl));
    assert.equal(h.shadcn, `npx shadcn@latest add https://pixui.digitalwithdeep.com/r/block-${b.slug}.json`);
    assert.ok(!h.prompt.includes("'"));
    assert.ok(h.prompt.includes(b.slug === "starter" ? "adds @pix-ui/react, @pix-ui/css and @pix-ui/icons" : b.slug === "orbit" ? "adds @pix-ui/react and @pix-ui/icons" : "adds @pix-ui/react and writes"));
    assert.equal(h.claude, `claude '${h.prompt}'`);
    assert.equal(h.codex, `codex '${h.prompt}'`);
    const url = new URL(h.cursor);
    assert.equal(url.origin + url.pathname, "https://cursor.com/link/prompt");
    assert.equal(url.searchParams.get("text"), h.prompt);
    assert.ok(h.cursor.length < 10000, "Cursor deeplinks are capped at 10,000 characters");
  }
});

test("each block is a registry item named block-<slug> with one standalone file", () => {
  const blocks = BLOCKS.slice(0, 2).map((block) => ({ block, source: readBlockSource(block.slug) }));
  const { items, index } = buildRegistry([], [], blocks);
  assert.deepEqual(items.map((i) => i.name), ["block-lynx", "block-starter"]);
  const [lynx, starter] = items;
  assert.deepEqual(starter.dependencies, ["@pix-ui/react", "@pix-ui/css", "@pix-ui/icons"]);
  assert.equal(lynx.type, "registry:block");
  assert.deepEqual(lynx.dependencies, ["@pix-ui/react"]);
  assert.equal(lynx.files.length, 1);
  assert.equal(lynx.files[0].target, "components/pix/blocks/lynx.tsx");
  assert.ok(!lynx.files[0].content.includes("ThemedShell"));
  assert.equal(index.items[0].files[0].content, undefined);
});

test("a block's kind keeps its acronyms when it sits mid-sentence", async () => {
  const { blockKindInline } = await import("./blocks-content.mjs");
  assert.equal(blockKindInline("Supply chain command center"), "supply chain command center");
  assert.equal(blockKindInline("LLM observability"), "LLM observability");
  assert.equal(blockKindInline("AI chat assistant"), "AI chat assistant");
  assert.equal(blockKindInline("RAG knowledge assistant"), "RAG knowledge assistant");
});
