import * as React from "react";
import { registry } from "../registry/__generated__";
import { resolveEntry } from "./preview-resolve.mjs";
import { CodeBlock } from "./CodeBlock";

const R = 8;
const font = "var(--font-sans, ui-sans-serif, system-ui)";

/**
 * Two live versions of one screen: the habit to drop and the PIX way. Used by the design guidelines.
 * `name` is the example to copy; `<name>-avoid` is the other one, which is never offered for install
 * (see readTsxExamples in scripts/docs-content.mjs). `stack` puts wide examples one under the other.
 */
export function Compare({ name, avoid, prefer, stack = false }: { name: string; avoid: string; prefer: string; stack?: boolean }) {
  const good = resolveEntry(registry, name); // throws → build fails on a bad name
  const bad = resolveEntry(registry, `${name}-avoid`);
  if (good.lang !== "tsx" || bad.lang !== "tsx") throw new Error(`Compare needs React examples: ${name}`);
  const side = (Component: React.ComponentType, ok: boolean, note: string) => (
    <figure style={{ margin: 0, minWidth: 0, display: "grid", gridRow: "span 2", gridTemplateRows: "subgrid", gridTemplateColumns: "minmax(0, 1fr)", gap: 1 }}>
      <figcaption style={{ display: "flex", gap: 8, padding: "12px 16px", font: `400 13px/1.5 ${font}`, color: "var(--fg2, #52525b)", background: "var(--surface-alt, #fafafa)" }}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flex: "none", marginTop: 2, color: ok ? "var(--success-fg, #047857)" : "var(--fg-muted, #8b8b95)" }}>
          <circle cx="8" cy="8" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d={ok ? "m5 8.2 2 2 4-4.4" : "m5.6 5.6 4.8 4.8m0-4.8-4.8 4.8"} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span><strong style={{ fontWeight: 600, color: "var(--fg1, #18181b)" }}>{ok ? "Prefer" : "Avoid"}:</strong> {note}</span>
      </figcaption>
      <div data-preview-pane="" style={{ minWidth: 0, padding: stack ? 24 : 16, background: "var(--surface, #fff)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--fg1, #18181b)" }}>
        <Component />
      </div>
    </figure>
  );
  return (
    <div data-preview={name} className="not-prose" style={{ margin: "16px 0", border: "1px solid var(--border, #e4e4e7)", borderRadius: R, overflow: "hidden", background: "var(--border, #e4e4e7)" }}>
      <div style={{ display: "grid", gap: 1, gridTemplateColumns: stack ? "minmax(0, 1fr)" : "repeat(auto-fit, minmax(min(100%, 280px), 1fr))" }}>
        {side(bad.Component, false, avoid)}
        {side(good.Component, true, prefer)}
      </div>
      <details className="pix-compare-code" style={{ borderTop: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)" }}>
        <summary style={{ padding: "10px 16px", font: `500 13px/1.5 ${font}`, color: "var(--fg2, #52525b)", cursor: "pointer" }}>Code for the preferred version</summary>
        <CodeBlock code={good.source} highlighted={good.highlighted} lang="tsx" embedded />
      </details>
    </div>
  );
}
