# @pix-ui/tokens

## 0.3.0

### Minor Changes

- 21b06d7: Lighter bundles and Chrome's Modern Web Guidance.

  - `@pix-ui/react`: the ESM build now ships one module per component (`dist/components/<Name>/<Name>.js`) plus shared chunks, and `dist/index.js` only re-exports them. Apps that import a few components bundle far less: `import { Button }` drops from 15.9 KB to 3.0 KB minified (4.5 KB to 1.3 KB gzipped). Imports, exports, CommonJS and the `<script>` bundle are unchanged.
  - `@pix-ui/css`: new opt-in `@pix-ui/css/layered.css`, the same styles inside `@layer pix.tokens, pix.base, pix.components`, so unlayered app CSS overrides PIX without specificity fights. `@pix-ui/css` itself stays unlayered.
  - `@pix-ui/tokens`: the light and dark theme blocks now set `color-scheme`, so native scrollbars and form controls match the theme.
  - Docs site: example previews render on the server and each page ships only its own examples, the blocks page fetches a block's highlighted code when the Code tab opens, and search loads when first opened. JavaScript per page is 40 to 85 percent smaller.

## 0.2.0

### Minor Changes

- b9420d0: Form field borders now meet 3:1 non-text contrast (WCAG, Web Content Accessibility Guidelines, 2.1 success criterion 1.4.11) on every surface in light and dark. `@pix-ui/tokens` adds `border-field` (3.34:1 or more in light, 3.40:1 or more in dark), `border-field-hover` and `focus-ring`. Text fields, selects, multi-selects, search fields, checkboxes, radios, the off switch track and the prompt input use them in `@pix-ui/react`, `@pix-ui/css` and `@pix-ui/react-native`, and focus borders and outlines move from `accent` (2.54:1 on white) to `focus-ring`. Decorative borders on cards, tables and dividers are unchanged.

  `Switch` without a `label` now passes `aria-label` and `aria-labelledby` to its track, so a bare switch has an accessible name, and each `AuditLog` histogram bar is labelled with its time bucket and event count.
