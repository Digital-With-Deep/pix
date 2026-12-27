# @pix-ui/tokens

## 0.6.0

### Minor Changes

- bfe11d0: Readable quiet text, and tokens for solid accent fills.

  - `--fg2` (dark), `--fg3` and `--fg-muted` move so that every ink for words meets 4.5:1 on every surface in light and dark, in all themes. `--fg-muted` is now for icons and marks only (3:1); use `--fg3` for quiet words.
  - New `--accent-solid`, `--accent-solid-hover` and `--on-accent` for solid buttons and checked boxes.
  - New `--text-ui` (13px), `--leading-none`, `--space-20` and `--space-24`.
  - `--shadow-xl` is softer and larger, so dialogs sit further forward.

## 0.5.0

### Minor Changes

- 2c35748: 34 new components for the screens around an agent.

  - **Charts:** LineChart and Sparkline, PieChart, RadarChart, ActivityGauge, each with a table for screen readers and six chart colors (`--chart-1` to `--chart-6`) that work in light, dark and for color-blind people.
  - **Dates and files:** Calendar, DatePicker with ranges, FileUpload, ImagePicker, ColorPicker, GradientPicker.
  - **Navigation and structure:** HeaderNav, Drawer, Pagination, SectionHeader, Divider, Carousel, ContextMenu, InlineCTA.
  - **Activity and state:** ActivityFeed for people and agents together, Progress, Spinner, BadgeGroup, Illustration, FeaturedIcon.
  - **Forms and sign-in:** MarkdownEditor with prompt variables, TagsInput, VerificationCodeInput, Rating, SocialButton, QRCode (encoded on the device), PaymentCard, ButtonGroup, IconButton with CopyButton and CloseButton, VideoPlayer.

  RadioGroup takes `variant="cards"` with icons and columns. Button types `type`, so `type="submit"` works in TypeScript, and centers its label when it is stretched. AuditLog no longer warns on hydration. Select takes `aria-label`, and DataTable names its filters.

## 0.4.0

### Minor Changes

- ff17110: Add 26 color themes from the Tailwind CSS palette: 17 accents and 9 neutrals, each in light and dark, picked by `data-accent` and `data-neutral`. Every combination meets WCAG 2.1 contrast. New exports: `@pix-ui/tokens/themes`, `@pix-ui/tokens/react-native/themes`, `@pix-ui/tokens/css/themes` (plus per-theme files) and `@pix-ui/css/themes.css`. New fixed tokens (`--truth-border`, `--truth-ink`, `--success-bg`, `--success-bg-strong`, `--success-ink`, `--success-fg`) keep truth and success colors the same under every theme; React components and CSS classes now use them.

  PIX's default neutral is now Tailwind's zinc (cool gray) instead of warm stone, in light and dark: `--bg`, surfaces, text, borders and the `--zinc-*` scale take zinc's values. The `--stone-*` scale keeps Tailwind's stone values, and `data-neutral="stone"` brings the warm look back.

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

  `Switch` without a `label` now passes `aria-label` and `aria-labelledby` to its track, so a bare switch has an accessible name, and each `AuditLog` histogram bar is labeled with its time bucket and event count.
