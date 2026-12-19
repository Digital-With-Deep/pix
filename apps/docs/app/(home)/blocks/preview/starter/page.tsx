'use client';
import { ThemedShell } from '@/components/ThemedShell';
import * as React from 'react';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Checkbox,
  EmptyState,
  ExecutionSteps,
  GlobalSearch,
  MetricCard,
  PromptInput,
  RadioGroup,
  SecondaryNav,
  Switch,
  Tabs,
  TextField,
  ToastProvider,
  Tree,
  UsageMeter,
  useToast,
  WorkspaceSwitcher,
  type AvatarProps,
  type BadgeProps,
  type BreadcrumbItem,
  type ExecutionStep,
  type GlobalSearchItem,
  type NavRailItem,
  type SecondaryNavItem,
  type TreeItem,
  type Workspace,
} from '@pix-ui/react';
import {
  AgentIcon,
  ApprovalGateIcon,
  AtSignIcon,
  BellIcon,
  CircleCheckIcon,
  FolderIcon,
  HashIcon,
  HouseIcon,
  InboxIcon,
  ListChecksIcon,
  ListTodoIcon,
  MenuIcon,
  MicIcon,
  SendIcon,
  PaletteIcon,
  RefreshCwIcon,
  SettingsIcon,
  UserPlusIcon,
  SparklesIcon,
  TraceIcon,
  UserIcon,
  UsersIcon,
  XIcon,
} from '@pix-ui/icons';

// Starter: a whole app on the two-level sidebar, ready to make your own.
//
// A NavRail picks the area (Home, Agents, Inbox, Tasks, Settings), a
// SecondaryNav lists that area's views, and a Tree under it holds the projects
// and channels people make. Every view and project has a working page, the
// Breadcrumb follows wherever you are, and the place is kept in the URL hash
// (#/agents/running, #/agents/p/finance/month-end-close) so links, refresh and
// the Back button work. Under 768px the sidebar becomes a drawer behind a menu
// button. Settings > Appearance switches light, dark or the system theme.
//
// To make it yours: rename the areas in AREAS and VIEWS, swap the demo data in
// PROJECTS, INBOX, TASKS and ACTIVITY for your own, and replace each page
// component with the screens your product needs. Everything is a PIX
// component styled with PIX tokens, so it follows your theme.

const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';
const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #78716c)';
const line = 'var(--border, #e4e4e7)';
const surface = 'var(--surface, #ffffff)';
const surfaceAlt = 'var(--surface-alt, #fafaf9)';

const ME = 'Ana Ruiz';

// Workspaces for the switcher at the top of the rail. The demo data is the same in each.
const WORKSPACES: Workspace[] = [
  { id: 'northwind', name: 'Northwind', description: 'Pro plan · 24 members', initials: 'N' },
  { id: 'acme', name: 'Acme Labs', description: 'Team plan · 8 members', initials: 'AL', tone: 'info' },
  { id: 'bluefin', name: 'Bluefin', description: 'Free plan · 3 members', initials: 'B', tone: 'warning', badge: 2 },
];

