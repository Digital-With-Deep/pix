# @pix-ui/docs

## 0.0.40

### Patch Changes

- 90e52c0: Add long, realistic conversation examples: three 12 to 14 turn threads on the Conversation page (an agent working a task, a coding agent, a support hand-off), and two live A2UI conversations on the A2UI page (filing an expense, handling an incident) whose last card sends real action messages and streams the agent's reply.
- Updated dependencies [155700c]
- Updated dependencies [ed5c558]
- Updated dependencies [e2e24e3]
- Updated dependencies [ff17110]
  - @pix-ui/icons@0.1.0
  - @pix-ui/react@0.6.0
  - @pix-ui/css@0.6.0
  - @pix-ui/tokens@0.4.0

## 0.0.39

### Patch Changes

- 9ff1b9b: Say in the design principles that PIX follows Chrome's Modern Web Guidance, with what that means in practice.
- Updated dependencies [d298e26]
  - @pix-ui/react@0.5.0
  - @pix-ui/css@0.5.0

## 0.0.38

### Patch Changes

- 5b3fc4f: Wrap the lazy-loaded search dialog in a plain function component so the docs type check passes whichever copy of React's types loads first.
- 21b06d7: Lighter bundles and Chrome's Modern Web Guidance.

  - `@pix-ui/react`: the ESM build now ships one module per component (`dist/components/<Name>/<Name>.js`) plus shared chunks, and `dist/index.js` only re-exports them. Apps that import a few components bundle far less: `import { Button }` drops from 15.9 KB to 3.0 KB minified (4.5 KB to 1.3 KB gzipped). Imports, exports, CommonJS and the `<script>` bundle are unchanged.
  - `@pix-ui/css`: new opt-in `@pix-ui/css/layered.css`, the same styles inside `@layer pix.tokens, pix.base, pix.components`, so unlayered app CSS overrides PIX without specificity fights. `@pix-ui/css` itself stays unlayered.
  - `@pix-ui/tokens`: the light and dark theme blocks now set `color-scheme`, so native scrollbars and form controls match the theme.
  - Docs site: example previews render on the server and each page ships only its own examples, the blocks page fetches a block's highlighted code when the Code tab opens, and search loads when first opened. JavaScript per page is 40 to 85 percent smaller.

- Updated dependencies [21b06d7]
  - @pix-ui/react@0.4.0
  - @pix-ui/css@0.4.0

## 0.0.37

### Patch Changes

- Updated dependencies [5462b4c]
  - @pix-ui/react@0.3.0
  - @pix-ui/css@0.3.0

## 0.0.36

### Patch Changes

- Updated dependencies [696da89]
- Updated dependencies [3d70f12]
- Updated dependencies [8f3df37]
- Updated dependencies [6f43639]
- Updated dependencies [60def1d]
- Updated dependencies [b9420d0]
- Updated dependencies [df95706]
- Updated dependencies [de11087]
- Updated dependencies [f1eb565]
  - @pix-ui/react@0.2.0
  - @pix-ui/css@0.2.0
