# @pix-ui/react

## 0.15.0

### Minor Changes

- 1292d7b: `ThinkingTrace` has a `browser` step for web pages an agent opens. Pass the page's `url`: the site's name shows under the label and links to the page.

  It also has a new look, and every existing prop still works:

  - Each kind of step has one icon from the PIX set: a bulb for a thought, a wrench for a tool, an open book for a read and a pencil for a write. The icon is the same while streaming and once done.
  - The line between steps has even gaps and runs on to the working footer. The footer uses the ring from `ExecutionSteps`, and nothing else keeps moving.
  - What a step read or wrote sits under its label ("Read from SharePoint"), in place of the uppercase chip, and `detail` follows on the same line. The colored letter squares are now icons for the kind of system. `logo` still replaces them, and `verb` is shown as you write it.
  - Labels that are sentences use the text face. A label with no spaces, such as `get_invoice`, stays monospace.
  - Decorative icons are hidden from screen readers, the current step is marked, the buttons have a focus ring and reduced motion stops the animation.

## 0.14.0

### Minor Changes

- fdd67fd: **Thirteen parts for money and records.** `Amount` (with `AmountPrivacy` and `formatAmount`), `AmountField`, `MaskedValue`, `DescriptionList`, `FilterBar` (with `filterRows`), `BulkActionBar`, `AllocationBar`, `SankeyChart`, `TimeBrush`, `StatementTable`, `SortableList`, `InvoicePreview` (with `invoiceTotals`) and `MilestoneTrack`.

  `DataTable` can select rows, group them, add a row of totals, split into pages and hide columns when it is narrow. Its rows open with Enter. `BarChart` can stack its series. `Popover` stays inside the window near an edge. `Callout` puts its action under the text when there is little room, and `SearchField` shows its dropdown only when it has saved searches to show.

## 0.13.0

### Minor Changes

- e307b0d: **Walkthrough:** a floating card that shows a new user around, one part of the screen at a time, with Next, Back and Skip. It scrolls each target into view, dims the rest of the page (or leaves it usable with `spotlight={false}`), follows the target when the page moves, and works by keyboard, on phones and with reduced motion. `@pix-ui/css` has the same card as `pix-walkthrough` classes.

### Patch Changes

- Updated dependencies [e307b0d]
  - @pix-ui/css@0.9.0

## 0.12.0

### Minor Changes

- 98ae8b8: `ActionForm`: what an agent wants to do, as a form a person reads, changes and acts on inside a conversation. Email, calendar event, question, checklist, correction and feedback have their own icon and words.

  - Opens as a preview with Edit, or with its fields for a question. Fields can be text, email lists, dates and times, choices, a switch or a rating.
  - Follows the promise from `onSubmit`: working, done, or failed with the reason and nothing typed lost. Dismiss with a reason, Undo for a time you choose, and an out-of-date state for a draft that was replaced or expired.
  - Keeps the person's edits apart from the agent's draft, and hands you both. If the agent changes its draft meanwhile, the person's words stay until they take the newer version.

  `DaySchedule` draws the hours around a proposed time, and `scheduleConflicts` returns what it overlaps.

  `Conversation` no longer scrolls away from a field while someone is typing in the thread.

## 0.11.0

### Minor Changes

- e9ca0a3: `Conversation` can show a bar on hover, with React, Reply and a More menu. Nothing changes for threads that don't turn it on.

  - `onReplyToChange` and `replyTo`: reply to a whole turn, or to one paragraph or list item of it. The quote sits over the composer and can be canceled, and a sent message with `replyTo` links back to what it answers.
  - `onReact`, `reactionOptions` and `reactions` on a message: reaction chips with names. `toggleReaction` returns the next list after a press.
  - `menuItems`: your own items in the More menu, with submenus and links, beside Copy. Pass a function to vary them by turn.
  - On touch the bar is a row under each turn. By keyboard it is one Tab stop per turn, and Up and Down choose a part.
  - `hoverActions: false` leaves the bar off one turn, and `text` gives the plain words of a turn made of components.

  `Markdown` lists keep their numbers and bullets in apps whose CSS reset removes them, such as Tailwind.

  Two fixes for every `Conversation`: "Jump to latest" no longer hides behind a tall composer, and the thread stays at the newest message when content grows while it opens.

## 0.10.0

### Minor Changes

