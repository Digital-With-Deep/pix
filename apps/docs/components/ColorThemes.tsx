'use client';
import * as React from 'react';
import '@pix-ui/css/themes.css';
import { Button, Badge, Switch, Tabs, Callout, TextField } from '@pix-ui/react';
import { palette, oklch, ACCENTS, NEUTRALS, SHADES } from '@/lib/tailwind-palette';

const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #78716c)';
const line = 'var(--border, #e4e4e7)';
const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';
const label = { font: `600 11px ${mono}`, letterSpacing: '0.06em', textTransform: 'uppercase' as const, color: faint };

function Swatch({ color, selected, name, onClick }: { color: string; selected: boolean; name: string; onClick: () => void }) {
  return (
    <button type="button" title={name} aria-label={name} aria-pressed={selected} onClick={onClick}
      style={{ width: 26, height: 26, borderRadius: 999, background: color, cursor: 'pointer', padding: 0, border: selected ? `2px solid ${ink}` : '2px solid transparent', boxShadow: selected ? '0 0 0 2px var(--bg, #fff)' : 'inset 0 0 0 1px rgb(0 0 0 / 0.12)' }} />
  );
}

function Toggle({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      style={{ font: '500 13px var(--font-sans, ui-sans-serif, system-ui)', padding: '4px 10px', borderRadius: 6, cursor: 'pointer', border: `1px solid ${active ? ink : line}`, background: active ? ink : 'transparent', color: active ? 'var(--bg, #fff)' : ink }}>
      {children}
    </button>
  );
}

/**
 * Pick an accent and a neutral and see PIX components re-themed by the real
 * stylesheet (@pix-ui/css/themes.css): the preview only sets data-accent,
 * data-neutral and the light or dark mode, exactly as an app would.
 */
export function ThemePicker() {
  const [accent, setAccent] = React.useState<string>('indigo');
  const [neutral, setNeutral] = React.useState<string>('slate');
  const [mode, setMode] = React.useState<'light' | 'dark'>('light');
  const [tab, setTab] = React.useState('runs');
  const [on, setOn] = React.useState(true);
  const snippet = `<html data-accent="${accent}" data-neutral="${neutral}"${mode === 'dark' ? ' data-theme="dark"' : ''}>`;

  return (
    <div className="not-prose" style={{ border: `1px solid ${line}`, borderRadius: 10, overflow: 'hidden', margin: '20px 0' }}>
      <div style={{ padding: 16, display: 'grid', gap: 14, borderBottom: `1px solid ${line}` }}>
        <div>
          <div style={{ ...label, marginBottom: 8 }}>Accent · <span style={{ textTransform: 'none', color: ink }}>{accent}</span></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{ACCENTS.map((n) => <Swatch key={n} name={n} color={palette[n][500]} selected={accent === n} onClick={() => setAccent(n)} />)}</div>
        </div>
        <div>
          <div style={{ ...label, marginBottom: 8 }}>Neutral · <span style={{ textTransform: 'none', color: ink }}>{neutral}</span></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{NEUTRALS.map((n) => <Swatch key={n} name={n} color={palette[n][500]} selected={neutral === n} onClick={() => setNeutral(n)} />)}</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <Toggle active={mode === 'light'} onClick={() => setMode('light')}>Light</Toggle>
          <Toggle active={mode === 'dark'} onClick={() => setMode('dark')}>Dark</Toggle>
        </div>
      </div>

      <div data-accent={accent} data-neutral={neutral} data-theme={mode} className={mode === 'dark' ? 'dark' : undefined}
        style={{ background: 'var(--bg, #fff)', color: 'var(--fg1, #1c1917)', padding: 20, display: 'grid', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ font: '700 16px var(--font-sans)' }}>Evaluation run <span style={{ font: `500 12px ${mono}`, color: 'var(--fg3, #78716c)' }}>run_8f21c3</span></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="outline" size="sm">Share</Button>
            <Button variant="filled" size="sm">Run again</Button>
          </div>
        </div>
        <Tabs tabs={[{ value: 'runs', label: 'Runs', count: 12 }, { value: 'findings', label: 'Findings', count: 3 }, { value: 'settings', label: 'Settings' }]} value={tab} onChange={setTab} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, alignItems: 'start' }}>
          <div style={{ display: 'grid', gap: 12, padding: 14, borderRadius: 8, border: '1px solid var(--border, #e4e4e7)', background: 'var(--surface, #fff)' }}>
            <TextField label="Run name" defaultValue="Nightly withholding check" />
            <Switch checked={on} onChange={setOn} label="Auto-retry on rate limit" />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Badge tone="accent" dot>Active</Badge>
              <Badge tone="outline">gpt-5.2</Badge>
              <Badge tone="success" dot>Passed</Badge>
            </div>
            <a href="#theme-picker" style={{ color: 'var(--accent-fg, #047857)', font: '500 14px var(--font-sans)' }}>Open the trace</a>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            <Callout tone="claim" title="What the model said" compact>The certificate was read before the rate was applied.</Callout>
            <Callout tone="truth" title="What's true" compact>The certificate was never fetched.</Callout>
          </div>
        </div>
      </div>

      <pre style={{ margin: 0, padding: '12px 16px', borderTop: `1px solid ${line}`, background: 'var(--surface-alt, #fafaf9)', font: `12px ${mono}`, color: ink, overflowX: 'auto' }}><code>{snippet}</code></pre>
    </div>
  );
}

/** Every family and step of the palette. Click a swatch to copy its OKLCH value, shift-click for hex. */
export function PaletteGrid() {
  const [copied, setCopied] = React.useState('');
  const copy = (e: React.MouseEvent, family: string, step: number) => {
    const value = e.shiftKey ? palette[family][step as 50] : oklch[family][step as 50];
    navigator.clipboard?.writeText(value);
    setCopied(`${family}-${step} ${value}`);
  };
  const rows = [...ACCENTS, ...NEUTRALS];
  return (
    <div className="not-prose" style={{ margin: '20px 0', overflowX: 'auto' }}>
      <div role="table" aria-label="Tailwind CSS colour palette" style={{ display: 'grid', gridTemplateColumns: '72px repeat(11, minmax(28px, 1fr))', gap: 6, minWidth: 520, alignItems: 'center' }}>
        <div role="row" style={{ display: 'contents' }}>
          <span role="columnheader" />
          {SHADES.map((s) => <span role="columnheader" key={s} style={{ font: `500 11px ${mono}`, color: muted, textAlign: 'center' }}>{s}</span>)}
        </div>
        {rows.map((family) => (
          <div role="row" key={family} style={{ display: 'contents' }}>
            <span role="rowheader" style={{ font: `500 12px ${mono}`, color: ink }}>{family}</span>
            {SHADES.map((s) => (
              <span role="cell" key={s}>
                <button type="button" onClick={(e) => copy(e, family, s)} aria-label={`Copy ${family}-${s}, ${oklch[family][s]}`} title={`${family}-${s}\n${oklch[family][s]}\n${palette[family][s]}`}
                  style={{ display: 'block', width: '100%', aspectRatio: '1', minHeight: 28, borderRadius: 6, background: palette[family][s], border: 0, boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.1)', cursor: 'pointer', padding: 0 }} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <p aria-live="polite" style={{ font: `12px ${mono}`, color: muted, margin: '10px 0 0', minHeight: 18 }}>
        {copied ? `Copied ${copied}` : 'Click a swatch to copy its OKLCH value, shift-click to copy the hex.'}
      </p>
    </div>
  );
}
