'use client';
import * as React from 'react';
import Link from 'next/link';
import { Badge, Button, Checkbox, ExecutionSteps, LineChart, Select, Switch, TextField, type ExecutionStep } from '@pix-ui/react';
import DashboardAgents from '@/registry/examples/preset-dashboard-agents';
import SignInSplit from '@/registry/examples/preset-sign-in-split';
import { GROUPS } from '@/scripts/component-groups.mjs';
import { PRESETS } from '@/scripts/presets-content.mjs';

const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const line = 'var(--border, #e4e4e7)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';
const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';

// ---------------------------------------------------------------------------
// ExecutionSteps, looping a simulated agent run. With reduced motion it shows
// the run part-way through and stays still.
// ---------------------------------------------------------------------------

const RUN: { label: string; detail?: string; ms: number }[] = [
  { label: 'Pull open invoices from the ERP', detail: '214 found', ms: 1100 },
  { label: 'Match each one to its purchase order', ms: 1500 },
  { label: 'Flag price differences over 2%', detail: '9 invoices', ms: 1300 },
  { label: 'Draft credit requests', ms: 1400 },
];

function LiveExecution() {
  const [at, setAt] = React.useState(0);
  React.useEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still && at === 2) return;
    const done = at >= RUN.length;
    const t = setTimeout(() => setAt(still ? 2 : done ? 0 : at + 1), still ? 0 : done ? 3200 : RUN[at].ms);
    return () => clearTimeout(t);
  }, [at]);
  const steps: ExecutionStep[] = RUN.map((s, i) => ({
    id: String(i), label: s.label, detail: i < at ? s.detail : undefined,
    status: i < at ? 'done' : i === at ? 'running' : 'pending',
  }));
  return <ExecutionSteps steps={steps} />;
}

function CoreDemo() {
  const [on, setOn] = React.useState(true);
  const [role, setRole] = React.useState('approver');
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <TextField label="Work email" type="email" defaultValue="dana@northwind.example" />
      <Select aria-label="Role" searchable={false} value={role} onChange={setRole} options={[{ value: 'approver', label: 'Approver' }, { value: 'member', label: 'Member' }]} />
      <Switch checked={on} onChange={setOn} label="Email me when an agent asks" />
      <Checkbox label="Send a copy to the owner" defaultChecked />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Button variant="primary" size="sm">Send invite</Button><Button variant="outline" size="sm">Cancel</Button></div>
    </div>
  );
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const RATE = [71, 74, 73, 79, 82, 85, 88];
function AppDemo() {
  return <LineChart bare area caption="Solved without a person" hint="This week" height={190} min={0} max={100} formatValue={(n) => `${n}%`} series={[{ label: 'Support agent' }]} data={DAYS.map((label, i) => ({ label, values: [RATE[i]] }))} />;
}

/** A whole screen drawn at desktop width and scaled to the card. Not interactive: the card links to the pages. */
function Screen({ children }: { children: React.ReactNode }) {
  return <div className="home-screen" aria-hidden="true" inert><div className="home-screen-stage">{children}</div></div>;
}

const DEMOS: Record<string, React.ReactNode> = {
  core: <CoreDemo />,
  ai: <LiveExecution />,
  app: <AppDemo />,
  'app-pages': <Screen><DashboardAgents /></Screen>,
  'shared-pages': <Screen><SignInSplit /></Screen>,
};

/** How PIX is laid out: the five groups of the docs, each with something live from it and a link to its overview. */
export function HomeGroups() {
  return (
    <section id="components" aria-labelledby="groups-title" className="mx-auto w-full max-w-6xl px-6" style={{ paddingBottom: 72, scrollMarginTop: 80 }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <h2 id="groups-title" style={{ font: `700 clamp(26px, 3.4vw, 36px)/1.15 ${sans}`, letterSpacing: '-0.02em', margin: '0 auto 10px', maxWidth: 720 }}>
          Everything has a place.
        </h2>
        <p style={{ maxWidth: 600, margin: '0 auto', fontSize: 16, lineHeight: 1.6, color: muted }}>
          Small parts, the parts only AI products need, the app around them, and whole screens made from all three.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-6">
        {GROUPS.map((g) => {
          const pages = g.base === 'examples';
          const count = pages ? PRESETS.filter((p) => g.slugs.includes(p.page)).length : g.slugs.length;
          return (
            <article key={g.id} className={pages ? 'lg:col-span-3' : 'lg:col-span-2'} style={{ display: 'flex', flexDirection: 'column', minWidth: 0, border: `1px solid ${line}`, borderRadius: 12, background: 'var(--surface, #fff)', overflow: 'hidden' }}>
              <div style={{ padding: '18px 18px 0' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <h3 style={{ margin: 0, font: `650 17px/1.3 ${sans}`, color: ink }}>{g.title}</h3>
                  <Badge tone="outline" size="sm"><span style={{ fontFamily: mono }}>{count}</span></Badge>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.55, color: muted }}>{g.blurb}</p>
              </div>
              <div style={{ flex: 1, minWidth: 0, padding: pages ? '18px 18px 0' : 18, ...(pages ? { display: 'flex', alignItems: 'flex-end' } : {}) }}>{DEMOS[g.id]}</div>
              <div style={{ position: 'relative', borderTop: `1px solid ${line}`, padding: '10px 18px', background: 'var(--surface, #fff)' }}>
                <Link href={`/docs/${g.overview}/`} style={{ font: `500 13px ${sans}`, color: ink, textDecoration: 'none' }}>
                  {pages ? `See all ${count} screens` : `Browse all ${count}`}<span className="sr-only"> in {g.title}</span> <span aria-hidden>→</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      <style>{`
        .home-screen { position: relative; width: 100%; aspect-ratio: 500 / 300; max-height: 320px; overflow: hidden; container-type: inline-size; border: 1px solid ${line}; border-bottom: 0; border-radius: 10px 10px 0 0; background: var(--bg, #fff); }
        .home-screen-stage { position: absolute; top: 0; left: 0; width: 1100px; transform-origin: 0 0; transform: scale(0.5); }
        @supports (transform: scale(calc(100cqw / 1100px))) { .home-screen-stage { transform: scale(calc(100cqw / 1100px)); } }
      `}</style>
    </section>
  );
}
