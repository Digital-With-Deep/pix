'use client';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import '@pix-ui/css/themes.css';
import {
  Badge, Breadcrumb, Button, ExecutionSteps, ModelSelector, SecondaryNav, Switch, Tabs, Tree,
  type ExecutionStep, type ModelOption, type NavRailItem, type SecondaryNavItem, type TreeItem,
} from '@pix-ui/react';
import {
  AgentIcon, ApprovalGateIcon, BellIcon, ChartColumnIcon, CircleCheckIcon, ClockIcon, FolderIcon,
  GuardrailIcon, HashIcon, HouseIcon, InboxIcon, LockIcon, RefreshCwIcon, SearchIcon, SendIcon,
  SettingsIcon, SparklesIcon, ThinkingIcon, TraceIcon, ZapIcon, type IconTrigger, type PixIcon,
} from '@pix-ui/icons';

const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #78716c)';
const line = 'var(--border, #e4e4e7)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';
const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';

// ---------------------------------------------------------------------------
// ExecutionSteps, looping a simulated agent run. With reduced motion it shows
// the run part-way through and stays still.
// ---------------------------------------------------------------------------

const RUN: { label: string; detail?: string; ms: number }[] = [
  { label: 'Pull open invoices from the ERP', detail: '214 found', ms: 1100 },
  { label: 'Match each invoice to its purchase order', ms: 1500 },
  { label: 'Flag price differences over 2%', detail: '9 invoices', ms: 1300 },
  { label: 'Check the flagged invoices against supplier contracts', ms: 1700 },
  { label: 'Draft credit requests for the 2 overcharges', ms: 1400 },
  { label: 'Log each request in the audit trail', ms: 1000 },
];

function LiveExecution() {
  const [at, setAt] = React.useState(0);
  React.useEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still && at === 4) return;
    const done = at >= RUN.length;
    const t = setTimeout(() => setAt(still ? 4 : done ? 0 : at + 1), still ? 0 : done ? 3200 : RUN[at].ms);
    return () => clearTimeout(t);
  }, [at]);
  const steps: ExecutionStep[] = RUN.map((s, i) => ({
    id: String(i), label: s.label, detail: i < at ? s.detail : undefined,
    status: i < at ? 'done' : i === at ? 'running' : 'pending',
  }));
  return <ExecutionSteps steps={steps} />;
}

// ---------------------------------------------------------------------------
// Feature tiles
// ---------------------------------------------------------------------------

function Tile({ eyebrow, title, body, href, cta, wide, children }: {
  eyebrow: string; title: string; body: React.ReactNode; href: string; cta: string; wide?: boolean; children: React.ReactNode;
}) {
  return (
    <article className={wide ? 'lg:col-span-2' : undefined}
      style={{ display: 'flex', flexDirection: 'column', minWidth: 0, border: `1px solid ${line}`, borderRadius: 12, background: 'var(--surface, #fff)', overflow: 'hidden' }}>
      <div style={{ padding: '18px 18px 0' }}>
        <div style={{ font: `600 11px ${mono}`, letterSpacing: '0.06em', textTransform: 'uppercase', color: faint }}>{eyebrow}</div>
        <h3 style={{ font: `650 17px/1.3 ${sans}`, margin: '8px 0 6px', color: ink }}>{title}</h3>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: muted }}>{body}</p>
      </div>
      <div style={{ flex: 1, padding: 18, display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', minWidth: 0 }}>{children}</div>
      <div style={{ borderTop: `1px solid ${line}`, padding: '10px 18px' }}>
        <Link href={href} style={{ font: `500 13px ${sans}`, color: ink, textDecoration: 'none' }}>{cta} <span aria-hidden>→</span></Link>
      </div>
    </article>
  );
}

// Two-level navigation: NavRail areas beside a SecondaryNav panel with a Tree
// of projects in it, drawn with @pix-ui/icons.
const AREAS: NavRailItem[] = [
  { key: 'home', label: 'Home', icon: <HouseIcon size={20} animation="intent" /> },
  { key: 'agents', label: 'Agents', icon: <AgentIcon size={20} animation="intent" />, badge: 3 },
  { key: 'inbox', label: 'Inbox', icon: <InboxIcon size={20} animation="intent" />, badge: true },
  { key: 'traces', label: 'Traces', icon: <TraceIcon size={20} animation="intent" /> },
];
const VIEWS: SecondaryNavItem[] = [
  { key: 'running', label: 'Running', icon: <RefreshCwIcon size={18} />, badge: 4 },
  { key: 'review', label: 'Needs review', icon: <ApprovalGateIcon size={18} />, badge: 2, tag: 'AI' },
  { key: 'done', label: 'Done', icon: <CircleCheckIcon size={18} /> },
];
const PROJECTS: TreeItem[] = [
  {
    id: 'finance', label: 'Finance ops', icon: <FolderIcon size={16} />, children: [
      { id: 'close', label: 'month-end-close', icon: <HashIcon size={16} />, unread: true },
      { id: 'ap', label: 'invoice-exceptions', icon: <HashIcon size={16} />, badge: 9 },
    ],
  },
  {
    id: 'support', label: 'Support', icon: <FolderIcon size={16} />, children: [
      { id: 'refunds', label: 'refunds', icon: <HashIcon size={16} /> },
    ],
  },
];

