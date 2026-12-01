import * as React from "react";
import { registry } from "../registry/__generated__";
import { resolveEntry } from "./preview-resolve.mjs";
import { CodeBlock } from "./CodeBlock";
import { PreviewFrame } from "./PreviewFrame";

// Server component: it reads the example registry at build time, so neither the
// registry nor other pages' examples reach the browser. Each tsx example is its
// own "use client" module (see scripts/build-registry.mjs), so a page only
// downloads the examples it renders.
export function Preview({ name, title }: { name: string; title?: string }) {
  const entry = resolveEntry(registry, name); // throws → build fails on a bad name
  const preview = entry.lang === "tsx"
    ? React.createElement(entry.Component)
    : <div dangerouslySetInnerHTML={{ __html: entry.html }} />;
  const code = <CodeBlock code={entry.source} highlighted={entry.highlighted} lang={entry.lang} embedded />;
  return <PreviewFrame name={name} title={title} preview={preview} code={code} />;
}