// Photos of the people in the demo, from Unsplash (free to use under the Unsplash License,
// unsplash.com/license). Swap them for your users' own pictures. If a photo can't load, the
// Avatar shows the person's initials instead.
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces&w=96&h=96&q=80`;
const PHOTOS: Record<string, string> = {
  'Ana Ruiz': unsplash('1494790108377-be9c29b29330'),
  'Kenji Mori': unsplash('1500648767791-00dcc994a43e'),
  'Lea Park': unsplash('1438761681033-6461ffad8d80'),
  'Sam Okafor': unsplash('1506794778202-cad84cf45f1d'),
  'Maya Chen': unsplash('1534528741775-53994a69daeb'),
  'Tom Becker': unsplash('1472099645785-5658abf4ff4e'),
};
const AGENTS = new Set(['Ledger', 'Matcher', 'Concierge']);
/** Avatar props for anyone in the workspace: a photo for people, a square tile for agents. */
const face = (name: string): AvatarProps =>
  AGENTS.has(name) ? { name, square: true, tone: 'accent' } : { name, src: PHOTOS[name] };

const TEAM: { name: string; role: string; status: 'online' | 'away' | 'busy' | 'offline'; on: string }[] = [
  { name: 'Kenji Mori', role: 'Controller', status: 'online', on: '#month-end-close' },
  { name: 'Lea Park', role: 'Support lead', status: 'online', on: '#refunds' },
  { name: 'Sam Okafor', role: 'AP manager', status: 'busy', on: '#invoice-exceptions' },
  { name: 'Maya Chen', role: 'FP&A analyst', status: 'away', on: '#month-end-close' },
  { name: 'Tom Becker', role: 'Support engineer', status: 'offline', on: '#escalations' },
];

// --- data ------------------------------------------------------------------
type Status = 'running' | 'review' | 'done';
type Message = { who: string; text: string; at: string; agent?: boolean };
type Channel = {
  id: string;
  name: string;
  agent: string;
  model: string;
  status: Status;
  goal: string;
  started: string;
  steps: { label: string; detail?: string; ms: number }[];
  /** For jobs that are waiting or finished: how far the plan got. */
  at?: number;
  failedAt?: number;
  note: string;
  people: string[];
  calls: number;
  messages: Message[];
};
type Project = { id: string; name: string; about: string; channels: Channel[] };

const PROJECTS: Project[] = [
  {
    id: 'finance',
    name: 'Finance ops',
    about: 'The month-end close and the accounts payable queue, run by two agents with the finance team reviewing.',
    channels: [
      {
        id: 'month-end-close', name: 'month-end-close', agent: 'Ledger', model: 'claude-sonnet', status: 'running',
        goal: 'Close November for the EU entities', started: '09:02',
        steps: [
          { label: 'Pull trial balances for 4 entities', detail: '4 of 4', ms: 1200 },
          { label: 'Match intercompany balances', detail: '38 pairs', ms: 1600 },
          { label: 'Book accruals from the open purchase orders', detail: '12 entries', ms: 1400 },
          { label: 'Check FX revaluation against the ECB rate', ms: 1700 },
          { label: 'Draft the close memo for review', ms: 1300 },
        ],
        note: 'Ledger posts each journal entry to the review queue before it reaches the ledger.',
        people: ['Ana Ruiz', 'Kenji Mori', 'Lea Park'], calls: 412,
        messages: [
          { who: 'Kenji Mori', text: 'Can you hold the Dublin accruals until the late invoices land?', at: '09:14' },
          { who: 'Ledger', text: 'Holding them. I will book the other three entities first and come back to Dublin at 11:00.', at: '09:14', agent: true },
        ],
      },
      {
        id: 'invoice-exceptions', name: 'invoice-exceptions', agent: 'Matcher', model: 'gpt-4o-mini', status: 'review',
        goal: 'Clear the invoice exceptions queue', started: '08:40',
        steps: [
          { label: 'Read 61 exceptions from the AP queue', detail: '61 read', ms: 0 },
          { label: 'Match each to its purchase order', detail: '52 matched', ms: 0 },
          { label: 'Release the matched invoices', detail: 'waiting for approval', ms: 0 },
          { label: 'Email suppliers about the other 9', ms: 0 },
        ],
        at: 2,
        note: 'Releasing payment needs a person. 52 invoices worth $184,220.00 are waiting.',
        people: ['Kenji Mori', 'Sam Okafor'], calls: 268,
        messages: [
          { who: 'Matcher', text: '52 of 61 exceptions now match a purchase order. Releasing them needs your approval.', at: '09:31', agent: true },
        ],
      },
    ],
  },
  {
    id: 'support',
    name: 'Support',
    about: 'Refunds and escalations from the help desk. The Concierge agent drafts, a support lead approves anything outside policy.',
    channels: [
      {
        id: 'refunds', name: 'refunds', agent: 'Concierge', model: 'gemini-flash', status: 'done',
        goal: 'Refund the duplicate charges from 14 Dec', started: '07:15',
        steps: [
          { label: 'Find duplicate charges', detail: '17 found', ms: 0 },
          { label: 'Refund each through the payments API', detail: '17 refunded', ms: 0 },
          { label: 'Reply to the affected tickets', detail: '17 replies', ms: 0 },
        ],
        at: 3,
        note: 'All 17 customers were refunded and told. Nothing is waiting.',
        people: ['Lea Park'], calls: 96,
        messages: [
          { who: 'Concierge', text: 'All 17 duplicate charges are refunded and each customer has a reply.', at: '08:02', agent: true },
          { who: 'Lea Park', text: 'Thanks. Closing the incident.', at: '08:10' },
        ],
      },
      {
        id: 'escalations', name: 'escalations', agent: 'Concierge', model: 'gemini-flash', status: 'review',
        goal: 'Triage tickets the bot could not answer', started: '10:20',
        steps: [
          { label: 'Read 23 escalated tickets', detail: '23 read', ms: 0 },
          { label: 'Group them by cause', detail: '4 causes', ms: 0 },
          { label: 'Draft a macro for each cause', detail: 'policy check failed on 1', ms: 0 },
          { label: 'Send the macros to the support leads', ms: 0 },
        ],
        at: 2, failedAt: 2,
        note: 'One draft offered a refund outside policy, so Concierge stopped before sending.',
        people: ['Sam Okafor', 'Ana Ruiz'], calls: 141,
        messages: [
          { who: 'Concierge', text: 'I stopped before sending. The macro for late deliveries offers a refund above the $50 limit.', at: '10:41', agent: true },
        ],
      },
    ],
  },
];

const CHANNELS = PROJECTS.flatMap((p) => p.channels.map((c) => ({ ...c, project: p })));
type ChannelWithProject = (typeof CHANNELS)[number];
const findProject = (id?: string) => PROJECTS.find((p) => p.id === id);
const findChannel = (id?: string) => CHANNELS.find((c) => c.id === id);

const STATUS: Record<Status, { label: string; tone: BadgeProps['tone'] }> = {
  running: { label: 'Running', tone: 'accent' },
  review: { label: 'Needs review', tone: 'warning' },
  done: { label: 'Done', tone: 'success' },
};

type InboxKind = 'mention' | 'approval' | 'update';
type InboxItem = { id: string; kind: InboxKind; from: string; subject: string; body: string; at: string; channel: string; unread: boolean; agent?: boolean };

const INBOX: InboxItem[] = [
  { id: 'm1', kind: 'approval', from: 'Matcher', agent: true, subject: 'Release 52 matched invoices', body: '52 invoices worth $184,220.00 now match their purchase orders. Approve to release them for the 16:00 payment run, or reject to keep them on hold.', at: '09:31', channel: 'invoice-exceptions', unread: true },
  { id: 'm2', kind: 'mention', from: 'Kenji Mori', subject: 'Dublin accruals', body: '@Ana can you confirm the Dublin accruals wait until the late invoices land? Ledger is holding them for now.', at: '09:16', channel: 'month-end-close', unread: true },
  { id: 'm3', kind: 'approval', from: 'Concierge', agent: true, subject: 'Late delivery macro is outside policy', body: 'The macro for late deliveries offers a refund above the $50 limit. Approve to send it as written, or reject and Concierge will redraft it within policy.', at: '10:41', channel: 'escalations', unread: true },
  { id: 'm4', kind: 'update', from: 'Concierge', agent: true, subject: 'Duplicate charges refunded', body: 'All 17 duplicate charges from 14 Dec are refunded and every customer has a reply.', at: '08:02', channel: 'refunds', unread: false },
  { id: 'm5', kind: 'mention', from: 'Lea Park', subject: 'Close memo template', body: '@Ana I updated the close memo template with the new FX section. Ledger will pick it up on the next run.', at: 'Yesterday', channel: 'month-end-close', unread: false },
];

type Task = { id: string; title: string; owner: string; due: string; channel?: string; done: boolean };

const TASKS: Task[] = [
  { id: 't1', title: 'Approve the invoice release for the 16:00 run', owner: ME, due: 'Today', channel: 'invoice-exceptions', done: false },
  { id: 't2', title: 'Confirm the Dublin accrual hold with Kenji', owner: ME, due: 'Today', channel: 'month-end-close', done: false },
  { id: 't3', title: 'Review the November close memo', owner: ME, due: 'Fri', channel: 'month-end-close', done: false },
  { id: 't4', title: 'Rewrite the late delivery refund policy', owner: 'Sam Okafor', due: 'Thu', channel: 'escalations', done: false },
  { id: 't5', title: 'Add the Lisbon entity to the close', owner: 'Kenji Mori', due: 'Next week', channel: 'month-end-close', done: false },
  { id: 't6', title: 'Close the duplicate charge incident', owner: 'Lea Park', due: 'Done', channel: 'refunds', done: true },
];

const ACTIVITY: { at: string; who: string; agent?: boolean; text: string; channel: string }[] = [
  { at: '10:41', who: 'Concierge', agent: true, text: 'stopped before sending a macro that failed the refund policy check', channel: 'escalations' },
  { at: '09:31', who: 'Matcher', agent: true, text: 'matched 52 of 61 invoice exceptions and asked for approval', channel: 'invoice-exceptions' },
  { at: '09:16', who: 'Kenji Mori', text: 'asked to hold the Dublin accruals', channel: 'month-end-close' },
  { at: '09:02', who: 'Ledger', agent: true, text: 'started the November close for 4 EU entities', channel: 'month-end-close' },
  { at: '08:10', who: 'Lea Park', text: 'closed the duplicate charge incident', channel: 'refunds' },
  { at: '08:02', who: 'Concierge', agent: true, text: 'refunded 17 duplicate charges and replied to each ticket', channel: 'refunds' },
];

// --- navigation ------------------------------------------------------------
type AreaKey = 'home' | 'agents' | 'inbox' | 'tasks' | 'settings';

const VIEWS: Record<AreaKey, SecondaryNavItem[]> = {
  home: [
    { key: 'overview', label: 'Overview', icon: <HouseIcon size={18} /> },
    { key: 'activity', label: 'Activity', icon: <TraceIcon size={18} /> },
  ],
  agents: [
    { key: 'running', label: 'Running', icon: <RefreshCwIcon size={18} animation="intent" /> },
    { key: 'review', label: 'Needs review', icon: <ApprovalGateIcon size={18} animation="intent" />, tag: 'AI' },
    { key: 'done', label: 'Done', icon: <CircleCheckIcon size={18} animation="intent" /> },
  ],
  inbox: [
    { key: 'all', label: 'All', icon: <InboxIcon size={18} /> },
    { key: 'mentions', label: 'Mentions', icon: <AtSignIcon size={18} /> },
    { key: 'approvals', label: 'Approvals', icon: <ApprovalGateIcon size={18} /> },
  ],
  tasks: [
    { key: 'mine', label: 'My tasks', icon: <ListTodoIcon size={18} /> },
    { key: 'team', label: 'Team', icon: <UsersIcon size={18} /> },
    { key: 'completed', label: 'Completed', icon: <ListChecksIcon size={18} /> },
  ],
  settings: [
    { key: 'profile', label: 'Profile', icon: <UserIcon size={18} /> },
    { key: 'appearance', label: 'Appearance', icon: <PaletteIcon size={18} /> },
    { key: 'notifications', label: 'Notifications', icon: <BellIcon size={18} /> },
  ],
};

const AREA_LABEL: Record<AreaKey, string> = { home: 'Home', agents: 'Agents', inbox: 'Inbox', tasks: 'Tasks', settings: 'Settings' };
const AREA_KEYS = Object.keys(AREA_LABEL) as AreaKey[];

/** Where you are: an area and one of its views, or a project or channel from the Tree. */
type Route = { area: AreaKey; view?: string; project?: string; channel?: string };
const HOME: Route = { area: 'home', view: 'overview' };
const firstView = (area: AreaKey): Route => ({ area, view: VIEWS[area][0].key });

function formatRoute(r: Route) {
  if (r.channel) return `#/${r.area}/p/${r.project}/${r.channel}`;
  if (r.project) return `#/${r.area}/p/${r.project}`;
  return `#/${r.area}/${r.view}`;
}

