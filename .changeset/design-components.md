---
"@pix-ui/react": minor
"@pix-ui/css": minor
---

Every component follows the PIX design guidelines. No props were removed, but some things look different:

- `Button` `filled`, ticked checkboxes and other solid accent fills are a deeper emerald in light and a bright emerald with dark ink in dark, so their label meets 4.5:1.
- Text sizes stay on the scale. Nothing is smaller than 11px, and large buttons and panel titles go from 15px to 16px.
- Cards, charts and panels read `--radius-card`, so one variable changes every card corner. Without it they use `--radius-md`; `MetricCard` corners go from 16px to 4px. Set `:root { --radius-card: 16px; }` to keep them round.
- `MetricCard`: new `deltaTone` for when a rise is bad news. A `hint` with no `delta` sits under the value.
- `BarChart`, `RateBars` and `ExecutionSteps`: new `bare` prop to leave out the frame inside a card. `BarChart` and `RateBars` captions now match the other charts.
- Focus halos follow the accent theme.
