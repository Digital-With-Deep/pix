---
"@pix-ui/react": patch
"@pix-ui/docs": patch
---

ModelSelector: the open list now renders in the browser's top layer (popover API) with fixed
coordinates taken from the trigger, so a parent with `overflow: hidden`, a scroll area or a
stacking context no longer cuts it off. It follows the trigger on scroll and resize, stays inside
the viewport, and keyboard movement scrolls only the list, never the page or a card around it.
The home page's What's new demo now opens on whichever side has more room.