function parseRoute(hash: string): Route {
  const [area, a, b, c] = hash.replace(/^#\/?/, '').split('/');
  if (!AREA_KEYS.includes(area as AreaKey)) return HOME;
  const key = area as AreaKey;
  if (a === 'p' && findProject(b)) {
    const channel = findProject(b)!.channels.find((ch) => ch.id === c);
    return { area: key, project: b, channel: channel?.id };
  }
  return VIEWS[key].some((v) => v.key === a) ? { area: key, view: a } : firstView(key);
}

const routeKey = (r: Route) => formatRoute(r);

// --- small pieces ------------------------------------------------------------
function useMedia(query: string) {
  const [match, setMatch] = React.useState(false);
  React.useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setMatch(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return match;
}

function PageHeader({ title, lead, side, headingRef }: { title: React.ReactNode; lead?: React.ReactNode; side?: React.ReactNode; headingRef: React.Ref<HTMLHeadingElement> }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
      <div style={{ flex: '1 1 240px', minWidth: 0 }}>
        <h1 ref={headingRef} tabIndex={-1} style={{ margin: 0, font: `650 22px/1.3 ${sans}`, color: ink, outline: 'none' }}>{title}</h1>
        {lead ? <p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.55, color: muted }}>{lead}</p> : null}
      </div>
      {side ? <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>{side}</div> : null}
    </div>
  );
}

function Panel({ title, action, children, pad = true }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; pad?: boolean }) {
  return (
    <section style={{ border: `1px solid ${line}`, borderRadius: 12, background: surface, minWidth: 0, overflow: 'hidden' }}>
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '12px 16px', borderBottom: `1px solid ${line}` }}>
          <h2 style={{ margin: 0, font: `600 14px ${sans}`, color: ink }}>{title}</h2>
          {action}
        </div>
      ) : null}
      <div style={pad ? { padding: 16 } : undefined}>{children}</div>
    </section>
  );
}

function Row({ onClick, children, label }: { onClick: () => void; children: React.ReactNode; label?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="pxs-row"
      style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '12px 16px', border: 'none', borderTop: `1px solid ${line}`, background: 'transparent', color: ink, cursor: 'pointer', textAlign: 'left', font: `14px ${sans}` }}>
      {children}
    </button>
  );
}

const Who = ({ name, agent }: { name: string; agent?: boolean }) =>
  agent ? <span style={{ fontFamily: mono, fontWeight: 600 }}>{name}</span> : <span style={{ fontWeight: 600 }}>{name}</span>;

// The agent's plan. A running job loops its plan so the page shows
// ExecutionSteps moving; with reduced motion it stays part-way through.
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

function Plan({ channel, title = 'Plan' }: { channel: Channel; title?: string }) {
  const steps = usePlan(channel);
  return <ExecutionSteps title={title} meta={`started ${channel.started}`} label={`${channel.agent} plan`} steps={steps} />;
}

const progressOf = (c: Channel) => (c.status === 'running' ? 'In progress' : `${c.at ?? c.steps.length} of ${c.steps.length} steps`);

// --- ask bar -----------------------------------------------------------------
// A conversation starter on Home: type or say a question, or tap a starter
// prompt. The demo answers from the workspace data with ANSWERS below; to answer
// anything, pass your model call as `onAsk` (it gets the question and returns
// the answer text). Voice uses the browser's own speech recognition (Chrome,
// Edge and Safari); where there is none, the mic is disabled and says why.

type Answer = { text: string; actions?: { label: string; route: Route }[] };
type Turn = { q: string; a: Answer; shown: number };

const STARTER_PROMPTS = [
  'What needs me today?',
  'How is the month-end close going?',
  'Which jobs stopped on a check?',
  'Who is working on what?',
];

function demoAnswer(q: string, inbox: InboxItem[], tasks: Task[], decided: Record<string, string>): Answer {
  const s = q.toLowerCase();
  const waiting = inbox.filter((m) => m.kind === 'approval' && !decided[m.id]);
  const today = tasks.filter((t) => t.owner === ME && !t.done && t.due === 'Today');
  if (/need|waiting|today|me\b|approv/.test(s)) {
    return {
      text: [
        `You have ${waiting.length} ${waiting.length === 1 ? 'approval' : 'approvals'} waiting and ${today.length} ${today.length === 1 ? 'task' : 'tasks'} due today.`,
        ...waiting.map((m) => `${m.from}: ${m.subject}.`),
        today.length ? `Due today: ${today.map((t) => t.title.charAt(0).toLowerCase() + t.title.slice(1)).join(', and ')}.` : '',
      ].filter(Boolean).join(' '),
      actions: [{ label: 'Open approvals', route: { area: 'inbox', view: 'approvals' } }, { label: 'My tasks', route: { area: 'tasks', view: 'mine' } }],
    };
  }
  if (/close|month|ledger|finance/.test(s)) {
    const c = findChannel('month-end-close')!;
    return {
      text: `Ledger is closing November for the 4 EU entities on claude-sonnet. Trial balances, intercompany matching and accruals are done, and it is checking FX revaluation now. Kenji asked it to hold the Dublin accruals until the late invoices land, so Dublin comes last.`,
      actions: [{ label: `Open #${c.name}`, route: channelRoute(c, 'home') }],
    };
  }
  if (/fail|check|stop|block|polic/.test(s)) {
    const c = findChannel('escalations')!;
    return {
      text: 'One job stopped: in #escalations, Concierge drafted a late-delivery macro that offers a refund above the $50 limit, so it stopped before sending. Approve it as written or reject it and Concierge redrafts within policy.',
      actions: [{ label: `Open #${c.name}`, route: channelRoute(c, 'home') }, { label: 'Open approvals', route: { area: 'inbox', view: 'approvals' } }],
    };
  }
  if (/who|team|people|working/.test(s)) {
    return {
      text: TEAM.map((p) => `${p.name} (${p.role.toLowerCase()}) is on ${p.on}`).join('. ') + '.',
      actions: [{ label: 'See activity', route: { area: 'home', view: 'activity' } }],
    };
  }
  return { text: 'In this demo I can answer from the workspace: what needs you, how a job is going, which jobs stopped and who is working on what. Connect your model to answer anything else.' };
}

