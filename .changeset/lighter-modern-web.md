---
"@pix-ui/react": minor
"@pix-ui/css": minor
"@pix-ui/tokens": minor
"@pix-ui/docs": patch
---

Lighter bundles and Chrome's Modern Web Guidance.

- `@pix-ui/react`: the ESM build now ships one module per component (`dist/components/<Name>/<Name>.js`) plus shared chunks, and `dist/index.js` only re-exports them. Apps that import a few components bundle far less: `import { Button }` drops from 15.9 KB to 3.0 KB minified (4.5 KB to 1.3 KB gzipped). Imports, exports, CommonJS and the `<script>` bundle are unchanged.
- `@pix-ui/css`: new opt-in `@pix-ui/css/layered.css`, the same styles inside `@layer pix.tokens, pix.base, pix.components`, so unlayered app CSS overrides PIX without specificity fights. `@pix-ui/css` itself stays unlayered.
- `@pix-ui/tokens`: the light and dark theme blocks now set `color-scheme`, so native scrollbars and form controls match the theme.
- Docs site: example previews render on the server and each page ships only its own examples, the blocks page fetches a block's highlighted code when the Code tab opens, and search loads when first opened. JavaScript per page is 40 to 85 percent smaller.
