'use client';
import * as React from 'react';
import { Checkbox, Switch } from '@pix-ui/react';
import { PRESETS, composePrompt, suggestPresets } from '../scripts/presets-content.mjs';
import { HandoffButtons } from './HandoffButtons';

const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #78716c)';
const line = 'var(--border, #e4e4e7)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';

const EXAMPLES = [
  'A dashboard app for a FinOps team with workspaces, settings and dashboards',
  'A customer admin with sign in, a table of accounts and billing',
  'An agent console with onboarding, analytics and settings',
];

// Describe an app, pick the presets it needs (suggested from the words as you
// type until you choose yourself), and get one prompt for a coding agent.
export function PresetComposer() {
  const [description, setDescription] = React.useState(EXAMPLES[0]);
  const [picked, setPicked] = React.useState<string[] | null>(null);
  const [starter, setStarter] = React.useState(true);
  const slugs = picked ?? suggestPresets(description);
  const toggle = (slug: string) => setPicked((slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [...slugs, slug]));
  const handoff = composePrompt({ description, slugs, starter });
  const groups = [...new Set(PRESETS.map((p) => p.group))];
  return (
    <section id="composer" aria-labelledby="composer-title" style={{ border: `1px solid ${line}`, borderRadius: 14, background: 'var(--surface, #fff)', padding: 'clamp(18px, 3vw, 28px)', scrollMarginTop: 80 }}>
      <h2 id="composer-title" style={{ margin: 0, font: `700 22px/1.25 ${sans}`, color: ink }}>Compose an app</h2>
      <p style={{ margin: '6px 0 16px', fontSize: 15, lineHeight: 1.55, color: muted }}>Describe the app in your own words, pick the screens it needs, and copy one prompt for your coding agent.</p>
      <label htmlFor="composer-text" style={{ display: 'block', font: `600 13px ${sans}`, color: ink, marginBottom: 6 }}>Your app</label>
      <textarea id="composer-text" value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
        style={{ width: '100%', boxSizing: 'border-box', resize: 'vertical', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border-field, #8b8580)', background: 'var(--surface, #fff)', font: `400 16px/1.45 ${sans}`, color: ink }} />
      <div className="flex flex-wrap gap-2" style={{ marginTop: 8 }}>
        {EXAMPLES.map((ex) => (
          <button key={ex} type="button" onClick={() => { setDescription(ex); setPicked(null); }} className="composer-chip"
            style={{ padding: '4px 10px', borderRadius: 999, border: `1px solid ${line}`, background: 'transparent', color: muted, font: `500 12px ${sans}`, cursor: 'pointer' }}>
            {ex}
          </button>
        ))}
      </div>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]" style={{ marginTop: 20 }}>
        <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
          <Switch checked={starter} onChange={setStarter} label="Start from the Starter template" description="Two-level sidebar, workspaces, search and settings" />
          {groups.map((g) => (
            <fieldset key={g} style={{ border: 0, margin: 0, padding: 0, display: 'grid', gap: 8 }}>
              <legend style={{ font: `600 12px ${sans}`, color: faint, marginBottom: 6 }}>{g}</legend>
              {PRESETS.filter((p) => p.group === g).map((p) => (
                <Checkbox key={p.slug} checked={slugs.includes(p.slug)} onChange={() => toggle(p.slug)} label={p.title} />
              ))}
            </fieldset>
          ))}
          {picked ? <button type="button" onClick={() => setPicked(null)} className="composer-chip" style={{ justifySelf: 'start', padding: 0, border: 0, background: 'none', color: muted, font: `500 13px ${sans}`, textDecoration: 'underline', cursor: 'pointer' }}>Suggest screens from my description</button> : null}
        </div>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start', minWidth: 0 }}>
          <div style={{ font: `600 13px ${sans}`, color: ink }}>Your prompt</div>
          <p style={{ margin: 0, padding: 14, borderRadius: 10, border: `1px solid ${line}`, background: 'var(--surface-alt, #fafaf9)', fontSize: 14, lineHeight: 1.6, color: ink, overflowWrap: 'anywhere' }}>{handoff.prompt}</p>
          <HandoffButtons handoff={handoff} />
        </div>
      </div>
      <style>{`
        .composer-chip:hover { color: var(--fg1, #18181b) !important; }
        .composer-chip:focus-visible { outline: 2px solid var(--focus-ring, #047857); outline-offset: 2px; }
        #composer-text:focus-visible { outline: 2px solid var(--focus-ring, #047857); outline-offset: 1px; }
      `}</style>
    </section>
  );
}