type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};
function speechRecognition(): (new () => Recognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
const noSubscribe = () => () => {};

function AskBar({ go, inbox, tasks, decided, onAsk }: Pick<PageProps, 'go' | 'inbox' | 'tasks' | 'decided'> & { onAsk?: (question: string) => Promise<string> }) {
  const [text, setText] = React.useState('');
  const [turns, setTurns] = React.useState<Turn[]>([]);
  const [listening, setListening] = React.useState(false);
  const [note, setNote] = React.useState('');
  const voiceOk = React.useSyncExternalStore(noSubscribe, () => !!speechRecognition(), () => true);
  const rec = React.useRef<Recognition | null>(null);
  const base = React.useRef('');
  const field = React.useRef<HTMLTextAreaElement>(null);
  React.useEffect(() => () => rec.current?.abort(), []);

  // The newest answer appears a few words at a time, like a model streaming; at once with reduced motion.
  const last = turns[turns.length - 1];
  React.useEffect(() => {
    if (!last) return;
    const words = last.a.text.split(' ').length;
    if (last.shown >= words) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setTurns((all) => all.map((x, i) => (i === all.length - 1 ? { ...x, shown: still ? words : x.shown + 3 } : x))), still ? 0 : 45);
    return () => clearTimeout(t);
  }, [last]);

  const ask = async (q: string) => {
    const question = q.trim();
    if (!question) return;
    rec.current?.stop();
    setText('');
    const a: Answer = onAsk ? { text: await onAsk(question) } : demoAnswer(question, inbox, tasks, decided);
    setTurns((all) => [...all.slice(-2).map((x) => ({ ...x, shown: Infinity })), { q: question, a, shown: 0 }]);
  };

  const startVoice = () => {
    const R = speechRecognition();
    if (!R) return;
    const r = new R();
    r.lang = navigator.language || 'en-US';
    r.interimResults = true;
    r.continuous = false;
    base.current = text ? text.replace(/\s*$/, ' ') : '';
    r.onresult = (e) => {
      let said = '';
      for (let i = 0; i < e.results.length; i++) said += e.results[i][0].transcript;
      setText(base.current + said);
    };
    r.onerror = (e) => setNote(e.error === 'not-allowed' || e.error === 'service-not-allowed'
      ? 'Allow microphone access in your browser to ask by voice.'
      : e.error === 'no-speech' ? 'I didn’t hear anything. Try again.' : 'Voice input stopped. You can type instead.');
    r.onend = () => { setListening(false); rec.current = null; field.current?.focus(); };
    rec.current = r;
    setNote('');
    setListening(true);
    try { r.start(); } catch { setListening(false); }
  };

  return (
    <section aria-label="Ask your workspace" style={{ marginBottom: 16 }}>
      {turns.length ? (
        <div aria-live="polite" style={{ display: 'grid', gap: 12, marginBottom: 12 }}>
          {turns.map((t, i) => (
            <div key={i} style={{ display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, justifyContent: 'flex-end' }}>
                <div style={{ maxWidth: '80%', padding: '8px 12px', borderRadius: 12, background: surfaceAlt, border: `1px solid ${line}`, fontSize: 14, lineHeight: 1.5 }}>{t.q}</div>
                <Avatar {...face(ME)} size="sm" />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <Avatar name="Assistant" square tone="accent" size="sm" />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: ink }}>{t.a.text.split(' ').slice(0, t.shown).join(' ')}</p>
                  {t.a.actions && t.shown >= t.a.text.split(' ').length ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                      {t.a.actions.map((x) => <Button key={x.label} variant="outline" size="sm" onClick={() => go(x.route)}>{x.label}</Button>)}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="pxs-ask"
        style={{ display: 'flex', alignItems: 'flex-end', gap: 8, padding: 6, borderRadius: 14, border: '1px solid var(--border-field, #8b8580)', background: surface }}>
        <span aria-hidden style={{ display: 'grid', placeItems: 'center', width: 32, height: 36, color: faint, flexShrink: 0 }}><SparklesIcon size={18} animation="intent" /></span>
        <label htmlFor="pxs-ask" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>Ask your workspace</label>
        <textarea id="pxs-ask" ref={field} value={text} rows={1} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(text); } }}
          placeholder={listening ? 'Listening…' : 'Ask about your agents, tasks or team'}
          style={{ flex: 1, minWidth: 0, minHeight: 36, maxHeight: 140, resize: 'none', border: 0, outline: 'none', background: 'transparent', padding: '8px 0', font: `400 15px/1.35 ${sans}`, color: ink, fieldSizing: 'content' } as React.CSSProperties} />
        <button type="button" onClick={() => (listening ? rec.current?.stop() : startVoice())} disabled={!voiceOk} className="pxs-icon-btn"
          aria-pressed={listening} aria-label={listening ? 'Stop voice input' : 'Ask by voice'}
          title={voiceOk ? (listening ? 'Stop voice input' : 'Ask by voice') : 'Voice input isn’t available in this browser'}
          style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 999, flexShrink: 0, border: `1px solid ${listening ? 'transparent' : line}`,
            background: listening ? 'var(--red-600, #dc2626)' : 'transparent', color: listening ? '#fff' : muted, cursor: voiceOk ? 'pointer' : 'not-allowed', opacity: voiceOk ? 1 : 0.5 }}>
          <MicIcon size={17} animation={listening ? 'pulse' : undefined} />
        </button>
        <button type="submit" disabled={!text.trim()} aria-label="Ask" title="Ask" className="pxs-icon-btn"
          style={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: 999, border: 0, flexShrink: 0,
            background: text.trim() ? 'var(--fg1, #18181b)' : 'var(--bg-muted, #f4f4f5)', color: text.trim() ? 'var(--fg-inverse, #fff)' : faint, cursor: text.trim() ? 'pointer' : 'default' }}>
          <SendIcon size={17} />
        </button>
      </form>
      {listening || note ? (
        <p aria-live="polite" style={{ margin: '6px 4px 0', fontSize: 13, color: muted }}>{listening ? 'Listening. Tap the mic again when you’re done.' : note}</p>
      ) : null}
      {!turns.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {STARTER_PROMPTS.map((p) => (
            <button key={p} type="button" onClick={() => ask(p)} className="pxs-chip"
              style={{ padding: '6px 12px', borderRadius: 999, border: `1px solid ${line}`, background: surface, color: muted, font: `500 13px ${sans}`, cursor: 'pointer' }}>
              {p}
            </button>
          ))}
        </div>
      ) : (
        <div style={{ marginTop: 8 }}><Button variant="ghost" size="sm" onClick={() => { setTurns([]); field.current?.focus(); }}>Clear conversation</Button></div>
      )}
    </section>
  );
}

// --- pages -------------------------------------------------------------------
type PageProps = {
  go: (r: Route) => void;
  headingRef: React.Ref<HTMLHeadingElement>;
  inbox: InboxItem[];
  setInbox: React.Dispatch<React.SetStateAction<InboxItem[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  decided: Record<string, 'approved' | 'rejected'>;
  decide: (id: string, verdict: 'approved' | 'rejected') => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  route: Route;
  workspace: Workspace;
};

const channelRoute = (c: ChannelWithProject, area: AreaKey): Route => ({ area, project: c.project.id, channel: c.id });

function HomeOverview({ go, headingRef, inbox, tasks, decided, workspace }: PageProps) {
  const { toast } = useToast();
  const [tipOpen, setTipOpen] = React.useState(true);
  const running = CHANNELS.filter((c) => c.status === 'running');
  const waiting = inbox.filter((m) => m.kind === 'approval' && !decided[m.id]);
  const mine = tasks.filter((t) => t.owner === ME && !t.done);
  const calls = CHANNELS.reduce((n, c) => n + c.calls, 0);
  return (
    <>
      <PageHeader headingRef={headingRef} title="Good morning, Ana" lead={`Here is what your agents did in ${workspace.name} today, and what is waiting on you.`}
        side={<AvatarGroup avatars={[ME, ...TEAM.map((t) => t.name)].map(face)} size="sm" max={5} />} />
      <AskBar go={go} inbox={inbox} tasks={tasks} decided={decided} />
      {tipOpen ? (
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: 14, marginBottom: 16, border: `1px solid ${line}`, borderRadius: 12, background: surfaceAlt }}>
          <span style={{ color: muted, marginTop: 2 }}><SparklesIcon size={18} animation="intent" /></span>
          <div style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.55, color: muted }}>
            <strong style={{ color: ink }}>This is a starter.</strong> Rename the areas, swap the demo data for your own and replace each page with your screens. The navigation, the breadcrumb and the URL already work.
          </div>
          <Button variant="ghost" size="sm" onClick={() => setTipOpen(false)}>Dismiss</Button>
        </div>
      ) : null}
      <div className="pxs-metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, marginBottom: 16 }}>
        <MetricCard label="Jobs running" value={running.length} hint="across 2 projects" />
        <MetricCard label="Waiting on you" value={waiting.length} valueTone={waiting.length ? 'warning' : 'default'} hint="approvals" />
        <MetricCard label="Your open tasks" value={mine.length} hint={`${mine.filter((t) => t.due === 'Today').length} due today`} />
        <MetricCard label="Tool calls today" value={calls.toLocaleString('en-US')} delta="+12%" deltaType="up" />
      </div>
      <div className="pxs-split" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 16, minWidth: 0 }}>
          <Panel title="Waiting on you" pad={false} action={<Button variant="ghost" size="sm" onClick={() => go({ area: 'inbox', view: 'approvals' })}>Open inbox</Button>}>
            {waiting.length ? waiting.map((m) => {
              const c = findChannel(m.channel)!;
              return (
                <Row key={m.id} onClick={() => go({ area: 'inbox', view: 'approvals' })}>
                  <Avatar {...face(m.from)} size="sm" />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.subject}</span>
                    <span style={{ display: 'block', fontSize: 13, color: faint }}><span style={{ fontFamily: mono }}>{m.from}</span> in <span style={{ fontFamily: mono }}>#{c.name}</span></span>
                  </span>
                  <Badge tone="warning" size="sm">Approval</Badge>
                </Row>
              );
            }) : <div style={{ borderTop: `1px solid ${line}` }}><EmptyState compact icon="check" tone="accent" title="Nothing is waiting on you" body="New approvals from your agents show up here." /></div>}
          </Panel>
          <Panel title="Recent activity" pad={false} action={<Button variant="ghost" size="sm" onClick={() => go({ area: 'home', view: 'activity' })}>See all</Button>}>
            {ACTIVITY.slice(0, 4).map((a, i) => {
              const c = findChannel(a.channel)!;
              return (
                <Row key={i} onClick={() => go(channelRoute(c, 'home'))}>
                  <Avatar {...face(a.who)} size="sm" />
                  <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.5, color: muted }}><Who name={a.who} agent={a.agent} /> {a.text}</span>
                  <span style={{ font: `500 12px ${mono}`, color: faint, flexShrink: 0 }}>{a.at}</span>
                </Row>
              );
            })}
          </Panel>
        </div>
        <div style={{ display: 'grid', gap: 16, minWidth: 0 }}>
          {running.map((c) => (
            <Panel key={c.id} title={<>Running now in <span style={{ fontFamily: mono }}>#{c.name}</span></>} action={<Button variant="ghost" size="sm" onClick={() => go(channelRoute(c, 'home'))}>Open</Button>}>
              <Plan channel={c} title={c.goal} />
            </Panel>
          ))}
          <Panel title="Due soon" pad={false} action={<Button variant="ghost" size="sm" onClick={() => go({ area: 'tasks', view: 'mine' })}>All tasks</Button>}>
            {mine.slice(0, 3).map((t) => (
              <Row key={t.id} onClick={() => go({ area: 'tasks', view: 'mine' })}>
                <Avatar {...face(t.owner)} size="xs" />
                <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.title}</span>
                <Badge tone={t.due === 'Today' ? 'warning' : 'neutral'} size="sm">{t.due}</Badge>
              </Row>
            ))}
          </Panel>
          <Panel title="Your team" pad={false} action={<Button variant="ghost" size="sm" onClick={() => toast({ title: 'Connect this to your API', description: 'Invite is where your invite flow goes.' })}>Invite</Button>}>
            {TEAM.map((p, i) => (
              <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderTop: i ? `1px solid ${line}` : 'none' }}>
                <Avatar {...face(p.name)} size="md" status={p.status} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 600 }}>{p.name}</span>
                  <span style={{ display: 'block', fontSize: 13, color: faint }}>{p.role}</span>
                </span>
                <span style={{ font: `500 12px ${mono}`, color: muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 }}>{p.on}</span>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}

