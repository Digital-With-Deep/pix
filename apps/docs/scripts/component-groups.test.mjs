import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { GROUPS, groupTree } from "./component-groups.mjs";
import { buildGallery } from "./build-gallery.mjs";
import { PRESETS, presetName } from "./presets-content.mjs";
import { docsRoot, readComponentPages } from "./docs-content.mjs";

const content = join(docsRoot, "content", "docs");

test("every component page and page example is in exactly one group", () => {
  for (const base of new Set(GROUPS.map((g) => g.base))) {
    const listed = GROUPS.filter((g) => g.base === base).flatMap((g) => g.slugs);
    assert.deepEqual([...listed].sort(), readComponentPages(join(content, base)).map((p) => p.slug).sort(), base);
  }
});

test("every group has an overview page that draws it, and every card has an example", () => {
  const gallery = buildGallery();
  const pages = new Map(readComponentPages(content).map((p) => [p.slug, p]));
  for (const g of GROUPS) {
    assert.ok(pages.get(g.overview)?.body.includes(`<ComponentGallery group="${g.id}" />`), g.overview);
    for (const card of gallery[g.id]) assert.ok(card.preview && card.count > 0 && card.description, card.slug);
  }
});

test("every preset is live on the page it names", () => {
  for (const p of PRESETS) {
    assert.ok(existsSync(join(content, "examples", `${p.page}.mdx`)), p.page);
    const page = readComponentPages(join(content, "examples")).find((x) => x.slug === p.page);
    assert.ok(page.previews.some((x) => x.name === presetName(p.slug)), p.slug);
  }
});

test("the sidebar puts getting started first, then the groups, then the rest, and loses no page", () => {
  const page = (url) => ({ type: "page", name: url, url });
  const base = (name, slugs) => ({ type: "folder", name, children: slugs.map((s) => page(`/docs/${name}/${s}`)) });
  const tree = { name: "Docs", children: [page("/docs"), page("/docs/installation"), page("/docs/themes"), ...GROUPS.map((g) => page(`/docs/${g.overview}`)), base("components", ["button", "tool-call", "tabs", "not-grouped"]), base("examples", ["dashboards", "log-in-pages"])] };
  const out = groupTree(tree);
  assert.deepEqual(out.children.map((n) => n.name), ["/docs", "/docs/installation", ...GROUPS.map((g) => g.title), "Foundations", "components"]);
  assert.deepEqual(out.children[2].children.map((n) => n.url), ["/docs/core-components", "/docs/components/button"]);
  assert.deepEqual(out.children.at(-1).children.map((n) => n.url), ["/docs/components/not-grouped"]);
});
