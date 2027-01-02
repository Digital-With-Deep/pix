# @pix-ui/docs

## 0.0.51

### Patch Changes

- 148984f: The demo bank asks once more, with the count and the total, before it pays several bills or settles several expenses at once.
- 5c2b4f4: Show the demo bank on the home page, with pictures of its main pages that open them.
- Updated dependencies [1292d7b]
  - @pix-ui/react@0.15.0

## 0.0.50

### Patch Changes

- fdd67fd: Add Larkwell, a demo of a business bank built only from PIX: accounts, cards, bills, invoices, payroll and books, with made-up data. Add pages for the thirteen new parts, which say when a part is not on npm yet.
- Updated dependencies [fdd67fd]
  - @pix-ui/react@0.14.0

## 0.0.49

### Patch Changes

- 2f4cce1: The Starter's channels are Conversations: reply to a message or to one line of it, react, or make it a task. Where an agent needs a person, its draft is an ActionForm to change and send, in the channel or in the inbox, and a Walkthrough shows new people around after set-up. Its activity page is an ActivityFeed, and empty and check-your-email pages have line drawings.

## 0.0.48

### Patch Changes

- e307b0d: Add the Walkthrough page with a tour, a welcome that crosses tabs, a single new feature and a loading card.
- Updated dependencies [e307b0d]
  - @pix-ui/react@0.13.0
  - @pix-ui/css@0.9.0

## 0.0.47

### Patch Changes

- 98ae8b8: Docs for `ActionForm`, with samples for sending an email, blocking a calendar, answering a question, confirming a list, correcting a scan and rating a run, in Conversation and over A2UI.
- Updated dependencies [98ae8b8]
- Updated dependencies [98ae8b8]
  - @pix-ui/a2ui@0.2.0
  - @pix-ui/react@0.12.0

## 0.0.46

### Patch Changes

- f01d756: Add the agent UI skill to the AI coding tools page, and give the home page and blocks a link picture that resolves against the live site.
- e9ca0a3: Conversation docs: three new examples for replying to one part of an answer, reactions in a shared channel, and custom menu items.
- Updated dependencies [e9ca0a3]
  - @pix-ui/react@0.11.0

## 0.0.45

### Patch Changes

- e3c066e: `Illustration` has 28 more scenes, 12 of them for enterprise screens: `chat`, `approve`, `calendar`, `chart`, `gallery`, `team`, `mail`, `upload`, `key`, `locked`, `missing`, `offline`, `running`, `knowledge`, `billing`, `alerts`, `sign-on`, `roles`, `audit`, `approvals`, `policy`, `region`, `integrations`, `org`, `budget`, `servers`, `uptime` and `rollout`.

  Every scene now acts out what it shows on hover, or when the link, button or `.pix-illustration-trigger` around it is hovered or focused. Pass `animation="none"` to keep it still. Reduced motion is respected.

- Updated dependencies [e3c066e]
  - @pix-ui/react@0.10.0

## 0.0.44

### Patch Changes

- bfe11d0: New design guidelines: nine pages on laying out answers, agent work, approvals, text, space, color and states, with live examples to copy and a review checklist. The docs, home page, Starter and presets follow them too. The home page introduces them with one approval drawn both ways. All text is in US English.
- 5546e30: Thirteen pictures in the style of the guideline examples: one for each design guideline page and one for each component group on the docs introduction, in light and dark.
- Updated dependencies [bfe11d0]
- Updated dependencies [bfe11d0]
- Updated dependencies [bfe11d0]
  - @pix-ui/react@0.9.0
  - @pix-ui/css@0.8.0
  - @pix-ui/icons@0.1.1
  - @pix-ui/tokens@0.6.0

## 0.0.43

### Patch Changes

- 2c35748: The docs group components into Core, AI and Application UI, each with an overview, and add page examples: dashboards, settings, detail, log in, sign up, verification, forgot password and not found. Every component page keeps its address. There are 17 new preset screens, and each preset opens full screen.
- 0cf8817: The Starter template comes with its account pages: sign in by password, passkey or emailed code, two-step sign-in, sign up, verify an email address, a first run that makes a workspace, accept an invite and reset a password. Signing out and in again returns people to the page they were on, and one `auth` object holds every call to connect to a provider. Settings gains Security, Team, AI and data, and Usage, and there are no access and not found pages. The home page shows the five component groups and the new components live, and the Starter preview there can switch between its pages.

  Themes can be tried live. The home page has eight ready-made themes that recolor the page and the Starter in it, and a saved theme shows on every block and preset, dialogs and toasts included. The Starter lets people pick an accent and gray colors in Settings, Appearance. The theme builder shows all 105 component pages by group and a new view of components in use, keeps the last theme, and can go back to the default. A test fails when a component is missing from it.

- Updated dependencies [2c35748]
- Updated dependencies [0cf8817]
  - @pix-ui/react@0.8.0
  - @pix-ui/tokens@0.5.0
  - @pix-ui/css@0.7.0

## 0.0.42

### Patch Changes

- 9371b47: Add the Starter block: a whole app on the two-level sidebar (NavRail, SecondaryNav, Tree, Breadcrumb, WorkspaceSwitcher, GlobalSearch) with a working page for every area, view, project and channel, people's photos, the place kept in the URL hash, a drawer on phones and a light, dark or system theme setting. The home page shows it live under the Get started buttons, with Get started and Live preview on hover. The template's Home has an ask bar with starter prompts and voice input that answers from the workspace.

  Add a Presets page with eight common screens (sign in, sign up, onboarding, settings, plans and billing, and three dashboard layouts), each live, installable as `preset-<name>` from the shadcn registry and copyable as a prompt for Claude Code, Codex or Cursor, plus a composer that turns an app description and the chosen screens into one prompt. Presets has a docs page, a top menu link and a section on the home page.

- Updated dependencies [9371b47]
  - @pix-ui/react@0.7.0

## 0.0.41

### Patch Changes

- 80b98a3: Show the new features on the home page and in blocks. The home page's What's new section now has live demos of two-level navigation (NavRail, SecondaryNav and Tree), intent icons, the color themes, ModelSelector and Breadcrumb, next to the running ExecutionSteps panel. A new Orbit block (agent workspace) uses them all together; Sentinel adds the agent's plan as ExecutionSteps under a Breadcrumb, Forge picks models with ModelSelector, and Atlas scopes search with a Tree of collections. Blocks that import @pix-ui/icons now list it as a dependency in the registry and in the "Use this template" prompt.
- cbb0460: ModelSelector: the open list now renders in the browser's top layer (popover API) with fixed
  coordinates taken from the trigger, so a parent with `overflow: hidden`, a scroll area or a
  stacking context no longer cuts it off. It follows the trigger on scroll and resize, stays inside
  the viewport, and keyboard movement scrolls only the list, never the page or a card around it.
  The home page's What's new demo now opens on whichever side has more room.
- Updated dependencies [cbb0460]
  - @pix-ui/react@0.6.1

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
