#!/usr/bin/env node
// Reads each block composition's page.tsx and emits a manifest with its source
// as a user gets it, Shiki-highlighted HTML (for the Code tab in the block
// viewer) and the "Use this template" commands. The block list lives in
// blocks-content.mjs.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHighlighter } from "shiki";
import { BLOCKS, blockHandoff, blockPreviewPath, blockSourcePath, blockTarget, readBlockSource, standaloneBlockSource, blockKindInline } from "./blocks-content.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "registry", "__generated__");

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(outDir, { recursive: true });
  const highlighter = await createHighlighter({ themes: ["github-light", "github-dark"], langs: ["tsx"] });
  const out = BLOCKS.map((b) => {
    const source = standaloneBlockSource(readBlockSource(b.slug));
    const highlighted = highlighter.codeToHtml(source, {
      lang: "tsx",
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
    });
    return {
      ...b,
      source,
      highlighted,
      target: blockTarget(b.slug),
      kindInline: blockKindInline(b.kind),
      previewPath: blockPreviewPath(b.slug),
      sourcePath: blockSourcePath(b.slug),
      handoff: blockHandoff(b),
    };
  });
  highlighter.dispose();
  writeFileSync(join(outDir, "blocks.json"), JSON.stringify(out));
  console.log(`@pix-ui/docs: blocks → ${out.length} compositions (highlighted)`);
}
