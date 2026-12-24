#!/usr/bin/env node
// What the cards on the overview pages show: for each page a group lists, its
// title, its description, how many examples it has and which one to draw.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { GROUPS } from "./component-groups.mjs";
import { docsRoot, readComponentPages } from "./docs-content.mjs";

// Most pages open with their best example. These open with a trigger or a bare
// control, so their card draws a later one.
const PICK = {};

export function buildGallery(readPages = (base) => readComponentPages(join(docsRoot, "content", "docs", base))) {
  const pages = Object.fromEntries([...new Set(GROUPS.map((g) => g.base))].map((base) => [base, new Map(readPages(base).map((p) => [p.slug, p]))]));
  return Object.fromEntries(GROUPS.map((g) => [g.id, g.slugs.map((slug) => {
    const page = pages[g.base].get(slug);
    if (!page) throw new Error(`gallery: ${g.id} lists "${slug}", which has no page in content/docs/${g.base}`);
    const live = page.previews.filter((p) => !p.name.endsWith("-loading"));
    return { slug, url: `/docs/${g.base}/${slug}/`, title: page.title, description: page.description, count: live.length, preview: PICK[slug] ?? live[0]?.name ?? null };
  })]));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const gallery = buildGallery();
  writeFileSync(join(docsRoot, "registry", "__generated__", "gallery.json"), JSON.stringify(gallery));
  console.log(`@pix-ui/docs: gallery → ${Object.values(gallery).flat().length} cards`);
}
