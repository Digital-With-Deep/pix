'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Tabs } from '@pix-ui/react';
import Avoid from '@/registry/examples/guide-approval-avoid';
import Prefer from '@/registry/examples/guide-approval';

const ink = 'var(--fg1, #18181b)';
const muted = 'var(--fg2, #52525b)';
const line = 'var(--border, #e4e4e7)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';

const QUESTIONS = [
  { ask: 'What does the person decide here?', page: 'one-decision', title: 'One decision per screen' },
  { ask: 'What is the agent doing?', page: 'agent-work', title: 'Showing agent work' },
  { ask: 'What is the answer based on?', page: 'answers', title: 'Answers and conversations' },
  { ask: 'Can it be read at a glance?', page: 'text-and-numbers', title: 'Text, space and color' },
  { ask: 'What does a bad day look like?', page: 'states', title: 'Every state' },
];

/** The design guidelines on the home page: the five questions, beside one approval drawn without and with them. */
export function HomeGuidelines() {
  const router = useRouter();
  const [view, setView] = React.useState('With');
  return (
    <section id="guidelines" aria-labelledby="guidelines-title" className="mx-auto w-full max-w-6xl px-6" style={{ paddingBottom: 72, scrollMarginTop: 80 }}>
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div style={{ minWidth: 0 }}>
          <h2 id="guidelines-title" style={{ font: `700 clamp(26px, 3.4vw, 36px)/1.15 ${sans}`, letterSpacing: '-0.02em', margin: 0, textWrap: 'balance' }}>
            Design guidelines for agent and chat screens
          </h2>
          <p style={{ margin: '12px 0 24px', fontSize: 16, lineHeight: 1.6, color: muted }}>
            Five questions to ask of every screen, each with live examples you can copy.
          </p>
          <ol style={{ listStyle: 'none', margin: '0 0 24px', padding: 0, borderTop: `1px solid ${line}` }}>
            {QUESTIONS.map((q) => (
              <li key={q.page} style={{ borderBottom: `1px solid ${line}` }}>
                <Link href={`/docs/guidelines/${q.page}/`} className="home-guideline flex flex-col sm:flex-row sm:justify-between" style={{ columnGap: 16, padding: '10px 0', textDecoration: 'none' }}>
                  <span style={{ font: `600 14px/1.6 ${sans}`, color: ink }}>{q.ask}</span>
                  <span style={{ font: `400 14px/1.6 ${sans}`, color: muted }}>{q.title} <span aria-hidden>→</span></span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => router.push('/docs/guidelines/')}>Read the guidelines</Button>
            <Button variant="outline" onClick={() => router.push('/docs/guidelines/review/')}>Open the checklist</Button>
          </div>
        </div>
        <div style={{ minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', justifyItems: 'center', gap: 20, padding: 'clamp(16px, 3vw, 32px)', borderRadius: 12, border: `1px solid ${line}`, background: 'var(--bg, #fff)' }}>
          <Tabs variant="segmented" tabs={[{ value: 'Without', label: 'Without guidelines' }, { value: 'With', label: 'With guidelines' }]} value={view} onChange={setView} style={{ width: 'auto' }} />
          <div style={{ width: '100%', maxWidth: 440, minHeight: 328, display: 'grid', alignItems: 'center' }}>
            {view === 'With' ? <Prefer /> : <Avoid />}
          </div>
          <p role="status" style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: muted, textAlign: 'center', textWrap: 'balance' }}>
            {view === 'With' ? 'What changes, why, and whether it can be undone.' : 'Yes to what? No reason, no amount, no way to tell.'}
          </p>
        </div>
      </div>
    </section>
  );
}
