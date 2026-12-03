---
"@pix-ui/react": minor
"@pix-ui/css": minor
---

Add the `Tree` component: a navigable tree of nested items such as projects and subprojects, groups of channels, or folders and files. Rows have an icon, a label that truncates with an ellipsis, elbow guides to their parent, a selected state, an unread dot, a monospace `badge`, icon `actions` shown on hover and focus, and an optional add row (`onAdd`, `addLabel`) at the end of a group. Parents collapse with an animated chevron, or stay open with `collapsible: false`. It follows the ARIA tree pattern: one tab stop, arrow keys, Home and End, `*` to open siblings, typeahead, `aria-level`, `aria-expanded` and `aria-selected`. Selection and expansion can be controlled or not; `href` and `linkAs` make rows links; `size="sm"`, `mono` and `loading` are supported. `@pix-ui/css` adds matching `pix-tree` classes for a plain HTML navigation list with native `details` groups.