function HomeActivity({ go, headingRef }: PageProps) {
  return (
    <>
      <PageHeader headingRef={headingRef} title="Activity" lead="Everything people and agents did in the workspace today, newest first." />
      <Panel pad={false}>
        <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {ACTIVITY.map((a, i) => {
            const c = findChannel(a.channel)!;
            return (
              <li key={i} style={{ display: 'flex', gap: 14, padding: '14px 16px', borderTop: i ? `1px solid ${line}` : 'none' }}>
                <span style={{ font: `500 12px ${mono}`, color: faint, width: 40, flexShrink: 0, paddingTop: 2 }}>{a.at}</span>
                <span style={{ flexShrink: 0 }}><Avatar {...face(a.who)} size="sm" /></span>
                <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.55, color: muted }}>
                  <Who name={a.who} agent={a.agent} /> {a.text}
                  <span style={{ display: 'block', marginTop: 2 }}>
                    <button type="button" onClick={() => go(channelRoute(c, 'home'))} className="pxs-link"
                      style={{ padding: 0, border: 'none', background: 'none', color: muted, cursor: 'pointer', font: `500 12px ${mono}` }}>
                      #{c.name}
                    </button>
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </Panel>
    </>
  );
}

const AGENT_LEADS: Record<Status, string> = {
  running: 'Jobs your agents are working on now. Open one to watch its plan.',
  review: 'Jobs that stopped for a person: an approval, or a check that failed.',
  done: 'Finished jobs from today, with what each one did.',
};

function AgentsView({ go, headingRef, route }: PageProps) {
  const status = route.view as Status;
  const jobs = CHANNELS.filter((c) => c.status === status);
  return (
    <>
      <PageHeader headingRef={headingRef} title={STATUS[status].label} lead={AGENT_LEADS[status]} side={<Badge tone="outline">{jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}</Badge>} />
      {jobs.length ? (
        <div style={{ display: 'grid', gap: 12 }}>
          {jobs.map((c) => (
            <button key={c.id} type="button" onClick={() => go(channelRoute(c, 'agents'))} className="pxs-card"
              style={{ display: 'grid', gap: 10, padding: 16, border: `1px solid ${line}`, borderRadius: 12, background: surface, color: ink, cursor: 'pointer', textAlign: 'left', font: `14px ${sans}` }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ font: `600 14px ${mono}` }}>#{c.name}</span>
                <span style={{ fontSize: 13, color: faint }}>{c.project.name}</span>
                <span style={{ flex: 1 }} />
                <Badge tone={STATUS[c.status].tone} dot>{STATUS[c.status].label}</Badge>
              </span>
              <span style={{ font: `600 16px/1.35 ${sans}` }}>{c.goal}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: 13, color: muted }}>
                <span><span style={{ fontFamily: mono }}>{c.agent}</span> on <span style={{ fontFamily: mono }}>{c.model}</span></span>
                <span aria-hidden>·</span>
                <span>{progressOf(c)}</span>
                <span aria-hidden>·</span>
                <span>started <span style={{ fontFamily: mono }}>{c.started}</span></span>
              </span>
              {c.status === 'review' ? <span style={{ fontSize: 13, lineHeight: 1.5, color: muted }}>{c.note}</span> : null}
            </button>
          ))}
        </div>
      ) : (
        <EmptyState bordered icon="check" title="No jobs here" body="Jobs move here as your agents work." />
      )}
    </>
  );
}

const INBOX_LEADS: Record<string, string> = {
  all: 'Mentions, approvals and updates from your channels.',
  mentions: 'Messages where someone mentioned you.',
  approvals: 'Steps your agents will not take without a person.',
};

