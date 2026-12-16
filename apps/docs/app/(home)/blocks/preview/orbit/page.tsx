'use client';
import { ThemedShell } from '@/components/ThemedShell';
import * as React from 'react';
import {
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  ExecutionSteps,
  PromptInput,
  SecondaryNav,
  Tree,
  UsageMeter,
  type BadgeProps,
  type ExecutionStep,
  type NavRailItem,
  type PromptModel,
  type SecondaryNavItem,
  type TreeItem,
} from '@pix-ui/react';
import {
  AgentIcon,
  ApprovalGateIcon,
  CircleCheckIcon,
  FolderIcon,
  GuardrailIcon,
  HashIcon,
  HouseIcon,
  InboxIcon,
  RefreshCwIcon,
  SettingsIcon,
  TraceIcon,
} from '@pix-ui/icons';

// Orbit dogfoods PIX: a workspace where a team watches its agents work, one
// channel per job. A NavRail picks the area and a SecondaryNav holds the views
// with a Tree of projects and channels under them. The Breadcrumb follows the
// selection, ExecutionSteps shows the agent's plan as it runs, and the composer
// picks a model with ModelSelector. Icons come from @pix-ui/icons and act out
// what they mean on hover. Every surface is a real PIX component styled only
// with PIX tokens, so it flips with the theme.

const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';
const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #78716c)';
const line = 'var(--border, #e4e4e7)';
const surface = 'var(--surface, #ffffff)';
const surfaceAlt = 'var(--surface-alt, #fafaf9)';

// --- navigation ------------------------------------------------------------
const AREAS: NavRailItem[] = [
  { key: 'home', label: 'Home', icon: <HouseIcon size={20} animation="intent" /> },
  { key: 'agents', label: 'Agents', icon: <AgentIcon size={20} animation="intent" />, badge: 3 },
  { key: 'inbox', label: 'Inbox', icon: <InboxIcon size={20} animation="intent" />, badge: true },
  { key: 'traces', label: 'Traces', icon: <TraceIcon size={20} animation="intent" /> },
  { key: 'policies', label: 'Policies', icon: <GuardrailIcon size={20} animation="intent" /> },
];

const VIEWS: SecondaryNavItem[] = [
  { key: 'running', label: 'Running', icon: <RefreshCwIcon size={18} animation="intent" />, badge: 2 },
  { key: 'review', label: 'Needs review', icon: <ApprovalGateIcon size={18} animation="intent" />, badge: 1 },
  { key: 'done', label: 'Done', icon: <CircleCheckIcon size={18} animation="intent" /> },
];

// --- channels and the job each one runs ------------------------------------
type Status = 'running' | 'review' | 'done';
type Channel = {
  id: string;
  name: string;
  project: string;
  agent: string;
  model: string;
  status: Status;
  goal: string;
  started: string;
  steps: { label: string; detail?: string; ms: number }[];
  /** For finished or stopped jobs: how far the plan got. */
  at?: number;
  failedAt?: number;
  note: string;
  people: string[];
  calls: number;
};

