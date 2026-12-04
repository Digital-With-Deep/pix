# @pix-ui/tokens

Design tokens for **PIX — Primitives for Intelligent eXperiences**. One source file (`src/pix.tokens.json`), generated for every platform.

```sh
npm i @pix-ui/tokens
```

| Platform | Import / file |
| --- | --- |
| CSS custom properties | `@pix-ui/tokens/css` (light on `:root`, dark on `[data-theme="dark"]` or `.dark`) |
| CSS, follows OS dark mode | `@pix-ui/tokens/css/auto-dark` |
| SCSS variables | `@pix-ui/tokens/scss` → `$pix-accent`, `$pix-dark-accent` … |
| JS / TS objects | `import { tokens, cssVar } from "@pix-ui/tokens"` |
| React Native (unitless numbers) | `import { rnTokens } from "@pix-ui/tokens/react-native"` |
| Raw JSON | `@pix-ui/tokens/json` |
| iOS (UIKit + SwiftUI, dynamic dark mode) | `dist/ios/PixTokens.swift` → `PixColor.accent`, `Color.Pix.accent`, `PixSpace.s4` |
| Android XML | `dist/android/values{,-night}/pix_colors.xml`, `values/pix_dimens.xml` → `@color/pix_accent` |
| Jetpack Compose | `dist/compose/PixTokens.kt` → `PixLightColors.accent`, `PixSpace.s4` |
| Flutter | `dist/flutter/pix_tokens.dart` → `PixColors.light.accent`, `PixSpace.s4` |

Native files are plain source: copy them into your app (or add a build step that copies from `node_modules/@pix-ui/tokens/dist`).

## Colour themes

Every family of the [Tailwind CSS palette](https://tailwindcss.com/docs/colors) ships as a theme: 17 accents (red to rose) and 9 neutrals (slate to olive), in light and dark. Each step that carries text, a field border or a focus ring is picked by contrast, so all 306 combinations meet WCAG 2.1. Themes never change the claim, truth, fault or control colours.

| Use | Import / file |
| --- | --- |
| All themes, CSS | `@pix-ui/tokens/css/themes` (or `/css/themes/auto-dark`), then `<html data-accent="indigo" data-neutral="slate">` |
| One theme, CSS | `@pix-ui/tokens/css/themes/indigo.css`, `.../slate.css` (each has an `.auto-dark.css`) |
| JS / TS | `import { themeVars, palette, ACCENTS, NEUTRALS } from "@pix-ui/tokens/themes"` → `themeVars("indigo", "slate", "dark")` |
| React Native | `import { themeVars } from "@pix-ui/tokens/react-native/themes"` |
| Raw palette (OKLCH) | `@pix-ui/tokens/source/palette`, built output in `@pix-ui/tokens/json/themes` |

The palette values are Tailwind's, used under the MIT License (see `THIRD_PARTY_NOTICES.md`). Native iOS, Android and Flutter outputs carry the default theme only.

## Changing tokens

Edit `src/pix.tokens.json`, then `npm run build`. Colour values may be hex, `rgb()`/`rgba()`, or an alias `{other-token}`; a colour with `{ "light": …, "dark": … }` differs per theme, a plain string applies to both.
