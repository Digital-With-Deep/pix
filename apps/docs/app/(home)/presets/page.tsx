import type { Metadata } from 'next';
import Link from 'next/link';
import { Preview } from '@/components/Preview';
import { HandoffButtons } from '@/components/HandoffButtons';
import { PresetComposer } from '@/components/PresetComposer';
import { PRESETS, presetHandoff, presetName } from '@/scripts/presets-content.mjs';

export const metadata: Metadata = {
  title: 'Presets — PIX',
  description: 'Common screens built from PIX, such as sign in, sign up, settings and dashboards, ready to hand to Claude Code, Codex or Cursor, plus a composer for a whole app.',
  alternates: { canonical: '/presets/' },
};

const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #78716c)';
const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';

export default function PresetsPage() {
  const groups = [...new Set(PRESETS.map((p) => p.group))];
  return (
    <main className="mx-auto w-full px-6" style={{ color: ink, paddingTop: 64, paddingBottom: 80, maxWidth: 1200 }}>
      <div style={{ font: `600 12px ${mono}`, letterSpacing: '0.08em', textTransform: 'uppercase', color: faint }}>Presets</div>
      <h1 style={{ font: '700 clamp(30px, 4vw, 44px)/1.1 var(--font-sans, ui-sans-serif, system-ui)', letterSpacing: '-0.02em', margin: '12px 0 10px' }}>
        Common screens, ready for your coding agent.
      </h1>
      <p style={{ maxWidth: 680, fontSize: 17, lineHeight: 1.6, color: muted, margin: '0 0 32px' }}>
        Sign in, sign up, settings, billing and dashboard layouts built only from PIX. Try each one, copy it
        for Claude Code, Codex or Cursor, or compose a whole app from the <Link href="/blocks/starter/" style={{ color: ink }}>Starter template</Link> and the screens you need.
      </p>

      <PresetComposer />

      {groups.map((g) => (
        <section key={g} aria-labelledby={`g-${g}`} style={{ marginTop: 48 }}>
          <h2 id={`g-${g}`} style={{ font: '700 24px/1.25 var(--font-sans)', margin: '0 0 8px' }}>{g}</h2>
          <div style={{ display: 'grid', gap: 36 }}>
            {PRESETS.filter((p) => p.group === g).map((p) => (
              <article key={p.slug} id={p.slug} aria-labelledby={`t-${p.slug}`} style={{ scrollMarginTop: 80 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
                  <div style={{ maxWidth: 560 }}>
                    <h3 id={`t-${p.slug}`} style={{ margin: 0, font: '650 18px/1.3 var(--font-sans)' }}>{p.title}</h3>
                    <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.55, color: muted }}>{p.blurb}</p>
                  </div>
                  <HandoffButtons handoff={presetHandoff(p)} />
                </div>
                <Preview name={presetName(p.slug)} />
              </article>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
