"use client";
import * as React from "react";

const R = 8; // outer corner radius

// The interactive half of <Preview>: the Preview/Code tabs. The example and its
// highlighted code arrive already rendered from the server, so this file is the
// only Preview code a docs page downloads.
export function PreviewFrame({ name, title, preview, code }: { name: string; title?: string; preview: React.ReactNode; code: React.ReactNode }) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");
  const tabBtn = (id: "preview" | "code", label: string) => (
    <button type="button" role="tab" onClick={() => setTab(id)}
      aria-selected={tab === id}
      style={{ font: "500 13px var(--font-sans, ui-sans-serif, system-ui)", padding: "6px 10px", border: 0, borderBottom: `2px solid ${tab === id ? "var(--fg1, #1c1917)" : "transparent"}`, background: "transparent", color: tab === id ? "var(--fg1, #1c1917)" : "var(--fg2, #52525b)", cursor: "pointer" }}>
      {label}
    </button>
  );
  // overflow is visible so interactive overlays (e.g. an open Menu dropdown)
  // are never clipped by the preview box; the rounded corners are preserved by
  // rounding the first and last panes directly, and the code pane clips itself.
  return (
    <div data-preview={name} className="not-prose" style={{ border: "1px solid var(--border, #e4e4e7)", borderRadius: R, overflow: "visible", margin: "16px 0", background: "var(--surface, #fff)" }}>
      {title ? (
        <div style={{ padding: "8px 12px", borderBottom: "1px solid var(--border, #e4e4e7)", background: "var(--surface-alt, #fafaf9)", font: "600 11px var(--font-sans, ui-sans-serif, system-ui)", letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--fg3, #78716c)", borderTopLeftRadius: R, borderTopRightRadius: R }}>
          {title}
        </div>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, borderBottom: "1px solid var(--border, #e4e4e7)", padding: "0 8px", background: "var(--surface, #fff)", ...(title ? {} : { borderTopLeftRadius: R, borderTopRightRadius: R }) }}>
        <div role="tablist" aria-label="Preview and code" style={{ display: "flex", gap: 4 }}>
          {tabBtn("preview", "Preview")}{tabBtn("code", "Code")}
        </div>
        {name.startsWith("preset-") ? (
          <a href={`/presets/preview/${name.slice(7)}/`} target="_blank" rel="noopener" className="not-prose" style={{ padding: "6px 8px", font: "500 13px var(--font-sans, ui-sans-serif, system-ui)", color: "var(--fg2, #52525b)", textDecoration: "none" }}>
            Open full screen<span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)" }}> (new tab)</span>
          </a>
        ) : null}
      </div>
      {tab === "preview" ? (
        <div data-preview-pane="" style={{ padding: 24, minHeight: 120, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--surface, #fff)", color: "var(--fg1, #1c1917)", overflow: "visible", borderBottomLeftRadius: R, borderBottomRightRadius: R }}>
          {preview}
        </div>
      ) : (
        <div style={{ overflow: "hidden", borderBottomLeftRadius: R, borderBottomRightRadius: R }}>
          {code}
        </div>
      )}
    </div>
  );
}