- e3c066e: `Illustration` has 28 more scenes, 12 of them for enterprise screens: `chat`, `approve`, `calendar`, `chart`, `gallery`, `team`, `mail`, `upload`, `key`, `locked`, `missing`, `offline`, `running`, `knowledge`, `billing`, `alerts`, `sign-on`, `roles`, `audit`, `approvals`, `policy`, `region`, `integrations`, `org`, `budget`, `servers`, `uptime` and `rollout`.

  Every scene now acts out what it shows on hover, or when the link, button or `.pix-illustration-trigger` around it is hovered or focused. Pass `animation="none"` to keep it still. Reduced motion is respected.

## 0.9.0

### Minor Changes

- bfe11d0: Every component follows the PIX design guidelines. No props were removed, but some things look different:

  - `Button` `filled`, checked boxes and other solid accent fills are a deeper emerald in light and a bright emerald with dark ink in dark, so their label meets 4.5:1.
  - Text sizes stay on the scale. Nothing is smaller than 11px, and large buttons and panel titles go from 15px to 16px.
  - Cards, charts and panels read `--radius-card`, so one variable changes every card corner. Without it they use `--radius-md`; `MetricCard` corners go from 16px to 4px. Set `:root { --radius-card: 16px; }` to keep them round.
  - `MetricCard`: new `deltaTone` for when a rise is bad news. A `hint` with no `delta` sits under the value.
  - `BarChart`, `RateBars` and `ExecutionSteps`: new `bare` prop to leave out the frame inside a card. `BarChart` and `RateBars` captions now match the other charts.
  - Focus halos follow the accent theme.

### Patch Changes

- Updated dependencies [bfe11d0]
- Updated dependencies [bfe11d0]
  - @pix-ui/css@0.8.0
  - @pix-ui/tokens@0.6.0

## 0.8.0

### Minor Changes

- 2c35748: 34 new components for the screens around an agent.

  - **Charts:** LineChart and Sparkline, PieChart, RadarChart, ActivityGauge, each with a table for screen readers and six chart colors (`--chart-1` to `--chart-6`) that work in light, dark and for color-blind people.
  - **Dates and files:** Calendar, DatePicker with ranges, FileUpload, ImagePicker, ColorPicker, GradientPicker.
  - **Navigation and structure:** HeaderNav, Drawer, Pagination, SectionHeader, Divider, Carousel, ContextMenu, InlineCTA.
  - **Activity and state:** ActivityFeed for people and agents together, Progress, Spinner, BadgeGroup, Illustration, FeaturedIcon.
  - **Forms and sign-in:** MarkdownEditor with prompt variables, TagsInput, VerificationCodeInput, Rating, SocialButton, QRCode (encoded on the device), PaymentCard, ButtonGroup, IconButton with CopyButton and CloseButton, VideoPlayer.

  RadioGroup takes `variant="cards"` with icons and columns. Button types `type`, so `type="submit"` works in TypeScript, and centers its label when it is stretched. AuditLog no longer warns on hydration. Select takes `aria-label`, and DataTable names its filters.

### Patch Changes

- 0cf8817: DatePicker fills the chosen days, and VideoPlayer the current chapter, when they first render in the browser. Days and presets show a hover color.
- Updated dependencies [2c35748]
  - @pix-ui/tokens@0.5.0
  - @pix-ui/css@0.7.0

## 0.7.0

### Minor Changes

- 9371b47: Add GlobalSearch, an app-wide search opened from a field-like trigger or Cmd+K / Ctrl+K, with grouped results, recent items first and the combobox keyboard pattern in a native modal dialog. Add WorkspaceSwitcher, which shows the current workspace and switches between workspaces in a top-layer menu with a check on the current one and actions such as Create workspace; `compact` fits it in a NavRail. Avatar now falls back to the initials when its photo can't load.

## 0.6.1

### Patch Changes

- cbb0460: ModelSelector: the open list now renders in the browser's top layer (popover API) with fixed
  coordinates taken from the trigger, so a parent with `overflow: hidden`, a scroll area or a
  stacking context no longer cuts it off. It follows the trigger on scroll and resize, stays inside
  the viewport, and keyboard movement scrolls only the list, never the page or a card around it.
  The home page's What's new demo now opens on whichever side has more room.

## 0.6.0

### Minor Changes

