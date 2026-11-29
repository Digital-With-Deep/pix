---
"@pix-ui/react": minor
"@pix-ui/css": minor
---

Add the `Breadcrumb` component: a `nav` landmark around an ordered list of levels, with `aria-current="page"` on the current one, decorative separators (chevron, slash or your own node), truncation of long labels, monospace items for identifiers, `linkAs` for router links, a `loading` skeleton, and `maxItems` to collapse the middle of a long trail into an expand button that moves focus to the levels it reveals. `Page` takes a new `breadcrumb` prop (an element, an items array or `BreadcrumbProps`) that renders the trail above the title. `@pix-ui/css` adds matching `pix-breadcrumb` classes for plain HTML.
