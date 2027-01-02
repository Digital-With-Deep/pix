import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as pix from "@pix-ui/react";
import { GROUPS } from "./component-groups.mjs";
import { buildGallery } from "./build-gallery.mjs";
import { docsRoot } from "./docs-content.mjs";

// The theme builder shows every component: a card per component page, plus the
// panels under "In use". A new component has to be on one of them.
const read = (...p) => readFileSync(join(docsRoot, ...p), "utf8");

test("the theme builder has a card for every component page", () => {
  const listed = new Set(GROUPS.filter((g) => g.base === "components").flatMap((g) => g.slugs));
  const pages = readdirSync(join(docsRoot, "content/docs/components")).filter((f) => f.endsWith(".mdx") && f !== "index.mdx").map((f) => f.slice(0, -4));
  assert.deepEqual(pages.filter((p) => !listed.has(p)), []);
  for (const card of Object.values(buildGallery()).flat()) assert.ok(card.preview, `${card.slug} has no example to show in the theme builder`);
});

test("every exported component shows up in the theme builder", () => {
  const shown = Object.values(buildGallery()).flat().map((c) => read("registry/examples", `${c.preview}.tsx`)).join("\n") + read("components/ThemeInUse.tsx");
  // AmountPrivacy draws nothing of its own. Toast is drawn by ToastProvider, and AlertAction, Split and the Params rows only exist inside their parents.
  const inside = new Set(["AmountPrivacy", "Toast", "AlertAction", "Split", "AuditLogParams", "SavedSearchParams"]);
  const missing = Object.keys(pix).filter((n) => /^[A-Z][A-Za-z]*[a-z]/.test(n) && typeof pix[n] === "function" && !inside.has(n) && !new RegExp(`<${n}\\b`).test(shown));
  assert.deepEqual(missing, []);
});