function NavDemo() {
  const [area, setArea] = React.useState('agents');
  const [view, setView] = React.useState('running');
  const [project, setProject] = React.useState('close');
  return (
    <div style={{ display: 'flex', height: 360, border: `1px solid ${line}`, borderRadius: 10, overflow: 'hidden', background: 'var(--bg, #fff)' }}>
      <SecondaryNav
        rail={{ items: AREAS, activeKey: area, onNavigate: setArea, label: 'Areas' }}
        title={AREAS.find((a) => a.key === area)?.label}
        subtitle="Northwind workspace"
        items={VIEWS}
        activeKey={view}
        onNavigate={setView}
        width={232}
        style={{ borderRight: `1px solid ${line}` }}
      >
        <div style={{ padding: '4px 8px 8px' }}>
          <div style={{ font: `600 11px ${sans}`, color: faint, padding: '8px 8px 4px' }}>Projects</div>
          <Tree items={PROJECTS} size="sm" label="Projects" selectedId={project} onSelect={setProject} />
        </div>
      </SecondaryNav>
      <div className="hidden sm:block" style={{ flex: 1, minWidth: 0, padding: 18 }}>
        <Breadcrumb size="sm" items={[
          { label: 'Northwind', href: '#whats-new' },
          { label: AREAS.find((a) => a.key === area)?.label ?? '', href: '#whats-new' },
          { label: VIEWS.find((v) => v.key === view)?.label ?? '' },
        ]} />
        <div style={{ font: `650 16px ${sans}`, color: ink, margin: '12px 0 4px' }}>
          #{String(PROJECTS.flatMap((p) => p.children ?? []).find((c) => c.id === project)?.label ?? 'month-end-close')}
        </div>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: muted }}>Pick an area, a view or a project. The breadcrumb follows.</p>
        <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
          {[78, 64, 88].map((w, i) => (
            <div key={i} style={{ height: 10, width: `${w}%`, borderRadius: 999, background: 'var(--surface-alt, #f4f4f5)' }} />
          ))}
        </div>
        <Link href="#starter" style={{ display: 'inline-block', marginTop: 16, font: `500 13px ${sans}`, color: ink }}>
          See it as a whole app in the Starter template <span aria-hidden>↑</span>
        </Link>
      </div>
    </div>
  );
}

// Icons that act out what they mean.
const INTENT_ICONS: { Icon: PixIcon; name: string }[] = [
  { Icon: BellIcon, name: 'Bell' }, { Icon: SendIcon, name: 'Send' }, { Icon: LockIcon, name: 'Lock' },
  { Icon: SettingsIcon, name: 'Settings' }, { Icon: ChartColumnIcon, name: 'Chart' }, { Icon: SparklesIcon, name: 'Sparkles' },
  { Icon: ClockIcon, name: 'Clock' }, { Icon: SearchIcon, name: 'Search' }, { Icon: ZapIcon, name: 'Zap' },
  { Icon: AgentIcon, name: 'Agent' }, { Icon: ThinkingIcon, name: 'Thinking' }, { Icon: GuardrailIcon, name: 'Guardrail' },
];

function IconsDemo() {
  const [trigger, setTrigger] = React.useState<IconTrigger>('hover');
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 6 }}>
        {INTENT_ICONS.map(({ Icon, name }) => (
          <button key={name + trigger} type="button" title={name} aria-label={name}
            style={{ display: 'grid', placeItems: 'center', aspectRatio: '1', borderRadius: 8, border: `1px solid ${line}`, background: 'var(--surface-alt, #fafaf9)', color: ink, cursor: 'pointer' }}>
            <Icon size={22} animation="intent" trigger={trigger} />
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 13, color: faint }}>Hover or focus an icon</span>
        <Switch checked={trigger === 'loop'} onChange={(on) => setTrigger(on ? 'loop' : 'hover')} label="Play all" />
      </div>
    </div>
  );
}

