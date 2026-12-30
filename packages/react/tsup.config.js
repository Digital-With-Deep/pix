import { defineConfig } from "tsup";
import { readdirSync } from "node:fs";

const jsx = (o) => { o.jsx = "transform"; o.jsxFactory = "React.createElement"; o.jsxFragment = "React.Fragment"; };
// The avatar drawings are data in @pix-ui/css (an ES module), so they are bundled: the CommonJS build can't require them.
const common = { loader: { ".jsx": "jsx", ".js": "jsx" }, target: "es2019", noExternal: ["@pix-ui/css/avatars"] };

// Map `import * as React from "react"` to the page's global React for the <script> build.
const reactGlobal = {
  name: "react-global",
  setup(b) {
    b.onResolve({ filter: /^react(-dom)?$/ }, (a) => ({ path: a.path, namespace: "react-global" }));
    b.onLoad({ filter: /.*/, namespace: "react-global" }, (a) => ({ contents: `module.exports = window.${a.path === "react" ? "React" : "ReactDOM"};`, loader: "js" }));
  },
};

// ESM ships one module per component (plus shared chunks), so an app that
// imports only Button never parses DataTable. Bundlers drop whole unused
// modules because package.json marks the JS as side-effect free. A single
// flat file can't be shaken that well: top-level destructuring like
// `const { useState } = React` and createContext calls keep code alive.
const componentEntries = Object.fromEntries(
  readdirSync("src/components", { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => readdirSync(`src/components/${d.name}`).filter((f) => f.endsWith(".jsx")).map((f) => `${d.name}/${f.slice(0, -4)}`))
    .map((n) => [`components/${n}`, `src/components/${n}.jsx`])
);

export default defineConfig([
  {
    ...common,
    entry: { index: "src/index.js", ...componentEntries },
    format: ["esm"],
    splitting: true,
    outExtension: () => ({ js: ".js" }),
    esbuildOptions: (o) => { jsx(o); o.chunkNames = "chunks/[name]-[hash]"; },
    external: ["react", "react-dom"],
    banner: { js: '"use client";' },
    sourcemap: true,
    clean: true,
  },
  {
    ...common,
    entry: { index: "src/index.js" },
    format: ["cjs"],
    outExtension: () => ({ js: ".cjs" }),
    esbuildOptions: jsx,
    external: ["react", "react-dom"],
    banner: { js: '"use client";' },
    sourcemap: true,
  },
  {
    ...common,
    entry: { "pix.global": "src/index.js" },
    format: ["iife"],
    globalName: "PIX",
    minify: true,
    outExtension: () => ({ js: ".js" }),
    esbuildOptions: jsx,
    esbuildPlugins: [reactGlobal],
    noExternal: [/.*/],
  },
]);