function InboxView({ go, headingRef, route, inbox, setInbox, decided, decide }: PageProps) {
  const view = route.view ?? 'all';
  const items = inbox.filter((m) => view === 'all' || (view === 'mentions' ? m.kind === 'mention' : m.kind === 'approval'));
  const [openId, setOpenId] = React.useState<string | null>(items[0]?.id ?? null);
  const open = items.find((m) => m.id === openId) ?? items[0];
  React.useEffect(() => {
    if (open?.unread) setInbox((all) => all.map((m) => (m.id === open.id ? { ...m, unread: false } : m)));
  }, [open, setInbox]);
  const verdict = open ? decided[open.id] : undefined;
  return (
    <>
      <PageHeader headingRef={headingRef} title={VIEWS.inbox.find((v) => v.key === view)?.label} lead={INBOX_LEADS[view]} />
      {items.length ? (
        <div className="pxs-split" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.1fr)', gap: 16, alignItems: 'start' }}>
          <Panel pad={false}>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }} aria-label="Messages">
              {items.map((m, i) => {
                const active = m.id === open?.id;
                return (
                  <li key={m.id}>
                    <button type="button" onClick={() => setOpenId(m.id)} aria-current={active ? 'true' : undefined}
                      style={{ display: 'flex', alignItems: 'flex-start', gap: 12, width: '100%', padding: '12px 16px', border: 'none', borderTop: i ? `1px solid ${line}` : 'none', background: active ? surfaceAlt : 'transparent', color: ink, cursor: 'pointer', textAlign: 'left', font: `14px ${sans}`, boxShadow: active ? 'inset 3px 0 0 var(--fg1, #1c1917)' : 'none' }}>
                      <Avatar {...face(m.from)} size="sm" />
                      <span style={{ flex: 1, minWidth: 0, display: 'grid', gap: 4 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {m.unread ? <span aria-label="Unread" style={{ width: 8, height: 8, borderRadius: 999, background: 'var(--blue-600, #2563eb)', flexShrink: 0 }} /> : null}
                        <span style={{ fontFamily: m.agent ? mono : sans, fontWeight: m.unread ? 650 : 500, fontSize: 13 }}>{m.from}</span>
                        <span style={{ flex: 1 }} />
                        <span style={{ font: `500 12px ${mono}`, color: faint }}>{m.at}</span>
                      </span>
                      <span style={{ fontWeight: m.unread ? 650 : 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.subject}</span>
                      <span style={{ fontSize: 13, color: muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.body}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
          {open ? (
            <Panel>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <Avatar {...face(open.from)} size="md" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: open.agent ? mono : sans, fontWeight: 600 }}>{open.from}</div>
                  <div style={{ fontSize: 13, color: faint }}>in <span style={{ fontFamily: mono }}>#{findChannel(open.channel)!.name}</span> at <span style={{ fontFamily: mono }}>{open.at}</span></div>
                </div>
                <Badge tone={open.kind === 'approval' ? 'warning' : open.kind === 'mention' ? 'info' : 'neutral'} size="sm">
                  {open.kind === 'approval' ? 'Approval' : open.kind === 'mention' ? 'Mention' : 'Update'}
                </Badge>
              </div>
              <h2 style={{ margin: '0 0 8px', font: `650 17px/1.35 ${sans}`, color: ink }}>{open.subject}</h2>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: muted }}>{open.body}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                {open.kind === 'approval' && !verdict ? (
                  <>
                    <Button variant="primary" size="sm" onClick={() => decide(open.id, 'approved')}>Approve</Button>
                    <Button variant="outline" size="sm" onClick={() => decide(open.id, 'rejected')}>Reject</Button>
                  </>
                ) : null}
                {verdict ? <Badge tone={verdict === 'approved' ? 'success' : 'neutral'} dot>{verdict === 'approved' ? 'You approved this' : 'You rejected this'}</Badge> : null}
                <Button variant="ghost" size="sm" onClick={() => go(channelRoute(findChannel(open.channel)!, 'inbox'))}>Open channel</Button>
              </div>
            </Panel>
          ) : null}
        </div>
      ) : (
        <EmptyState bordered icon="inbox" title="You are all caught up" body="New messages from your channels show up here." />
      )}
    </>
  );
}

const TASK_LEADS: Record<string, string> = {
  mine: 'Your open tasks, the most urgent first.',
  team: 'What the rest of the team has open.',
  completed: 'Tasks finished this week.',
};

function TasksView({ headingRef, route, tasks, setTasks }: PageProps) {
  const view = route.view ?? 'mine';
  const [draft, setDraft] = React.useState('');
  const { toast } = useToast();
  const list = tasks.filter((t) => (view === 'completed' ? t.done : !t.done && (view === 'mine' ? t.owner === ME : t.owner !== ME)));
  const toggle = (t: Task, done: boolean) => {
    setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, done } : x)));
    if (done) toast({ tone: 'truth', title: 'Task completed', description: t.title, action: { label: 'Undo', onClick: () => setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, done: false } : x))) } });
  };
  const add = (e?: React.FormEvent) => {
    e?.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setTasks((all) => [{ id: `t${Date.now()}`, title, owner: ME, due: 'This week', done: false }, ...all]);
    setDraft('');
  };
  return (
    <>
      <PageHeader headingRef={headingRef} title={VIEWS.tasks.find((v) => v.key === view)?.label} lead={TASK_LEADS[view]} side={<Badge tone="outline">{list.length} {list.length === 1 ? 'task' : 'tasks'}</Badge>} />
      {view === 'mine' ? (
        <form onSubmit={add} style={{ display: 'flex', gap: 8, alignItems: 'flex-end', marginBottom: 16 }}>
          <TextField label="New task" value={draft} onChange={setDraft} placeholder="What needs doing?" style={{ flex: 1 }} />
          <Button variant="filled" disabled={!draft.trim()} onClick={() => add()}>Add task</Button>
        </form>
      ) : null}
      {list.length ? (
        <Panel pad={false}>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {list.map((t, i) => {
              const c = findChannel(t.channel);
              return (
                <li key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderTop: i ? `1px solid ${line}` : 'none', flexWrap: 'wrap' }}>
                  <div style={{ flex: '1 1 260px', minWidth: 0 }}>
                    <Checkbox checked={t.done} onChange={(on) => toggle(t, on)} label={<span style={{ textDecoration: t.done ? 'line-through' : 'none', color: t.done ? faint : ink }}>{t.title}</span>}
                      description={<>{t.owner === ME ? 'You' : t.owner}{c ? <> · <span style={{ fontFamily: mono }}>#{c.name}</span></> : null}</>} />
                  </div>
                  {!t.done ? <Badge tone={t.due === 'Today' ? 'warning' : 'neutral'} size="sm">{t.due}</Badge> : null}
                  <Avatar {...face(t.owner)} size="sm" />
                </li>
              );
            })}
          </ul>
        </Panel>
      ) : (
        <EmptyState bordered icon={view === 'completed' ? 'file' : 'check'} title={view === 'completed' ? 'Nothing finished yet' : 'No open tasks'} body={view === 'mine' ? 'Add one above, or enjoy the quiet.' : 'Tasks show up here as people add them.'} />
      )}
    </>
  );
}

type Theme = 'system' | 'light' | 'dark';

