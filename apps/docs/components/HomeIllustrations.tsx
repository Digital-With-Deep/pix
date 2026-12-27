'use client';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button, Illustration, Tabs, type IllustrationName } from '@pix-ui/react';

const muted = 'var(--fg2, #52525b)';
const line = 'var(--border, #e4e4e7)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';

const SETS: Record<string, [IllustrationName, string][]> = {
  Everyday: [
    ['chat', 'Start a conversation'], ['calendar', 'Nothing scheduled'], ['chart', 'No results yet'], ['knowledge', 'Add something to read'],
    ['running', 'The agent is working'], ['approve', 'Waiting for your yes'], ['mail', 'Check your email'], ['team', 'Invite your team'],
    ['gallery', 'Nothing made yet'], ['missing', 'Page not found'], ['offline', 'Can’t connect'], ['done', 'All finished'],
  ],
  Enterprise: [
    ['sign-on', 'One sign-in for every app'], ['roles', 'Who can do what'], ['audit', 'What happened, in order'], ['approvals', 'Several people sign off'],
    ['policy', 'Checked against your rules'], ['region', 'Where data is kept'], ['integrations', 'Connect your systems'], ['org', 'Teams and entities'],
    ['budget', 'Spending and its limit'], ['servers', 'Run it yourself'], ['uptime', 'Service health'], ['rollout', 'From a pilot to everyone'],
  ],
};

/** The Illustration scenes on the home page. Each one plays when its cell is hovered. */
export function HomeIllustrations() {
  const router = useRouter();
  const [set, setSet] = React.useState('Everyday');
  return (
    <section id="illustrations" aria-labelledby="illustrations-title" className="mx-auto w-full max-w-6xl px-6" style={{ paddingBottom: 72, scrollMarginTop: 80 }}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between" style={{ marginBottom: 24 }}>
        <div style={{ minWidth: 0, maxWidth: 620 }}>
          <h2 id="illustrations-title" style={{ font: `700 clamp(26px, 3.4vw, 36px)/1.15 ${sans}`, letterSpacing: '-0.02em', margin: 0, textWrap: 'balance' }}>
            Drawings that show what happens next
          </h2>
          <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.6, color: muted }}>
            36 line drawings for screens that are empty, waiting or stuck. They take your theme’s colors, and act out what they mean when you hover.
          </p>
        </div>
        <Tabs variant="segmented" tabs={Object.keys(SETS).map((value) => ({ value, label: value }))} value={set} onChange={setSet} style={{ width: 'auto', alignSelf: 'flex-start' }} />
      </div>
      <ul className="home-drawings grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" style={{ listStyle: 'none', margin: 0, padding: 0, border: `1px solid ${line}`, borderRadius: 12, overflow: 'hidden', background: line, gap: 1 }}>
        {SETS[set].map(([name, text]) => (
          <li key={name} className="pix-illustration-trigger" style={{ display: 'grid', justifyItems: 'center', alignContent: 'start', gap: 6, minWidth: 0, padding: '20px 10px 18px', background: 'var(--surface, #fff)', textAlign: 'center' }}>
            <Illustration name={name} size={132} />
            <span style={{ font: `500 13px/1.4 ${sans}`, color: muted, textWrap: 'balance' }}>{text}</span>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 20 }}><Button variant="outline" onClick={() => router.push('/docs/components/illustration/')}>See all 36 drawings</Button></div>
    </section>
  );
}
