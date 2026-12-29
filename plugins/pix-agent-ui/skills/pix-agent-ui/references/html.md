# Without a framework

## With PIX CSS

Works in plain HTML, server templates, Vue, Svelte and Angular. Install `@pix-ui/css` and import it once, or link it:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@pix-ui/css/dist/pix.css">
```

Useful classes: `pix-btn` (`--outline`, `--ghost`, `--destructive`, `--sm`), `pix-badge` (`--success`, `--warning`, `--danger`, `--info`), `pix-card`, `pix-callout`, `pix-field`, `pix-input`, `pix-table`, `pix-skeleton`. Dark mode is `data-theme="dark"` on `<html>`. There is no approval card in the CSS package, so build it from these parts or copy the one below.

## With nothing to install

These are PIX's own values. Text passes 4.5:1 and field borders 3:1 on `--surface`, in both themes.

```css
:root {
  color-scheme: light;
  --bg: #ffffff; --surface: #ffffff; --bg-subtle: #fafafa;
  --border: #e4e4e7; --border-field: #8b8b95; --focus-ring: #047857;
  --fg1: #18181b; --fg2: #52525c; --fg3: #6f6f7a;
  --solid: #18181b; --on-solid: #ffffff;
  --claim: #b91c1c; --truth: #047857; --fault: #b45309; --failed: #b91c1c;
}
@media (prefers-color-scheme: dark) {
  :root {
    color-scheme: dark;
    --bg: #09090b; --surface: #18181b; --bg-subtle: #18181b;
    --border: #27272a; --border-field: #71717b; --focus-ring: #34d399;
    --fg1: #f4f4f5; --fg2: #b1b1b9; --fg3: #8e8e99;
    --solid: #f4f4f5; --on-solid: #18181b;
    --claim: #f87171; --truth: #34d399; --fault: #fbbf24; --failed: #f87171;
  }
}
```

`--bg-subtle` barely shows, so mark a selected row with a border or a bold title as well. The solid button is neutral, because green already means checked. Claim and failed are the same red, so do not use both on one screen: on an approval, leave the agent's reason uncolored and keep the red for a failure.

## An approval card

```html
<article class="ask" aria-labelledby="ask-title">
  <h2 id="ask-title" tabindex="-1">Refund a duplicate charge</h2>
  <p class="detail"><code>support-agent</code> on <code>Order 88213</code></p>
  <p><b>The agent says:</b> the same card was charged twice, 40 seconds apart.</p>
  <p><b class="checked">Checked:</b> payment records show two charges of $184.00.</p>
  <dl>
    <dt>Refunded now</dt><dd>$0.00</dd>
    <dt>After</dt><dd>$184.00</dd>
  </dl>
  <p class="warn">Cannot be undone</p>
  <div class="acts">
    <button type="button" class="solid">Refund $184.00</button>
    <button type="button">Reject</button>
  </div>
</article>
```

```css
.ask { max-width: 680px; padding: 16px; background: var(--surface); color: var(--fg1); border: 1px solid var(--border); border-radius: 8px; font: 400 14px/1.5 system-ui, sans-serif; }
.ask h2 { margin: 0; font-size: 16px; font-weight: 600; }
.ask p { margin: 8px 0 0; color: var(--fg2); }
.ask .detail { margin-top: 4px; font-size: 12px; color: var(--fg3); }
.ask .checked { color: var(--truth); }
.ask .warn { font-weight: 600; color: var(--fault); }
.ask dl { display: grid; grid-template-columns: 1fr auto; gap: 4px 16px; margin: 16px 0 0; }
.ask dt { color: var(--fg2); }
.ask dd { margin: 0; text-align: right; font-variant-numeric: tabular-nums; }
.acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.ask button { min-height: 40px; padding: 0 16px; font: 500 14px/1 system-ui, sans-serif; color: var(--fg1); background: transparent; border: 1px solid var(--border-field); border-radius: 6px; cursor: pointer; }
.ask .solid { color: var(--on-solid); background: var(--solid); border-color: var(--solid); }
.ask button:disabled { opacity: .5; cursor: not-allowed; }
.ask button:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
```

Say "Cannot be undone" only when it is true. The numbers here are sample data.
