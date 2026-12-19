import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { PRESETS, composePrompt, presetHandoff, suggestPresets, presetRegistryUrl } from "./presets-content.mjs";
import { docsRoot } from "./docs-content.mjs";

test("every preset has its example file", () => {
  for (const p of PRESETS) assert.ok(existsSync(join(docsRoot, "registry", "examples", `preset-${p.slug}.tsx`)), p.slug);
});

test("a preset handoff installs its registry item and fits in single quotes", () => {
  for (const p of PRESETS) {
    const h = presetHandoff(p);
    assert.ok(h.prompt.includes(presetRegistryUrl(p.slug)));
    assert.ok(!h.prompt.includes("'"));
    assert.equal(h.claude, `claude '${h.prompt}'`);
    assert.ok(h.cursor.length < 10000);
  }
});

test("the composer suggests presets from the description and names them in the prompt", () => {
  const description = "A dashboard app for a FinOps team with workspaces, settings and dashboards";
  const slugs = suggestPresets(description);
  assert.ok(slugs.includes("settings") && slugs.includes("dashboard-analytics") && slugs.includes("dashboard-overview"));
  const { prompt } = composePrompt({ description, slugs, starter: true });
  assert.ok(prompt.startsWith("Build this app with PIX"));
  assert.ok(prompt.includes("FinOps team") && prompt.includes("block-starter.json") && prompt.includes("preset-settings.json"));
});

test("the composer keeps the prompt free of single quotes, whatever was typed", () => {
  const { prompt, claude } = composePrompt({ description: "Ana's team's app", slugs: [], starter: false });
  assert.ok(!prompt.includes("'") && claude.startsWith("claude '"));
  assert.ok(!prompt.includes("Starter template"));
});
