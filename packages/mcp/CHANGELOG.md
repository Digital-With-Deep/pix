# @pix-ui/mcp

## 0.2.4

### Patch Changes

- fdd67fd: **Thirteen parts for money and records.** `Amount` (with `AmountPrivacy` and `formatAmount`), `AmountField`, `MaskedValue`, `DescriptionList`, `FilterBar` (with `filterRows`), `BulkActionBar`, `AllocationBar`, `SankeyChart`, `TimeBrush`, `StatementTable`, `SortableList`, `InvoicePreview` (with `invoiceTotals`) and `MilestoneTrack`.

  `DataTable` can select rows, group them, add a row of totals, split into pages and hide columns when it is narrow. Its rows open with Enter. `BarChart` can stack its series. `Popover` stays inside the window near an edge. `Callout` puts its action under the text when there is little room, and `SearchField` shows its dropdown only when it has saved searches to show.

## 0.2.3

### Patch Changes

- e307b0d: **Walkthrough:** a floating card that shows a new user around, one part of the screen at a time, with Next, Back and Skip. It scrolls each target into view, dims the rest of the page (or leaves it usable with `spotlight={false}`), follows the target when the page moves, and works by keyboard, on phones and with reduced motion. `@pix-ui/css` has the same card as `pix-walkthrough` classes.

## 0.2.2

### Patch Changes

- e3c066e: `Illustration` has 28 more scenes, 12 of them for enterprise screens: `chat`, `approve`, `calendar`, `chart`, `gallery`, `team`, `mail`, `upload`, `key`, `locked`, `missing`, `offline`, `running`, `knowledge`, `billing`, `alerts`, `sign-on`, `roles`, `audit`, `approvals`, `policy`, `region`, `integrations`, `org`, `budget`, `servers`, `uptime` and `rollout`.

  Every scene now acts out what it shows on hover, or when the link, button or `.pix-illustration-trigger` around it is hovered or focused. Pass `animation="none"` to keep it still. Reduced motion is respected.

## 0.2.1

### Patch Changes

- bfe11d0: Component data and icon descriptions match this release, in US English.

## 0.2.0

### Minor Changes

- 2c35748: 34 new components for the screens around an agent.

  - **Charts:** LineChart and Sparkline, PieChart, RadarChart, ActivityGauge, each with a table for screen readers and six chart colors (`--chart-1` to `--chart-6`) that work in light, dark and for color-blind people.
  - **Dates and files:** Calendar, DatePicker with ranges, FileUpload, ImagePicker, ColorPicker, GradientPicker.
  - **Navigation and structure:** HeaderNav, Drawer, Pagination, SectionHeader, Divider, Carousel, ContextMenu, InlineCTA.
  - **Activity and state:** ActivityFeed for people and agents together, Progress, Spinner, BadgeGroup, Illustration, FeaturedIcon.
  - **Forms and sign-in:** MarkdownEditor with prompt variables, TagsInput, VerificationCodeInput, Rating, SocialButton, QRCode (encoded on the device), PaymentCard, ButtonGroup, IconButton with CopyButton and CloseButton, VideoPlayer.

  RadioGroup takes `variant="cards"` with icons and columns. Button types `type`, so `type="submit"` works in TypeScript, and centers its label when it is stretched. AuditLog no longer warns on hydration. Select takes `aria-label`, and DataTable names its filters.

## 0.1.0

### Minor Changes

- 0a57c4c: Add `@pix-ui/mcp`, an MCP (Model Context Protocol) server for AI coding tools such as Claude Code and Cursor. Run it with `npx @pix-ui/mcp`. It serves three tools over stdio, with no runtime dependencies and no network access: `list_components`, `get_component` (props table, docs page text and example source) and `suggest_component` (ranks components against a plain-language description of a UI).
