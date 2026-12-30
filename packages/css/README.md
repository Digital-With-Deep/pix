# @pix-ui/css

Framework-agnostic CSS for **PIX — Primitives for Intelligent eXperiences**: tokens, element defaults and `pix-*` component classes. Works with Vue, Svelte, Angular, Astro, server templates or plain HTML.

```sh
npm i @pix-ui/css
```

```js
import "@pix-ui/css";                 // everything: tokens + base + components
// or pick parts:
import "@pix-ui/tokens/css";
import "@pix-ui/css/components.css";   // no element resets
```

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@pix-ui/css/dist/pix.css">

<button class="pix-btn">Run evaluation</button>
<button class="pix-btn pix-btn--outline pix-btn--sm">Compare</button>
<span class="pix-badge pix-badge--success"><span class="pix-badge__dot"></span>Passed</span>
<div class="pix-callout pix-callout--claim"><span><b class="pix-callout__title">Model claim</b>Rate 0.10 applied.</span></div>
<div class="pix-prompt"><textarea rows="2" placeholder="Ask a follow-up…"></textarea><span class="pix-prompt__hint">Enter to send</span></div>
```

Cascade layers: `import "@pix-ui/css/layered.css"` instead of `@pix-ui/css` to get the same styles inside `@layer pix.tokens, pix.base, pix.components`. Any unlayered CSS in your app then overrides PIX without specificity fights, and you can place the layers in your own order (for example `@layer reset, pix, app;`).

Dark mode: set `data-theme="dark"` (or class `dark`) on `<html>`. Each theme also sets `color-scheme`, so native scrollbars and form controls follow it. To follow the OS setting, import `@pix-ui/tokens/css/auto-dark` before `@pix-ui/css/base.css` and `components.css`.

Color themes: add `import "@pix-ui/css/themes.css"` (or `themes.auto-dark.css`) and set `data-accent` and `data-neutral` on `<html>`, for example `<html data-accent="indigo" data-neutral="slate">`. There are 17 accents and 9 neutrals from the Tailwind CSS palette; see `@pix-ui/tokens` for the list.

Avatars: 80 original pictures for people and brands, as SVG files in `@pix-ui/css/avatars/<name>.svg` and as functions with no framework: `import { AVATARS, avatarSrc, findAvatars } from "@pix-ui/css/avatars"`. `avatarSrc("orbit:#0f766e")` draws one in a color of your own.

Classes: `pix-btn` (`--filled --secondary --outline --destructive --ghost --sm --lg`), `pix-badge` (`--accent --success --warning --danger --info --outline`), `pix-card`, `pix-metric`, `pix-callout` (`--note --warn --truth --claim`), `pix-field`, `pix-input`, `pix-select`, `pix-textarea`, `pix-switch`, `pix-tabs`/`pix-tab`, `pix-avatar`, `pix-avatar-picker`, `pix-table`, `pix-skeleton`, `pix-ask`, `pix-response`, `pix-citation`, `pix-thinking`, `pix-prompt`, `pix-claim`/`pix-truth`/`pix-fault`, `pix-stack`, `pix-row`, `pix-grid`.