// Colour themes: the real @pix-ui/css theme stylesheet, scoped to one element.
const ACCENT_SWATCHES = ['emerald', 'blue', 'violet', 'rose', 'orange', 'teal', 'indigo', 'amber'];

function ThemesDemo() {
  const [accent, setAccent] = React.useState('violet');
  const [tab, setTab] = React.useState('runs');
  const [on, setOn] = React.useState(true);
  return (
    <div>
      <div role="group" aria-label="Accent colour" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {ACCENT_SWATCHES.map((n) => (
          <button key={n} type="button" title={n} aria-label={n} aria-pressed={accent === n} onClick={() => setAccent(n)} data-accent={n}
            style={{ width: 24, height: 24, borderRadius: 999, padding: 0, cursor: 'pointer', background: 'var(--emerald-500, #10b981)', border: accent === n ? `2px solid ${ink}` : '2px solid transparent', boxShadow: accent === n ? '0 0 0 2px var(--bg, #fff)' : 'inset 0 0 0 1px rgb(0 0 0 / 0.12)' }} />
        ))}
      </div>
      <div data-accent={accent} data-neutral="zinc" style={{ display: 'grid', gap: 12, padding: 14, borderRadius: 10, border: `1px solid ${line}`, background: 'var(--bg, #fff)', color: ink }}>
        <Tabs tabs={[{ value: 'runs', label: 'Runs', count: 12 }, { value: 'findings', label: 'Findings', count: 3 }]} value={tab} onChange={setTab} />
        <Switch checked={on} onChange={setOn} label="Auto-retry on rate limit" />
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <Button variant="filled" size="sm">Run again</Button>
          <Badge tone="accent" dot>Active</Badge>
          <span style={{ font: `500 12px ${mono}`, color: faint }}>data-accent=&quot;{accent}&quot;</span>
        </div>
      </div>
    </div>
  );
}

const G = { text: 'G', color: 'var(--blue-700, #1d4ed8)' };
const A = { text: 'A', color: 'var(--orange-700, #c2410c)' };
const M = { text: 'M', color: 'var(--indigo-700, #4338ca)' };
const MI = { text: 'Mi', color: 'var(--amber-700, #b45309)' };
const MODELS: ModelOption[] = [
  { id: 'gemini-3-pro', name: 'Gemini 3 Pro', group: 'Google', tile: G, description: 'Long, multi-step reasoning and agent work.', tags: ['Reasoning'] },
  { id: 'gemini-3-flash', name: 'Gemini 3 Flash', group: 'Google', tile: G, badge: 'Default', description: 'Fast and capable for chat and reviews.', tags: ['Recommended'] },
  { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite', group: 'Google', tile: G, description: 'Lowest latency for quick tweaks.', tags: ['Fastest'] },
  { id: 'claude-opus', name: 'Claude Opus', group: 'Anthropic', tile: A, description: 'The hardest analysis, planning and writing.', tags: ['Reasoning'] },
  { id: 'claude-sonnet', name: 'Claude Sonnet', group: 'Anthropic', tile: A, description: 'Coding and agents with long context.', tags: ['Coding', 'Agents'] },
  { id: 'claude-haiku', name: 'Claude Haiku', group: 'Anthropic', tile: A, description: 'Quick and inexpensive at volume.', tags: ['Fast'] },
  { id: 'gpt-5', name: 'GPT-5', group: 'OpenAI', tile: 'O', description: 'General-purpose flagship.', tags: ['Reasoning'] },
  { id: 'gpt-5-mini', name: 'GPT-5 mini', group: 'OpenAI', tile: 'O', description: 'Smaller and faster for set tasks.', tags: ['Balanced'] },
  { id: 'llama-4-maverick', name: 'Llama 4 Maverick', group: 'Meta', tile: M, description: 'Open weights for chat and vision.', tags: ['Open weights'] },
  { id: 'mistral-large', name: 'Mistral Large', group: 'Mistral', tile: MI, description: 'Reasoning and multilingual work.', tags: ['Multilingual'] },
  { id: 'codestral', name: 'Codestral', group: 'Mistral', tile: MI, description: 'Code completion and generation.', tags: ['Coding'] },
  { id: 'tenant-private', name: 'Tenant model', group: 'Private', tile: 'T', badge: 'Private', description: 'Runs inside your tenant.', tags: ['Private'] },
];

function ModelDemo() {
  const [model, setModel] = React.useState('gemini-3-flash');
  return (
    <div>
      <ModelSelector models={MODELS} value={model} onChange={setModel} recent={['gemini-3-flash', 'claude-sonnet']} width="100%" />
      <div style={{ font: `500 12px ${mono}`, color: faint, marginTop: 10 }}>model: {model}</div>
    </div>
  );
}

function BreadcrumbDemo() {
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <Breadcrumb items={[
        { label: 'Northwind', href: '#whats-new' },
        { label: 'Finance ops', href: '#whats-new' },
        { label: 'Month-end close', href: '#whats-new' },
        { label: 'Evaluations', href: '#whats-new' },
        { label: 'run_8f21c3', mono: true },
      ]} maxItems={4} />
      <Breadcrumb size="sm" separator="slash" items={[
        { label: 'agents', href: '#whats-new', mono: true },
        { label: 'invoice-matcher', href: '#whats-new', mono: true },
        { label: 'traces', mono: true },
      ]} />
    </div>
  );
}