- ed5c558: Add the `ModelSelector` component, and use it for the model picker in `PromptInput`. Past eight models (`searchThreshold`) a search field turns on by itself (`searchable="auto"`); it matches the name, id, description, group, tags, detail and hidden `keywords`, word by word, and bolds the matched letters. Models with a `group` are listed under sticky provider headings, `recent` lists a few first, and each row puts its `description` and `tags` on their own lines so long labels no longer squeeze the text. A `detail` shows an API id or similar in monospace, `tile` or `icon` adds a provider mark, and `disabled` models show a `disabledReason`. The popover opens on the side with more room and shrinks to fit (`placement`, `align`, `menuWidth`, `maxHeight`). `compact` shows one line per model, `inline` renders the list as a panel, and `size="sm"` is the composer pill. Keyboard: arrow keys, Page Up and Down, Home, End, Enter, typeahead on short lists, Escape clears the search and then closes. `PromptInput` models accept every `ModelSelector` field, and `modelSelectorProps` passes the rest through; it also now closes the model menu on a click outside.
- e2e24e3: Add `SecondaryNav` and `NavRail`, a two-level sidebar. `NavRail` is a narrow column of icon-only destinations for an app's top-level areas: each has a tooltip on hover and keyboard focus, an active state with `aria-current="page"`, and a `badge` that shows a dot (`true`) or a count, added to the accessible name. `footerItems`, `header` and `footer` hold bottom destinations, a brand mark and an avatar. `SecondaryNav` is the titled panel of views inside one area, with `subtitle`, icon `actions`, rows with an icon, a monospace count (`badge`) and a `tag` pill such as "AI", `heading` rows that start labeled sections, a `children` slot for a `Tree` of groups and a pinned `footer`. Pass `rail` to draw a `NavRail` beside it. Both are `nav` landmarks of native links and buttons, controlled or not, with `href`, `linkAs`, `disabled` and `loading`. `@pix-ui/css` adds matching `pix-rail` and `pix-snav` classes.

  Also, `Tree` rows no longer pick up extra space from a surrounding prose style.

### Patch Changes

- ff17110: Add 26 color themes from the Tailwind CSS palette: 17 accents and 9 neutrals, each in light and dark, picked by `data-accent` and `data-neutral`. Every combination meets WCAG 2.1 contrast. New exports: `@pix-ui/tokens/themes`, `@pix-ui/tokens/react-native/themes`, `@pix-ui/tokens/css/themes` (plus per-theme files) and `@pix-ui/css/themes.css`. New fixed tokens (`--truth-border`, `--truth-ink`, `--success-bg`, `--success-bg-strong`, `--success-ink`, `--success-fg`) keep truth and success colors the same under every theme; React components and CSS classes now use them.

  PIX's default neutral is now Tailwind's zinc (cool gray) instead of warm stone, in light and dark: `--bg`, surfaces, text, borders and the `--zinc-*` scale take zinc's values. The `--stone-*` scale keeps Tailwind's stone values, and `data-neutral="stone"` brings the warm look back.

- Updated dependencies [e2e24e3]
- Updated dependencies [ff17110]
  - @pix-ui/css@0.6.0
  - @pix-ui/tokens@0.4.0

## 0.5.0

### Minor Changes

- d298e26: Add the `Tree` component: a navigable tree of nested items such as projects and subprojects, groups of channels, or folders and files. Rows have an icon, a label that truncates with an ellipsis, elbow guides to their parent, a selected state, an unread dot, a monospace `badge`, icon `actions` shown on hover and focus, and an optional add row (`onAdd`, `addLabel`) at the end of a group. Parents collapse with an animated chevron, or stay open with `collapsible: false`. It follows the ARIA tree pattern: one tab stop, arrow keys, Home and End, `*` to open siblings, typeahead, `aria-level`, `aria-expanded` and `aria-selected`. Selection and expansion can be controlled or not; `href` and `linkAs` make rows links; `size="sm"`, `mono` and `loading` are supported. `@pix-ui/css` adds matching `pix-tree` classes for a plain HTML navigation list with native `details` groups.

### Patch Changes

- Updated dependencies [d298e26]
  - @pix-ui/css@0.5.0

## 0.4.0

### Minor Changes