const CHANNELS: Channel[] = [
  {
    id: 'month-end-close', name: 'month-end-close', project: 'Finance ops', agent: 'Ledger', model: 'claude-sonnet',
    status: 'running', goal: 'Close November for the EU entities', started: '09:02',
    steps: [
      { label: 'Pull trial balances for 4 entities', detail: '4 of 4', ms: 1200 },
      { label: 'Match intercompany balances', detail: '38 pairs', ms: 1600 },
      { label: 'Book accruals from the open POs', detail: '12 entries', ms: 1400 },
      { label: 'Check FX revaluation against the ECB rate', ms: 1700 },
      { label: 'Draft the close memo for review', ms: 1300 },
    ],
    note: 'Ledger posts each journal entry to the review queue before it reaches the ledger.',
    people: ['Ana Ruiz', 'Kenji Mori', 'Lea Park'], calls: 412,
  },
  {
    id: 'invoice-exceptions', name: 'invoice-exceptions', project: 'Finance ops', agent: 'Matcher', model: 'gpt-4o-mini',
    status: 'review', goal: 'Clear the invoice exceptions queue', started: '08:40',
    steps: [
      { label: 'Read 61 exceptions from the AP queue', detail: '61 read', ms: 0 },
      { label: 'Match each to its purchase order', detail: '52 matched', ms: 0 },
      { label: 'Release the matched invoices', detail: 'waiting for approval', ms: 0 },
      { label: 'Email suppliers about the other 9', ms: 0 },
    ],
    at: 2,
    note: 'Releasing payment needs a person. 52 invoices worth $184,220.00 are waiting.',
    people: ['Kenji Mori', 'Sam Okafor'], calls: 268,
  },
  {
    id: 'refunds', name: 'refunds', project: 'Support', agent: 'Concierge', model: 'gemini-flash',
    status: 'done', goal: 'Refund the duplicate charges from 14 Dec', started: '07:15',
    steps: [
      { label: 'Find duplicate charges', detail: '17 found', ms: 0 },
      { label: 'Refund each through the payments API', detail: '17 refunded', ms: 0 },
      { label: 'Reply to the affected tickets', detail: '17 replies', ms: 0 },
    ],
    at: 3,
    note: 'All 17 customers were refunded and told. Nothing is waiting.',
    people: ['Lea Park'], calls: 96,
  },
  {
    id: 'escalations', name: 'escalations', project: 'Support', agent: 'Concierge', model: 'gemini-flash',
    status: 'review', goal: 'Triage tickets the bot could not answer', started: '10:20',
    steps: [
      { label: 'Read 23 escalated tickets', detail: '23 read', ms: 0 },
      { label: 'Group them by cause', detail: '4 causes', ms: 0 },
      { label: 'Draft a macro for each cause', detail: 'policy check failed on 1', ms: 0 },
      { label: 'Send the macros to the support leads', ms: 0 },
    ],
    at: 2, failedAt: 2,
    note: 'One draft offered a refund outside policy, so Concierge stopped before sending.',
    people: ['Sam Okafor', 'Ana Ruiz'], calls: 141,
  },
];

const byId = (id: string) => CHANNELS.find((c) => c.id === id) ?? CHANNELS[0];

const STATUS: Record<Status, { label: string; tone: BadgeProps['tone'] }> = {
  running: { label: 'Running', tone: 'accent' },
  review: { label: 'Needs review', tone: 'warning' },
  done: { label: 'Done', tone: 'success' },
};

function channelRow(c: Channel): TreeItem {
  return {
    id: c.id,
    label: c.name,
    icon: <HashIcon size={16} />,
    unread: c.status === 'review',
    badge: c.status === 'running' ? 'live' : undefined,
  };
}

const PROJECTS: TreeItem[] = ['Finance ops', 'Support'].map((p) => ({
  id: `project-${p}`,
  label: p,
  icon: <FolderIcon size={16} />,
  selectable: false,
  children: CHANNELS.filter((c) => c.project === p).map(channelRow),
}));

// Enough models that the picker turns on its search box.
const ANTHROPIC = { text: 'A', color: 'var(--orange-700, #c2410c)' };
const GOOGLE = { text: 'G', color: 'var(--blue-700, #1d4ed8)' };
const MISTRAL = { text: 'M', color: 'var(--amber-700, #b45309)' };
const MODELS: PromptModel[] = [
  { id: 'claude-sonnet', name: 'Claude Sonnet', group: 'Anthropic', tile: ANTHROPIC, meta: 'Balanced', tags: ['Tools'] },
  { id: 'claude-haiku', name: 'Claude Haiku', group: 'Anthropic', tile: ANTHROPIC, meta: 'Fastest' },
  { id: 'claude-opus', name: 'Claude Opus', group: 'Anthropic', tile: ANTHROPIC, meta: 'Deepest' },
  { id: 'gpt-4o', name: 'GPT-4o', group: 'OpenAI', tile: { text: 'O' }, meta: 'Vision and tools' },
  { id: 'gpt-4o-mini', name: 'GPT-4o mini', group: 'OpenAI', tile: { text: 'O' }, meta: 'Cheapest' },
  { id: 'o4-mini', name: 'o4-mini', group: 'OpenAI', tile: { text: 'O' }, meta: 'Reasoning' },
  { id: 'gemini-flash', name: 'Gemini Flash', group: 'Google', tile: GOOGLE, meta: 'Long context' },
  { id: 'gemini-pro', name: 'Gemini Pro', group: 'Google', tile: GOOGLE, meta: 'Long context' },
  { id: 'llama-70b', name: 'Llama 3.3 70B', group: 'Private', tile: { text: 'L' }, meta: 'Runs in your VPC', badge: 'Private' },
  { id: 'mistral-medium', name: 'Mistral Medium', group: 'Private', tile: MISTRAL, meta: 'EU hosted', badge: 'Private' },
];