// Blocks that put the new pieces to work.
export const BLOCK_SHOWCASE = [
  { slug: 'starter', title: 'Starter', note: 'New template: a whole app on the two-level sidebar, with a working page for every area, view, project and channel.', isNew: true },
  { slug: 'orbit', title: 'Orbit', note: 'New block: an agent workspace with NavRail, SecondaryNav, Tree, Breadcrumb, ExecutionSteps, ModelSelector and PIX icons.', isNew: true },
  { slug: 'sentinel', title: 'Sentinel', note: 'The agent run console now shows each run as live ExecutionSteps under a Breadcrumb.' },
  { slug: 'forge', title: 'Forge', note: 'The prompt playground picks each run’s model with ModelSelector.' },
  { slug: 'atlas', title: 'Atlas', note: 'The knowledge assistant browses its collections in a Tree.' },
];

// The Starter template, live: the real block page in a frame, with the site
// nav cropped off the top. Lazy, so it costs the home page nothing until it
// scrolls into view.
const STARTER_H = 600;
const STARTER_NAV_CROP = 56;

function StarterShowcase() {
  const router = useRouter();
  return (
    <div id="starter" style={{ border: `1px solid ${line}`, borderRadius: 12, background: 'var(--surface-alt, #fafaf9)', padding: 'clamp(20px, 3vw, 32px)', marginBottom: 16, scrollMarginTop: 80 }}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end" style={{ marginBottom: 20 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <Badge tone="success" size="sm">New template</Badge>
            <span style={{ font: `600 11px ${mono}`, letterSpacing: '0.06em', textTransform: 'uppercase', color: faint }}>Starter · NavRail · SecondaryNav · Tree · Breadcrumb</span>
          </div>
          <h3 style={{ font: `700 clamp(22px, 2.6vw, 28px)/1.2 ${sans}`, letterSpacing: '-0.01em', margin: '12px 0 8px' }}>Start from a working app, not a blank page.</h3>
          <p style={{ color: muted, lineHeight: 1.6, margin: 0, maxWidth: 680 }}>
            The two-level sidebar as a whole app. Every area, view, project and channel opens a real
            page, the breadcrumb follows you, links and the Back button work, and the sidebar turns into
            a drawer on phones. Click around below, then take it into your project with one prompt.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" size="sm" onClick={() => router.push('/blocks/starter/')}>Get this template</Button>
          <Button variant="outline" size="sm" onClick={() => window.open('/blocks/preview/starter/', '_blank', 'noopener')}>Open full screen</Button>
        </div>
      </div>
      <div style={{ height: STARTER_H, overflow: 'hidden', borderRadius: 10, border: `1px solid ${line}`, background: 'var(--bg, #fff)' }}>
        <iframe
          src="/blocks/preview/starter/"
          title="Starter template, live"
          loading="lazy"
          style={{ width: '100%', height: STARTER_H + STARTER_NAV_CROP, marginTop: -STARTER_NAV_CROP, border: 0, display: 'block' }}
        />
      </div>
    </div>
  );
}

