---
"@pix-ui/react": minor
"@pix-ui/css": minor
---

Add `SecondaryNav` and `NavRail`, a two-level sidebar. `NavRail` is a narrow column of icon-only destinations for an app's top-level areas: each has a tooltip on hover and keyboard focus, an active state with `aria-current="page"`, and a `badge` that shows a dot (`true`) or a count, added to the accessible name. `footerItems`, `header` and `footer` hold bottom destinations, a brand mark and an avatar. `SecondaryNav` is the titled panel of views inside one area, with `subtitle`, icon `actions`, rows with an icon, a monospace count (`badge`) and a `tag` pill such as "AI", `heading` rows that start labelled sections, a `children` slot for a `Tree` of groups and a pinned `footer`. Pass `rail` to draw a `NavRail` beside it. Both are `nav` landmarks of native links and buttons, controlled or not, with `href`, `linkAs`, `disabled` and `loading`. `@pix-ui/css` adds matching `pix-rail` and `pix-snav` classes.

Also, `Tree` rows no longer pick up extra space from a surrounding prose style.