// --- the agent's plan, live -------------------------------------------------
// The running channel loops its plan so the page shows ExecutionSteps moving.
// With reduced motion it shows the run part-way through and stays still.
function usePlan(c: Channel): ExecutionStep[] {
  const [at, setAt] = React.useState(0);
  const live = c.status === 'running';
  React.useEffect(() => {
    if (!live) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still && at === 3) return;
    const done = at >= c.steps.length;
    const t = setTimeout(() => setAt(still ? 3 : done ? 0 : at + 1), still ? 0 : done ? 3000 : c.steps[at].ms);
    return () => clearTimeout(t);
  }, [at, live, c]);
  const reached = live ? at : c.at ?? c.steps.length;
  return c.steps.map((s, i) => ({
    id: `${c.id}-${i}`,
    label: s.label,
    detail: i < reached || i === c.failedAt ? s.detail : undefined,
    status:
      i === c.failedAt ? 'failed'
        : i < reached ? 'done'
          : i === reached ? (live ? 'running' : 'pending')
            : c.failedAt != null ? 'skipped' : 'pending',
  }));
}

function Plan({ channel }: { channel: Channel }) {
  const steps = usePlan(channel);
  return <ExecutionSteps title="Plan" meta={`started ${channel.started}`} label={`${channel.agent} plan`} steps={steps} />;
}

// --- page --------------------------------------------------------------------
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <div style={{ fontSize: 12, color: faint }}>{label}</div>
      <div style={{ fontSize: 13, color: ink, minWidth: 0 }}>{children}</div>
    </div>
  );
}