- 21b06d7: Lighter bundles and Chrome's Modern Web Guidance.

  - `@pix-ui/react`: the ESM build now ships one module per component (`dist/components/<Name>/<Name>.js`) plus shared chunks, and `dist/index.js` only re-exports them. Apps that import a few components bundle far less: `import { Button }` drops from 15.9 KB to 3.0 KB minified (4.5 KB to 1.3 KB gzipped). Imports, exports, CommonJS and the `<script>` bundle are unchanged.
  - `@pix-ui/css`: new opt-in `@pix-ui/css/layered.css`, the same styles inside `@layer pix.tokens, pix.base, pix.components`, so unlayered app CSS overrides PIX without specificity fights. `@pix-ui/css` itself stays unlayered.
  - `@pix-ui/tokens`: the light and dark theme blocks now set `color-scheme`, so native scrollbars and form controls match the theme.
  - Docs site: example previews render on the server and each page ships only its own examples, the blocks page fetches a block's highlighted code when the Code tab opens, and search loads when first opened. JavaScript per page is 40 to 85 percent smaller.

### Patch Changes

- Updated dependencies [21b06d7]
  - @pix-ui/css@0.4.0
  - @pix-ui/tokens@0.3.0

## 0.3.0

### Minor Changes

- 5462b4c: Add the `ExecutionSteps` component: a collapsible checklist of the steps an agent is running, headed by how many are done ("9 of 11 steps done"). Steps are `done` (filled check), `running` (spinning ring, bold), `pending` (dashed circle), `failed` or `skipped`, with an optional result after a colon. Changes animate: the check pops in, the count ticks up, new steps fade in, and the list slides open and closed with a turning chevron; nothing animates on first render, and reduced motion turns it all off. The header is a button with `aria-expanded`, the steps an ordered list with `aria-current="step"` and status words, and a polite live region announces progress. `open`/`defaultOpen`/`onOpenChange`, `meta`, `showCurrentWhenCollapsed` and `loading` are supported. `@pix-ui/css` adds matching `pix-execution` classes on a native `details` element.

### Patch Changes

- Updated dependencies [5462b4c]
  - @pix-ui/css@0.3.0

## 0.2.0

### Minor Changes

- 696da89: Render the A2UI (Agent-to-User Interface) 1.0 basic catalog's inputs and containers with PIX. The PIX catalog in `@pix-ui/a2ui` gains `TextField`, `CheckBox`, `ChoicePicker`, `Slider` and `DateTimeInput`, with values two-way bound to the data model and failed `@checks` shown on the field, plus `Image`, `Tabs`, `Modal` and `List`, and the `regex`, `length`, `numeric` and `email` validation functions. `@pix-ui/react` adds `Slider`, a token-styled native range input with a label, value display and min and max labels, and `DateField`, native date, time and date-and-time inputs with label, hint and error. `RadioGroup` gains `hint` and `error`.
- 3d70f12: Add four components for agent interfaces. `ApprovalCard` asks a person to approve, reject or edit an action an agent proposed, with the risk, a before and after table, evidence and an optional countdown. `ToolCall` shows one tool call with its input, output, status and a retry. `Conversation` is a chat thread that follows streaming text and stops when the reader scrolls up. `Markdown` renders model output safely, holding back half-written syntax while it streams. `AIResponse` gains a `streaming` status that renders its text as Markdown with a caret and a Stop button.
- 8f3df37: Add the basics pack: eight everyday components that AI product screens need around the AI-specific ones.

  - `Dialog` — modal panel rendered into `document.body` after mount, with focus trapping, Escape to close, scroll lock, focus returned to the opener, `aria-modal` and a title-labeled `role="dialog"` (or `alertdialog`). Controlled (`open`/`onOpenChange`) or self-managed with a `trigger`.
  - `Popover` — non-modal panel anchored to its child trigger; closes on outside click, Escape or focus leaving, and returns focus to the trigger.
  - `Tooltip` — short `role="tooltip"` label wired with `aria-describedby`, opening after a hover delay or immediately on keyboard focus, in four placements.
  - `Toast`, `ToastProvider` and `useToast()` — a queued stack in a polite live region with auto-dismiss that pauses on hover and focus, an optional action button, and `info`/`truth`/`claim`/`warn` tones.
  - `TextField` and `Textarea` — label, hint, error, required marker and a `maxLength` character count, controlled or uncontrolled.
  - `Checkbox` — checked, indeterminate and disabled states with label, description and error.
  - `Card` — surface with an optional header (title, description, action), body and footer.

  Fields, Checkbox and Card render a skeleton in their footprint with `loading`. `@pix-ui/css` gains matching `pix-card__*`, `pix-field__*` and `pix-checkbox*` classes.