export function WhatsNew() {
  const router = useRouter();
  return (
    <section id="whats-new" aria-labelledby="whats-new-title" className="mx-auto w-full max-w-6xl px-6" style={{ paddingBottom: 64, scrollMarginTop: 80 }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <Badge tone="success" dot>New in PIX 0.6</Badge>
        <h2 id="whats-new-title" style={{ font: `700 clamp(26px, 3.4vw, 36px)/1.15 ${sans}`, letterSpacing: '-0.02em', margin: '14px auto 10px', maxWidth: 720 }}>
          Navigation, icons, themes and live agent progress.
        </h2>
        <p style={{ maxWidth: 620, margin: '0 auto', fontSize: 16, lineHeight: 1.6, color: muted }}>
          Everything below is the real component, running on this page, starting with a whole app
          you can take as your starting point.
        </p>
      </div>

      {/* Lead feature: the Starter template, live */}
      <StarterShowcase />

      {/* ExecutionSteps */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center" style={{ border: `1px solid ${line}`, borderRadius: 12, background: 'var(--surface-alt, #fafaf9)', padding: 'clamp(20px, 3vw, 32px)', marginBottom: 16 }}>
        <div style={{ minWidth: 0 }}>
          <LiveExecution />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ font: `600 11px ${mono}`, letterSpacing: '0.06em', textTransform: 'uppercase', color: faint }}>ExecutionSteps</div>
          <h3 style={{ font: `700 24px/1.2 ${sans}`, letterSpacing: '-0.01em', margin: '10px 0 8px' }}>Watch an agent work.</h3>
          <p style={{ color: muted, lineHeight: 1.6, margin: 0 }}>
            A collapsible checklist of the steps an agent is running, headed by how many are done.
            The running step spins, finished steps check off and the count ticks up, with reduced
            motion respected and progress announced to screen readers.
          </p>
          <div className="flex flex-wrap gap-3" style={{ marginTop: 16 }}>
            <Button variant="primary" size="sm" onClick={() => router.push('/docs/components/execution-steps')}>See ExecutionSteps</Button>
            <Button variant="outline" size="sm" onClick={() => router.push('/docs/changelog')}>Changelog</Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Tile wide eyebrow="SecondaryNav · NavRail · Tree" title="A two-level sidebar for real apps."
          body="Icon-only areas in a rail, the views of the current area in a panel, and a Tree for the projects and channels people make themselves."
          href="/docs/components/secondary-nav" cta="See SecondaryNav and Tree">
          <NavDemo />
        </Tile>
        <Tile eyebrow="@pix-ui/icons" title="2,177 icons. 70 act out what they mean."
          body="A bell rings, a lock opens, a chart’s bars grow. One module per icon, and every animation stops under reduced motion."
          href="/docs/icons" cta="Browse the icons">
          <IconsDemo />
        </Tile>
        <Tile eyebrow="Themes" title="26 colour themes, zinc by default."
          body="The full Tailwind palette as accent and neutral themes. Set one attribute and every component follows, in light and dark."
          href="/themes" cta="Design your theme">
          <ThemesDemo />
        </Tile>
        <Tile eyebrow="ModelSelector" title="A model picker that scales to a hundred."
          body="Grouped by provider, recent models first, and a search field that turns on by itself once the list is long."
          href="/docs/components/model-selector" cta="See ModelSelector">
          <ModelDemo />
        </Tile>
        <Tile eyebrow="Breadcrumb" title="Trails that fit any depth."
          body="Long paths collapse into an expand button, and run IDs and agent names stay monospace."
          href="/docs/components/breadcrumb" cta="See Breadcrumb">
          <BreadcrumbDemo />
        </Tile>
      </div>

      {/* The new pieces in full screens */}
      <div style={{ marginTop: 16, border: `1px solid ${line}`, borderRadius: 12, padding: 'clamp(18px, 3vw, 28px)', background: 'var(--surface, #fff)' }}>
        <div className="flex flex-wrap items-end justify-between gap-3" style={{ marginBottom: 16 }}>
          <div>
            <h3 style={{ font: `700 20px/1.25 ${sans}`, margin: 0 }}>See them in real screens.</h3>
            <p style={{ margin: '6px 0 0', fontSize: 14, color: muted }}>Full product UIs built only from PIX, ready to copy with Use this template.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => router.push('/blocks')}>Browse all blocks</Button>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {BLOCK_SHOWCASE.map((b) => (
            <li key={b.slug}>
              <Link href={`/blocks/${b.slug}/`} style={{ display: 'block', height: '100%', padding: 14, borderRadius: 10, border: `1px solid ${line}`, background: 'var(--surface-alt, #fafaf9)', color: ink, textDecoration: 'none' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, font: `650 15px ${sans}` }}>
                  {b.title} {b.isNew ? <Badge tone="success" size="sm">New</Badge> : <Badge tone="outline" size="sm">Updated</Badge>}
                </span>
                <span style={{ display: 'block', marginTop: 6, fontSize: 13, lineHeight: 1.5, color: muted }}>{b.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
