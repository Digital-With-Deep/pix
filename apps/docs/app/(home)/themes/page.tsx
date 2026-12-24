'use client';
import * as React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Button, Tabs } from '@pix-ui/react';
import { ThemeChips } from '@/components/ThemeChips';
import { ThemeInUse } from '@/components/ThemeInUse';
import { palette, NEUTRALS, ACCENTS } from '@/lib/tailwind-palette';
import { computeTheme, previewVars, toCss, radiusCss, sameTheme, DEFAULT_THEME, RADII, FONTS, type ThemeChoice } from '@/lib/theme-compute';
import { saveTheme, useThemeChoice } from '@/lib/use-pix-theme';
import { GROUPS } from '@/scripts/component-groups.mjs';

const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #78716c)';
const line = 'var(--border, #e4e4e7)';
const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';

// Every example of the docs comes with the gallery, so it loads when a view needs it.
const ThemeGallery = dynamic(() => import('@/components/ThemeGallery'), { ssr: false, loading: () => <p role="status" style={{ padding: 24, color: muted }}>Loading the components.</p> });

const PARTS = GROUPS.filter((g) => g.base === 'components');
const TOTAL = PARTS.reduce((n, g) => n + g.slugs.length, 0);
const VIEWS = [
  { value: 'use', label: 'In use', groups: [] as string[] },
  ...PARTS.map((g) => ({ value: g.id, label: g.title.replace(' components', ''), count: g.slugs.length, groups: [g.id] })),
  { value: 'screens', label: 'Whole screens', groups: GROUPS.filter((g) => g.base === 'examples').map((g) => g.id) },
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ font: `600 11px ${mono}`, letterSpacing: '0.06em', textTransform: 'uppercase', color: faint, marginBottom: 10 }}>{label}</div>
      {children}
    </div>
  );
}

function Swatch({ color, selected, title, onClick }: { color: string; selected: boolean; title: string; onClick: () => void }) {
  return (
    <button type="button" title={title} aria-label={title} aria-pressed={selected} onClick={onClick}
      style={{ width: 24, height: 24, borderRadius: 999, background: color, cursor: 'pointer', padding: 0, border: selected ? '2px solid var(--fg1, #1c1917)' : '2px solid transparent', boxShadow: selected ? '0 0 0 2px var(--bg, #fff)' : 'inset 0 0 0 1px rgb(0 0 0 / 0.1)' }} />
  );
}

function Pill({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      style={{ font: '500 13px var(--font-sans, ui-sans-serif, system-ui)', padding: '5px 11px', borderRadius: 6, cursor: 'pointer', border: `1px solid ${active ? 'var(--fg1, #1c1917)' : line}`, background: active ? 'var(--fg1, #1c1917)' : 'var(--surface, #fff)', color: active ? 'var(--bg, #fff)' : ink }}>
      {children}
    </button>
  );
}

// The preview is themed by the CSS variables on its wrapper, with a scoped rule
// that also applies the chosen radius to surfaces that set their own. The mode
// class gives it the light or dark values of the colours a theme doesn't change.
function Preview({ vars, mode, square }: { vars: Record<string, string>; mode: 'light' | 'dark'; square: boolean }) {
  const [at, setAt] = React.useState('use');
  const view = VIEWS.find((v) => v.value === at)!;
  return (
    <div data-theme={mode} className={mode === 'dark' ? 'pix-theme-preview dark' : 'pix-theme-preview'}
      style={{ ...(vars as React.CSSProperties), background: 'var(--bg, #fff)', color: 'var(--fg1, #1c1917)', padding: 'clamp(14px, 2vw, 24px)', borderRadius: 'var(--radius-lg, 6px)', border: '1px solid var(--border, #e4e4e7)', fontFamily: 'var(--font-sans)' }}>
      {square ? <style>{radiusCss('.pix-theme-preview')}</style> : null}
      <div role="group" aria-label="Show" style={{ overflowX: 'auto', marginBottom: 22 }}>
        <Tabs tabs={VIEWS.map(({ value, label, ...v }) => ({ value, label, count: 'count' in v ? v.count : undefined }))} value={at} onChange={setAt} />
      </div>
      {at === 'use' ? <ThemeInUse /> : <ThemeGallery key={at} groups={view.groups} />}
    </div>
  );
}