- 6f43639: Add the `Breadcrumb` component: a `nav` landmark around an ordered list of levels, with `aria-current="page"` on the current one, decorative separators (chevron, slash or your own node), truncation of long labels, monospace items for identifiers, `linkAs` for router links, a `loading` skeleton, and `maxItems` to collapse the middle of a long trail into an expand button that moves focus to the levels it reveals. `Page` takes a new `breadcrumb` prop (an element, an items array or `BreadcrumbProps`) that renders the trail above the title. `@pix-ui/css` adds matching `pix-breadcrumb` classes for plain HTML.
- 60def1d: Add `MessageActions` and attachments for `PromptInput`.

  - `MessageActions` is a compact row for an agent message: Copy (Clipboard API with a fallback, and "Copied" feedback), Regenerate, thumbs up and down, and Branch from here. A thumbs down can open a reason picker with chips and a comment, reported through `onFeedbackReason`. Each action renders only when its handler is passed. Use it in the new `actions` slot of `AIResponse` or on a `Conversation` message.
  - `PromptInput` attachments are now a controlled list (`attachments` with `onAttachmentsChange`, or `defaultAttachments`), take drag and drop and pasted files, filter with `accept`, `multiple` and `maxFileSize`, show `uploading` progress and `error` states on each chip, and hold Send while uploads run. `showAttachButton` adds a paperclip button and `onAddScreenshot` a camera button that attaches what your capture function returns. The existing `onAttach` and `onRemoveAttachment` props keep working.
  - `@pix-ui/css` adds `pix-attachment*`, `pix-message-action*` and `pix-prompt--dragging` classes.

- de11087: Add the `Sidebar` component — an app navigation rail with icon rows, section headings, active state, badges, and nested groups that expand into **smoothly animated submenus** (grid-template-rows 0fr→1fr, honoring the global reduced-motion rule). `header` and `footer` are free slots for the brand, a search field and the account area; selection is controlled or uncontrolled.
- f1eb565: Add the trust loop components: what an agent plans, what its answer rests on, how far to trust it, and what it did.

  - `PlanView` shows an agent's plan before it acts, with **Proceed**, **Edit plan** and **Do it myself**, then live progress with a pulsing marker on the current step (off under reduced motion) and a summary line when it finishes or fails.
  - `InlineCitation` is a numbered source marker inside answer text; hover or focus shows the source's title, state and snippet in a tooltip.
  - `SourcePanel` lists the sources with each one's state in words: verified in the truth color, contradicted in the claim color, unverified neutral. `activeId` highlights the source a citation points to, controlled or uncontrolled.
  - `ConfidenceBadge` states confident, low confidence, needs review or check failed, with an optional score, scope and reason, inline or standalone. Also in `@pix-ui/react-native`.
  - `ActionHistory` lists agent actions with Undo and the time left while each undo window is open, then "Locked", and filters by agent and status.
  - `AutonomySetting` is a per-task radiogroup from "Suggest only" to "Act on its own", with a plain-language summary of the chosen level.

### Patch Changes

- b9420d0: Form field borders now meet 3:1 non-text contrast (WCAG, Web Content Accessibility Guidelines, 2.1 success criterion 1.4.11) on every surface in light and dark. `@pix-ui/tokens` adds `border-field` (3.34:1 or more in light, 3.40:1 or more in dark), `border-field-hover` and `focus-ring`. Text fields, selects, multi-selects, search fields, checkboxes, radios, the off switch track and the prompt input use them in `@pix-ui/react`, `@pix-ui/css` and `@pix-ui/react-native`, and focus borders and outlines move from `accent` (2.54:1 on white) to `focus-ring`. Decorative borders on cards, tables and dividers are unchanged.

  `Switch` without a `label` now passes `aria-label` and `aria-labelledby` to its track, so a bare switch has an accessible name, and each `AuditLog` histogram bar is labeled with its time bucket and event count.

- df95706: Add a subtle hover background to interactive rows and options, and keep underline tabs flat under custom radii.

  - `DataTable` rows, `RadioGroup` options, and `MultiSelect` option cards/listbox rows now show a mode-aware `--bg-muted` wash on hover (excluded on disabled items; selected/checked states unchanged).
  - `Tabs` underline buttons carry a `data-pix-tab` marker so consumers that apply a global radius override can exclude them — rounding a tab button curves its underline indicator.

- Updated dependencies [8f3df37]
- Updated dependencies [6f43639]
- Updated dependencies [60def1d]
- Updated dependencies [b9420d0]
  - @pix-ui/css@0.2.0
  - @pix-ui/tokens@0.2.0
