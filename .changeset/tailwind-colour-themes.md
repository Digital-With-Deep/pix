---
"@pix-ui/tokens": minor
"@pix-ui/css": minor
"@pix-ui/react": patch
---

Add 26 colour themes from the Tailwind CSS palette: 17 accents and 9 neutrals, each in light and dark, picked by `data-accent` and `data-neutral`. Every combination meets WCAG 2.1 contrast. New exports: `@pix-ui/tokens/themes`, `@pix-ui/tokens/react-native/themes`, `@pix-ui/tokens/css/themes` (plus per-theme files) and `@pix-ui/css/themes.css`. New fixed tokens (`--truth-border`, `--truth-ink`, `--success-bg`, `--success-bg-strong`, `--success-ink`, `--success-fg`) keep truth and success colours the same under every theme; React components and CSS classes now use them.

PIX's default neutral is now Tailwind's zinc (cool gray) instead of warm stone, in light and dark: `--bg`, surfaces, text, borders and the `--zinc-*` scale take zinc's values. The `--stone-*` scale keeps Tailwind's stone values, and `data-neutral="stone"` brings the warm look back.