function SettingsView({ headingRef, route, theme, setTheme }: PageProps) {
  const view = route.view ?? 'profile';
  const { toast } = useToast();
  const [name, setName] = React.useState(ME);
  const [email, setEmail] = React.useState('ana@northwind.example');
  const [prefs, setPrefs] = React.useState({ review: true, mentions: true, digest: false });
  const save = () => toast({ tone: 'truth', title: 'Profile saved' });
  if (view === 'appearance') {
    return (
      <>
        <PageHeader headingRef={headingRef} title="Appearance" lead="Choose how the app looks on this device." />
        <Panel>
          <RadioGroup label="Theme" value={theme} onChange={(v) => setTheme(v as Theme)} options={[
            { value: 'system', label: 'Match the system', description: 'Follows your device setting.' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]} />
        </Panel>
      </>
    );
  }
  if (view === 'notifications') {
    return (
      <>
        <PageHeader headingRef={headingRef} title="Notifications" lead="Pick what reaches you outside the app." />
        <Panel>
          <div style={{ display: 'grid', gap: 16 }}>
            <Switch checked={prefs.review} onChange={(on) => setPrefs((p) => ({ ...p, review: on }))} label="Email me when an agent needs review" />
            <Switch checked={prefs.mentions} onChange={(on) => setPrefs((p) => ({ ...p, mentions: on }))} label="Email me when someone mentions me" />
            <Switch checked={prefs.digest} onChange={(on) => setPrefs((p) => ({ ...p, digest: on }))} label="Send a daily summary at 08:00" />
          </div>
        </Panel>
      </>
    );
  }
  return (
    <>
      <PageHeader headingRef={headingRef} title="Profile" lead="How you appear to people and agents in the workspace." />
      <Panel>
        <form onSubmit={(e) => { e.preventDefault(); save(); }} style={{ display: 'grid', gap: 16, maxWidth: 440 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar name={name || ME} src={PHOTOS[ME]} size="lg" status="online" />
            <div style={{ fontSize: 13, color: muted }}>Your initials stand in until you add a photo.</div>
          </div>
          <TextField label="Name" value={name} onChange={setName} required />
          <TextField label="Email" type="email" value={email} onChange={setEmail} required />
          <div><Button variant="primary" onClick={save}>Save changes</Button></div>
        </form>
      </Panel>
    </>
  );
}

function ProjectPage({ go, headingRef, route }: PageProps) {
  const project = findProject(route.project)!;
  const people = [...new Set(project.channels.flatMap((c) => c.people))];
  const { toast } = useToast();
  return (
    <>
      <PageHeader headingRef={headingRef} title={project.name} lead={project.about}
        side={<><AvatarGroup avatars={people.map(face)} size="sm" max={4} /><Button variant="outline" size="sm" onClick={() => toast({ title: 'Connect this to your API', description: 'New channel is where your create flow goes.' })}>New channel</Button></>} />
      <div className="pxs-grid2" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
        {project.channels.map((c) => (
          <button key={c.id} type="button" onClick={() => go({ area: route.area, project: project.id, channel: c.id })} className="pxs-card"
            style={{ display: 'grid', gap: 8, padding: 16, border: `1px solid ${line}`, borderRadius: 12, background: surface, color: ink, cursor: 'pointer', textAlign: 'left', font: `14px ${sans}` }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: muted }}><HashIcon size={16} /></span>
              <span style={{ font: `600 14px ${mono}`, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</span>
              <Badge tone={STATUS[c.status].tone} size="sm" dot>{STATUS[c.status].label}</Badge>
            </span>
            <span style={{ fontWeight: 600, lineHeight: 1.4 }}>{c.goal}</span>
            <span style={{ fontSize: 13, color: muted }}><span style={{ fontFamily: mono }}>{c.agent}</span> · {progressOf(c)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function ChannelPage({ headingRef, route }: PageProps) {
  const c = findChannel(route.channel)!;
  const [tab, setTab] = React.useState('plan');
  const [messages, setMessages] = React.useState<Message[]>(c.messages);
  const [draft, setDraft] = React.useState('');
  const status = STATUS[c.status];
  return (
    <>
      <PageHeader headingRef={headingRef} title={<span style={{ fontFamily: mono }}>#{c.name}</span>} lead={c.goal}
        side={<><Badge tone={status.tone} dot>{status.label}</Badge><AvatarGroup avatars={c.people.map(face)} size="sm" max={3} /></>} />
      <Tabs tabs={[{ value: 'plan', label: 'Plan' }, { value: 'messages', label: 'Messages', count: messages.length }, { value: 'details', label: 'Details' }]} value={tab} onChange={setTab} style={{ marginBottom: 16 }} />
      {tab === 'plan' ? (
        <div style={{ display: 'grid', gap: 16, maxWidth: 760 }}>
          <Plan channel={c} />
          <div style={{ display: 'flex', gap: 10, padding: 14, border: `1px solid ${line}`, borderRadius: 12, background: surfaceAlt }}>
            <span style={{ color: muted, flexShrink: 0, marginTop: 1 }}><AgentIcon size={18} animation="intent" /></span>
            <div style={{ minWidth: 0 }}>
              <div style={{ font: `600 13px ${mono}`, color: ink }}>{c.agent}</div>
              <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.55, color: muted }}>{c.note}</p>
            </div>
          </div>
        </div>
      ) : null}
      {tab === 'messages' ? (
        <div style={{ display: 'grid', gap: 12, maxWidth: 760 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', gap: 10 }}>
              <Avatar {...face(m.who)} size="sm" />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13 }}><Who name={m.who} agent={m.agent} /> <span style={{ font: `500 12px ${mono}`, color: faint }}>{m.at}</span></div>
                <p style={{ margin: '2px 0 0', fontSize: 14, lineHeight: 1.55, color: muted }}>{m.text}</p>
              </div>
            </div>
          ))}
          <PromptInput
            value={draft}
            onChange={setDraft}
            onSubmit={(s) => { const text = s.text.trim(); if (text) { setMessages((all) => [...all, { who: ME, text, at: 'now' }]); setDraft(''); } }}
            placeholder={`Message #${c.name}`}
            label={`Message #${c.name}`}
            showPlusMenu={false}
            showModelSelector={false}
            allowFiles={false}
            rows={2}
            hint="Enter to send · Shift+Enter for a new line"
          />
        </div>
      ) : null}
      {tab === 'details' ? (
        <Panel>
          <dl className="pxs-grid2" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16, margin: 0 }}>
            {[
              ['Project', c.project.name],
              ['Agent', <span key="a" style={{ fontFamily: mono }}>{c.agent}</span>],
              ['Model', <span key="m" style={{ fontFamily: mono }}>{c.model}</span>],
              ['Started', <span key="s" style={{ fontFamily: mono }}>{c.started}</span>],
              ['People', c.people.join(', ')],
            ].map(([k, v]) => (
              <div key={String(k)}>
                <dt style={{ fontSize: 12, color: faint }}>{k}</dt>
                <dd style={{ margin: '4px 0 0', fontSize: 14, color: ink }}>{v}</dd>
              </div>
            ))}
          </dl>
          <div style={{ borderTop: `1px solid ${line}`, marginTop: 16, paddingTop: 16 }}>
            <UsageMeter label="Tool calls today" used={c.calls} limit={500} note={`${500 - c.calls} left today`} />
          </div>
        </Panel>
      ) : null}
    </>
  );
}

// --- app -----------------------------------------------------------------------
function StarterApp() {
  const [route, setRoute] = React.useState<Route>(HOME);
  const [inbox, setInbox] = React.useState(INBOX);
  const [tasks, setTasks] = React.useState(TASKS);
  const [decided, setDecided] = React.useState<Record<string, 'approved' | 'rejected'>>({});
  const [theme, setTheme] = React.useState<Theme>('system');
  const [workspaceId, setWorkspaceId] = React.useState(WORKSPACES[0].id);
  const workspace = WORKSPACES.find((w) => w.id === workspaceId) ?? WORKSPACES[0];
  const [drawer, setNavOpen] = React.useState(false);
  const mobile = useMedia('(max-width: 767px)');
  // The drawer only exists on narrow screens; widening the window closes it.
  const navOpen = mobile && drawer;
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const menuRef = React.useRef<HTMLButtonElement>(null);
  const navRef = React.useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = React.useState(0);
  const { toast } = useToast();

  // The URL hash is the source of truth, so links, refresh and Back all work.
  React.useEffect(() => {
    const sync = () => setRoute(parseRoute(window.location.hash));
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const go = React.useCallback((r: Route) => {
    const hash = formatRoute(r);
    if (window.location.hash !== hash) {
      // Embedded in another page (an iframe), replace instead of push so the
      // host page's Back button isn't filled with this app's history.
      try {
        if (window.self !== window.top) window.history.replaceState(null, '', hash);
        else window.history.pushState(null, '', hash);
      } catch {
        // Some sandboxed frames refuse history changes; the app still works without the URL.
      }
    }
    setArrived((n) => n + 1);
    setRoute(r);
    setNavOpen(false);
  }, []);

  // After a navigation, move focus to the new page's heading for keyboard and
  // screen reader users.
  React.useEffect(() => {
    if (!arrived) return;
    headingRef.current?.focus({ preventScroll: true });
    document.getElementById('pxs-content')?.scrollTo({ top: 0 });
  }, [arrived]);

  // The drawer closes on Escape and gives focus back to the menu button.
  React.useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setNavOpen(false); menuRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    navRef.current?.querySelector<HTMLElement>('button, a')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen]);

  const decide = (id: string, verdict: 'approved' | 'rejected') => {
    setDecided((d) => ({ ...d, [id]: verdict }));
    const item = inbox.find((m) => m.id === id);
    toast({
      tone: verdict === 'approved' ? 'truth' : 'info',
      title: verdict === 'approved' ? 'Approved' : 'Rejected',
      description: item?.subject,
      action: { label: 'Undo', onClick: () => setDecided((d) => { const { [id]: _gone, ...rest } = d; return rest; }) },
    });
  };

  const reviewCount = CHANNELS.filter((c) => c.status === 'review').length;
  const unread = inbox.some((m) => m.unread);
  const openTasks = tasks.filter((t) => t.owner === ME && !t.done).length;

  const areas: NavRailItem[] = [
    { key: 'home', label: 'Home', icon: <HouseIcon size={20} animation="intent" /> },
    { key: 'agents', label: 'Agents', icon: <AgentIcon size={20} animation="intent" />, badge: reviewCount || undefined },
    { key: 'inbox', label: 'Inbox', icon: <InboxIcon size={20} animation="intent" />, badge: unread || undefined },
    { key: 'tasks', label: 'Tasks', icon: <ListTodoIcon size={20} /> },
  ];
  const footerAreas: NavRailItem[] = [{ key: 'settings', label: 'Settings', icon: <SettingsIcon size={20} animation="intent" /> }];

  // Live counts on the views.
  const views = VIEWS[route.area].map((v) => {
    const n =
      route.area === 'agents' ? CHANNELS.filter((c) => c.status === v.key).length
        : route.area === 'inbox' ? inbox.filter((m) => m.unread && (v.key === 'all' || (v.key === 'mentions' ? m.kind === 'mention' : m.kind === 'approval'))).length
          : route.area === 'tasks' && v.key === 'mine' ? openTasks
            : 0;
    return n ? { ...v, badge: n } : v;
  });

  const tree: TreeItem[] = PROJECTS.map((p) => ({
    id: `p:${p.id}`,
    label: p.name,
    icon: <FolderIcon size={16} />,
    // A project opens its own page; its chevron still folds the channels away.
    selectable: true,
    defaultExpanded: true,
    children: p.channels.map((c) => ({
      id: `c:${c.id}`,
      label: c.name,
      icon: <HashIcon size={16} />,
      unread: c.status === 'review',
    })),
  }));
  const selectedTreeId = route.channel ? `c:${route.channel}` : route.project ? `p:${route.project}` : null;
  const onTree = (id: string) => {
    const [kind, key] = id.split(':');
    if (kind === 'p') go({ area: route.area, project: key });
    else { const c = findChannel(key); if (c) go(channelRoute(c, route.area)); }
  };

  const project = findProject(route.project);
  const channel = findChannel(route.channel);
  const crumbs: BreadcrumbItem[] = [{ label: workspace.name, onClick: () => go(HOME) }];
  if (project) {
    crumbs.push({ label: project.name, ...(channel ? { onClick: () => go({ area: route.area, project: project.id }) } : {}) });
    if (channel) crumbs.push({ label: `#${channel.name}`, mono: true });
  } else {
    crumbs.push({ label: AREA_LABEL[route.area], onClick: () => go(firstView(route.area)) });
    crumbs.push({ label: VIEWS[route.area].find((v) => v.key === route.view)?.label ?? '' });
  }

  // The breadcrumb is left off Home, where you already are at the top.
  const showCrumbs = !(route.area === 'home' && route.view === 'overview' && !project);

  // Everything the global search finds: every view, project, channel and open task.
  const searchItems: GlobalSearchItem[] = [
    ...AREA_KEYS.flatMap((area) => VIEWS[area].map((v) => ({
      id: `v:${area}:${v.key}`, label: `${AREA_LABEL[area]}: ${String(v.label)}`, group: 'Pages', icon: v.icon,
      onSelect: () => go({ area, view: v.key }),
    }))),
    ...PROJECTS.map((p) => ({
      id: `p:${p.id}`, label: p.name, description: `${p.channels.length} channels`, group: 'Projects', icon: <FolderIcon size={16} />,
      onSelect: () => go({ area: route.area === 'settings' ? 'agents' : route.area, project: p.id }),
    })),
    ...CHANNELS.map((c) => ({
      id: `c:${c.id}`, label: `#${c.name}`, mono: true, description: `${c.project.name} · ${c.goal}`, group: 'Channels', icon: <HashIcon size={16} />,
      keywords: [c.agent, c.model, STATUS[c.status].label],
      onSelect: () => go(channelRoute(c, route.area === 'settings' ? 'agents' : route.area)),
    })),
    ...tasks.filter((t) => !t.done).map((t) => ({
      id: `t:${t.id}`, label: t.title, description: `${t.owner === ME ? 'You' : t.owner} · due ${t.due}`, group: 'Tasks', icon: <ListTodoIcon size={16} />,
      keywords: [t.owner],
      onSelect: () => go({ area: 'tasks', view: t.owner === ME ? 'mine' : 'team' }),
    })),
  ];

  const props: PageProps = { go, headingRef, inbox, setInbox, tasks, setTasks, decided, decide, theme, setTheme, route, workspace };
  let page: React.ReactNode;
  if (channel) page = <ChannelPage key={channel.id} {...props} />;
  else if (project) page = <ProjectPage {...props} />;
  else if (route.area === 'home') page = route.view === 'activity' ? <HomeActivity {...props} /> : <HomeOverview {...props} />;
  else if (route.area === 'agents') page = <AgentsView {...props} />;
  else if (route.area === 'inbox') page = <InboxView key={route.view} {...props} />;
  else if (route.area === 'tasks') page = <TasksView {...props} />;
  else page = <SettingsView {...props} />;

  const drawerHidden = mobile && !navOpen;

  return (
    <div className="pxs" data-theme={theme === 'system' ? undefined : theme} data-nav-open={navOpen || undefined}
      style={{ position: 'relative', display: 'flex', height: 'calc(100dvh - 3.5rem)', minHeight: 560, overflow: 'hidden', background: 'var(--bg, #ffffff)', color: ink, font: `14px ${sans}` }}>
      <div ref={navRef} className="pxs-nav" inert={drawerHidden || undefined} aria-hidden={drawerHidden || undefined}
        style={{ display: 'flex', flexShrink: 0, background: 'var(--bg, #ffffff)', borderRight: `1px solid ${line}` }}>
        <SecondaryNav
          rail={{
            items: areas,
            footerItems: footerAreas,
            activeKey: route.area,
            onNavigate: (key) => go(firstView(key as AreaKey)),
            label: 'Areas',
            header: (
              <WorkspaceSwitcher compact workspaces={WORKSPACES} value={workspace.id}
                onChange={(id, ws) => { setWorkspaceId(id); toast({ title: `Switched to ${ws.name}`, description: 'The demo data is the same in every workspace.' }); }}
                onCreate={() => toast({ title: 'Connect this to your API', description: 'Create workspace is where your sign-up flow goes.' })}
                actions={[{ id: 'invite', label: 'Invite people', icon: <UserPlusIcon size={16} />, onSelect: () => toast({ title: 'Connect this to your API', description: 'Invite is where your invite flow goes.' }) }]} />
            ),
            footer: <Avatar name={ME} src={PHOTOS[ME]} size="sm" status="online" title={ME} />,
          }}
          title={AREA_LABEL[route.area]}
          subtitle={`${workspace.name} workspace`}
          items={views}
          activeKey={route.project ? null : route.view ?? null}
          onNavigate={(key) => go({ area: route.area, view: key })}
          width={248}
          actions={mobile ? [{ id: 'close', label: 'Close menu', icon: <XIcon size={18} />, onSelect: () => { setNavOpen(false); menuRef.current?.focus(); } }] : undefined}
        >
          {route.area === 'settings' ? null : (
            <div style={{ padding: '4px 8px 8px' }}>
              <div style={{ font: `600 11px ${sans}`, color: faint, padding: '10px 8px 4px' }}>Projects</div>
              <Tree items={tree} size="sm" label="Projects and channels" selectedId={selectedTreeId} onSelect={onTree} />
            </div>
          )}
        </SecondaryNav>
      </div>
      <div className="pxs-scrim" aria-hidden onClick={() => setNavOpen(false)} />

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <header style={{ borderBottom: `1px solid ${line}` }}>
          {/* The header row shares the content's column, so the breadcrumb lines up with the page below it. */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 1080, minHeight: 56, margin: '0 auto', padding: '8px clamp(16px, 3vw, 28px)', boxSizing: 'border-box' }}>
          <button ref={menuRef} type="button" className="pxs-menu" aria-label="Open menu" aria-expanded={navOpen} onClick={() => setNavOpen(true)}
            style={{ display: 'none', placeItems: 'center', width: 36, height: 36, marginLeft: -8, borderRadius: 8, border: 'none', background: 'transparent', color: ink, cursor: 'pointer' }}>
            <MenuIcon size={20} />
          </button>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center' }}>
            {showCrumbs ? <Breadcrumb size="sm" items={crumbs} maxItems={mobile ? 2 : undefined} /> : null}
          </div>
          <GlobalSearch items={searchItems} variant={mobile ? 'icon' : 'field'} width={260} placeholder="Search pages, projects, channels"
            label="Search the workspace" recent={['c:month-end-close', 'c:invoice-exceptions', 'v:inbox:approvals']} recentLabel="Recent" />
          </div>
        </header>
        <main id="pxs-content" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          <div key={routeKey(route)} className="pxs-page" style={{ maxWidth: 1080, margin: '0 auto', padding: 'clamp(16px, 3vw, 28px)' }}>
            {page}
          </div>
        </main>
      </div>

      <style>{`
        .pxs-row:hover, .pxs-card:hover { background: var(--surface-alt, #fafaf9) !important; }
        .pxs-chip:hover { color: var(--fg1, #1c1917) !important; border-color: var(--fg3, #78716c) !important; }
        .pxs-ask:has(textarea:focus-visible) { box-shadow: 0 0 0 2px var(--focus-ring, #2563eb); }
        .pxs-row:focus-visible, .pxs-card:focus-visible, .pxs-link:focus-visible, .pxs-menu:focus-visible, .pxs-chip:focus-visible, .pxs-icon-btn:focus-visible { outline: 2px solid var(--focus-ring, #2563eb); outline-offset: -2px; }
        .pxs-link:hover { color: var(--fg1, #1c1917) !important; text-decoration: underline; }
        .pxs-scrim { display: none; }
        @media (max-width: 1023px) {
          .pxs-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .pxs-split { grid-template-columns: minmax(0, 1fr) !important; }
        }
        @media (max-width: 767px) {
          .pxs-menu { display: grid !important; }
          .pxs-nav { position: absolute; inset: 0 auto 0 0; z-index: 20; max-width: calc(100% - 48px); transform: translateX(-100%); visibility: hidden; transition: transform 0.2s ease, visibility 0s linear 0.2s; box-shadow: var(--shadow-lg, 0 10px 30px rgb(0 0 0 / 0.18)); }
          .pxs[data-nav-open] .pxs-nav { transform: none; visibility: visible; transition: transform 0.2s ease; }
          .pxs[data-nav-open] .pxs-scrim { display: block; position: absolute; inset: 0; z-index: 10; background: rgb(0 0 0 / 0.4); }
          .pxs-grid2 { grid-template-columns: minmax(0, 1fr) !important; }
        }
        @media (max-width: 479px) {
          .pxs-metrics { grid-template-columns: minmax(0, 1fr) !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pxs-nav { transition: none !important; }
        }
      `}</style>
    </div>
  );
}

export default function StarterPage() {
  return (
    <ThemedShell>
      <ToastProvider placement="bottom-right">
        <StarterApp />
      </ToastProvider>
    </ThemedShell>
  );
}