export default function OrbitPage() {
  const [area, setArea] = React.useState('agents');
  const [view, setView] = React.useState('running');
  const [channelId, setChannelId] = React.useState('month-end-close');
  const [model, setModel] = React.useState('claude-sonnet');
  const [draft, setDraft] = React.useState('');
  const [sent, setSent] = React.useState<string[]>([]);

  const channel = byId(channelId);
  const status = STATUS[channel.status];
  const areaLabel = AREAS.find((a) => a.key === area)?.label ?? 'Agents';

  const pick = (id: string) => {
    if (!CHANNELS.some((c) => c.id === id)) return;
    setChannelId(id);
    setModel(byId(id).model);
    setSent([]);
  };
  const pickView = (key: string) => {
    setView(key);
    const first = CHANNELS.find((c) => c.status === key);
    if (first) pick(first.id);
  };

  return (
    <ThemedShell>
      <div
        className="orbit"
        style={{ display: 'flex', height: 'calc(100dvh - 3.5rem)', minHeight: 640, background: 'var(--bg, #ffffff)', color: ink, font: `14px ${sans}` }}
      >
        <SecondaryNav
          rail={{ items: AREAS, activeKey: area, onNavigate: setArea, label: 'Areas' }}
          title={areaLabel}
          subtitle="Northwind workspace"
          items={VIEWS}
          activeKey={view}
          onNavigate={pickView}
          width={248}
          actions={[{ id: 'new', label: 'New channel', icon: 'add' }]}
          style={{ borderRight: `1px solid ${line}`, flexShrink: 0 }}
        >
          <div style={{ padding: '4px 8px 8px' }}>
            <div style={{ font: `600 11px ${sans}`, color: faint, padding: '10px 8px 4px' }}>Projects</div>
            <Tree items={PROJECTS} size="sm" label="Projects and channels" selectedId={channelId} onSelect={pick} />
          </div>
        </SecondaryNav>

        <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderBottom: `1px solid ${line}` }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Breadcrumb
                size="sm"
                items={[
                  { label: 'Northwind', href: '#' },
                  { label: channel.project, href: '#' },
                  { label: `#${channel.name}`, mono: true },
                ]}
              />
            </div>
            <AvatarGroup avatars={channel.people} size="sm" max={3} />
            <Button variant="outline" size="sm">Share</Button>
          </header>

          <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
            <section style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 20px 8px' }}>
                <div style={{ maxWidth: 720, margin: '0 auto', display: 'grid', gap: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h1 style={{ margin: 0, font: `650 20px/1.3 ${sans}`, color: ink }}>{channel.goal}</h1>
                      <div style={{ marginTop: 6, fontSize: 13, color: muted }}>
                        <span style={{ fontFamily: mono }}>{channel.agent}</span> on <span style={{ fontFamily: mono }}>{channel.model}</span>
                      </div>
                    </div>
                    <Badge tone={status.tone} dot>{status.label}</Badge>
                  </div>

                  <Plan key={channel.id} channel={channel} />

                  <div style={{ display: 'flex', gap: 10, padding: 14, border: `1px solid ${line}`, borderRadius: 10, background: surfaceAlt }}>
                    <span style={{ color: muted, flexShrink: 0, marginTop: 1 }}><AgentIcon size={18} animation="intent" trigger="hover" /></span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: ink }}>{channel.agent}</div>
                      <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.55, color: muted }}>{channel.note}</p>
                      {channel.status === 'review' ? (
                        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                          <Button variant="filled" size="sm">Review</Button>
                          <Button variant="ghost" size="sm">Open trace</Button>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {sent.map((text, i) => (
                    <div key={i} style={{ justifySelf: 'end', maxWidth: '80%', padding: '10px 14px', borderRadius: 12, background: surfaceAlt, border: `1px solid ${line}`, fontSize: 14, lineHeight: 1.5 }}>
                      {text}
                      <div style={{ marginTop: 4, font: `500 11px ${mono}`, color: faint }}>to {channel.agent} · {model}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ padding: '8px 20px 16px' }}>
                <div style={{ maxWidth: 720, margin: '0 auto' }}>
                  <PromptInput
                    value={draft}
                    onChange={setDraft}
                    onSubmit={(s) => { if (s.text.trim()) { setSent((m) => [...m, s.text.trim()]); setDraft(''); } }}
                    placeholder={`Tell ${channel.agent} what to do next…`}
                    label={`Message ${channel.agent}`}
                    models={MODELS}
                    model={model}
                    onModelChange={setModel}
                    modelSelectorProps={{ recent: ['claude-sonnet', 'gpt-4o-mini'] }}
                    showPlusMenu={false}
                    allowFiles={false}
                    rows={2}
                    hint="Enter to send · Shift+Enter for a new line"
                  />
                </div>
              </div>
            </section>

            <aside className="orbit-aside" style={{ width: 280, flexShrink: 0, borderLeft: `1px solid ${line}`, background: surface, overflowY: 'auto', padding: 20, display: 'grid', alignContent: 'start', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ font: `600 13px ${sans}`, color: ink }}>Details</div>
                <button type="button" aria-label="Channel settings" title="Channel settings"
                  style={{ display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: 6, border: 'none', background: 'transparent', color: muted, cursor: 'pointer' }}>
                  <SettingsIcon size={16} animation="intent" />
                </button>
              </div>
              <Field label="Agent"><span style={{ fontFamily: mono }}>{channel.agent}</span></Field>
              <Field label="Model"><span style={{ fontFamily: mono }}>{model}</span></Field>
              <Field label="Started"><span style={{ fontFamily: mono }}>{channel.started}</span></Field>
              <Field label="People"><span>{channel.people.join(', ')}</span></Field>
              <div style={{ borderTop: `1px solid ${line}`, paddingTop: 16 }}>
                <UsageMeter label="Tool calls today" used={channel.calls} limit={500} />
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                <div style={{ fontSize: 12, color: faint }}>Other channels</div>
                {CHANNELS.filter((c) => c.id !== channel.id).map((c) => (
                  <button key={c.id} type="button" onClick={() => pick(c.id)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 8px', borderRadius: 6, border: `1px solid ${line}`, background: 'transparent', color: ink, cursor: 'pointer', textAlign: 'left' }}>
                    <span style={{ font: `500 12px ${mono}`, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>#{c.name}</span>
                    <Badge size="sm" tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Badge>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </main>
      </div>
      <style>{`
        @media (max-width: 1100px){ .orbit-aside{ display: none !important; } }
      `}</style>
    </ThemedShell>
  );
}