export default function ThemesPage() {
  const saved = useThemeChoice();
  const choice = saved ?? DEFAULT_THEME;
  const { accent, neutral, radius, font } = choice;
  // Saving is what themes the home page, the Starter, the blocks and the presets.
  const set = (part: Partial<ThemeChoice>) => saveTheme({ ...choice, ...part });
  const [mode, setMode] = React.useState<'light' | 'dark'>('light');
  const [copied, setCopied] = React.useState(false);

  const theme = React.useMemo(() => computeTheme({ accent, neutral, radius, font }), [accent, neutral, radius, font]);
  const vars = previewVars(theme, mode);
  const css = toCss(theme);
  const copy = () => { navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1400); };
  const link = { color: ink, fontWeight: 500, textDecoration: 'underline', textUnderlineOffset: 3 };

  return (
    <main className="mx-auto w-full px-6" style={{ color: ink, paddingTop: 56, paddingBottom: 80, maxWidth: 1440 }}>
      <div style={{ font: `600 12px ${mono}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: faint }}>Theme builder</div>
      <h1 style={{ font: '700 clamp(28px, 4vw, 40px)/1.1 var(--font-sans, ui-sans-serif, system-ui)', letterSpacing: '-0.02em', margin: '12px 0 10px' }}>Make PIX yours.</h1>
      <p style={{ maxWidth: 720, fontSize: 16, lineHeight: 1.6, color: muted, margin: '0 0 28px' }}>
        Pick one of {ACCENTS.length} accents and {NEUTRALS.length} neutrals from Tailwind&apos;s palette, a radius and a font, and see
        all {TOTAL} components follow. Your theme also shows on the <Link href="/" style={link}>home page</Link>, in
        the <Link href="/blocks/preview/starter/" style={link}>Starter</Link> and on every <Link href="/blocks" style={link}>block</Link>.
        Copy the CSS into your app, or use the <Link href="/docs/themes" style={link}>ready-made color themes</Link>.
        A model&apos;s claim stays red and the verified truth stays emerald, on purpose.
      </p>

      <div style={{ marginBottom: 28 }}><ThemeChips notes /></div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]" style={{ alignItems: 'start' }}>
        <div className="lg:sticky" style={{ top: 80, border: `1px solid ${line}`, borderRadius: 10, padding: 20, background: 'var(--surface, #fff)' }}>
          <Field label="Accent">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{ACCENTS.map((n) => <Swatch key={n} color={palette[n][500]} selected={accent === n} title={n} onClick={() => set({ accent: n })} />)}</div>
          </Field>
          <Field label="Neutral">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{NEUTRALS.map((n) => <Swatch key={n} color={palette[n][400]} selected={neutral === n} title={n} onClick={() => set({ neutral: n })} />)}</div>
          </Field>
          <Field label="Radius">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{RADII.map((r) => <Pill key={r.px} active={radius === r.px} onClick={() => set({ radius: r.px })}>{r.label}</Pill>)}</div>
          </Field>
          <Field label="Font">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{FONTS.map((f) => <Pill key={f.id} active={font === f.stack} onClick={() => set({ font: f.stack })}>{f.label}</Pill>)}</div>
          </Field>
          <Field label="Preview mode">
            <div style={{ display: 'flex', gap: 6 }}><Pill active={mode === 'light'} onClick={() => setMode('light')}>Light</Pill><Pill active={mode === 'dark'} onClick={() => setMode('dark')}>Dark</Pill></div>
          </Field>
          <div style={{ display: 'grid', gap: 8 }}>
            <Button variant="primary" style={{ width: '100%' }} onClick={copy}>{copied ? 'Copied' : 'Copy CSS'}</Button>
            <Button variant="ghost" style={{ width: '100%' }} disabled={sameTheme(choice, DEFAULT_THEME)} onClick={() => saveTheme(DEFAULT_THEME)}>Back to the PIX default</Button>
          </div>
        </div>

        <div style={{ minWidth: 0 }}>
          <Preview vars={vars} mode={mode} square={radius !== DEFAULT_THEME.radius} />
          <div style={{ marginTop: 20, border: `1px solid ${line}`, borderRadius: 8, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderBottom: `1px solid ${line}`, background: 'var(--surface-alt, #fafaf9)' }}>
              <span style={{ font: `600 11px ${mono}`, letterSpacing: '0.06em', textTransform: 'uppercase', color: faint }}>theme.css</span>
              <button type="button" onClick={copy} style={{ font: '500 12px var(--font-sans, ui-sans-serif, system-ui)', padding: '3px 9px', borderRadius: 4, border: `1px solid ${line}`, background: 'var(--surface, #fff)', color: muted, cursor: 'pointer' }}>{copied ? 'Copied' : 'Copy'}</button>
            </div>
            <pre style={{ margin: 0, padding: 16, maxHeight: 320, overflow: 'auto', font: `12px ${mono}`, color: ink, background: 'var(--surface-alt, #fafaf9)' }}><code>{css}</code></pre>
          </div>
        </div>
      </div>
    </main>
  );
}
