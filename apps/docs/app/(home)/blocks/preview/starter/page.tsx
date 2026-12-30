'use client';
import { ThemedShell } from '@/components/ThemedShell';
import * as React from 'react';
import '@pix-ui/css/themes.css';
import {
  ActionForm,
  ActivityFeed,
  AutonomySetting,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Checkbox,
  Conversation,
  CopyButton,
  DataTable,
  Dialog,
  Divider,
  EmptyState,
  ExecutionSteps,
  FeaturedIcon,
  FormActions,
  GlobalSearch,
  Illustration,
  LineChart,
  Menu,
  MetricCard,
  ModelSelector,
  PromptInput,
  QRCode,
  RadioGroup,
  SecondaryNav,
  Select,
  Slider,
  SocialButton,
  Stepper,
  Switch,
  Tabs,
  TagsInput,
  Textarea,
  TextField,
  ToastProvider,
  toggleReaction,
  Tree,
  UsageMeter,
  useToast,
  VerificationCodeInput,
  Walkthrough,
  WorkspaceSwitcher,
  type ActionValues,
  type ActivityFeedItem,
  type AutonomyLevel,
  type AvatarProps,
  type BadgeProps,
  type BreadcrumbItem,
  type ConversationMessage,
  type ConversationReaction,
  type ConversationReply,
  type ExecutionStep,
  type GlobalSearchItem,
  type IllustrationName,
  type MenuItem,
  type ModelOption,
  type NavRailItem,
  type SecondaryNavItem,
  type TreeItem,
  type WalkthroughStep,
  type Workspace,
} from '@pix-ui/react';
import {
  AgentIcon,
  ApprovalGateIcon,
  AtSignIcon,
  BellIcon,
  ChartColumnIcon,
  CircleCheckIcon,
  FolderIcon,
  HashIcon,
  HouseIcon,
  InboxIcon,
  KeyIcon,
  ListChecksIcon,
  ListTodoIcon,
  LockIcon,
  MailIcon,
  MenuIcon,
  MicIcon,
  MonitorIcon,
  SendIcon,
  PaletteIcon,
  RefreshCwIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SlidersHorizontalIcon,
  SmartphoneIcon,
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
// button. Settings > Appearance switches light, dark or the system theme, and
// the accent and gray colors. In a channel you can reply to a message or to one
// line of it, react, and turn it into a task. Where an agent needs a person, its
// draft is a form you can change and send, in the channel or in the inbox. A
// walkthrough shows new people around after set-up.
//
// Around the app are the pages every product needs: sign in (#/sign-in), a code
// by email, two-step sign-in, sign up, verify, set up a workspace, accept an
// invite and reset a password, plus not found and no access. Sign out in the
// account menu to walk through them.
//
// To make it yours: rename the areas in AREA_LABEL and VIEWS, swap the demo data
// in PROJECTS, INBOX, TASKS and ACTIVITY for your own, connect your auth provider
// in `auth`, and replace each page component with the screens your product needs.
// Everything is a PIX component styled with PIX tokens, so it follows your theme.

const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';
const sans = 'var(--font-sans, ui-sans-serif, system-ui)';
const ink = 'var(--fg1, #1c1917)';
const muted = 'var(--fg2, #52525b)';
const faint = 'var(--fg3, #6f6f7a)';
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
type Message = { id: string; who: string; text: string; at: string; agent?: boolean; replyTo?: ConversationReply; reactions?: ConversationReaction[]; /** The approval this turn asks for, as a form in the thread. */ asks?: string };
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
          { id: 'c1', who: 'Kenji Mori', text: 'Can you hold the Dublin accruals until the late invoices land?', at: '09:14' },
          { id: 'c2', who: 'Ledger', text: 'Holding them. I will book the other three entities first and come back to Dublin at 11:00.', at: '09:14', agent: true,
            replyTo: { id: 'c1', author: 'Kenji Mori', text: 'Can you hold the Dublin accruals until the late invoices land?' }, reactions: [{ emoji: '👍', by: ['Kenji Mori'] }] },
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
          { id: 'e1', who: 'Matcher', text: '**52 of 61** exceptions now match a purchase order. Releasing them needs your approval.\n\nThe other 9 need a supplier to answer:\n\n- 5 have a different quantity on the invoice.\n- 3 have no purchase order number.\n- 1 was billed twice.', at: '09:31', agent: true },
          { id: 'e2', who: 'Sam Okafor', text: 'I know that supplier. I will call them about it.', at: '09:36',
            replyTo: { id: 'e1', author: 'Matcher', text: '1 was billed twice.', part: 4 }, reactions: [{ emoji: '✅', by: ['Kenji Mori'] }] },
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
        goal: 'Refund the duplicate charges from Dec 14', started: '07:15',
        steps: [
          { label: 'Find duplicate charges', detail: '17 found', ms: 0 },
          { label: 'Refund each through the payments API', detail: '17 refunded', ms: 0 },
          { label: 'Reply to the affected tickets', detail: '17 replies', ms: 0 },
        ],
        at: 3,
        note: 'All 17 customers were refunded and told. Nothing is waiting.',
        people: ['Lea Park'], calls: 96,
        messages: [
          { id: 'r1', who: 'Concierge', text: 'All 17 duplicate charges are refunded and each customer has a reply.', at: '08:02', agent: true, reactions: [{ emoji: '🎉', by: ['Lea Park'] }] },
          { id: 'r2', who: 'Lea Park', text: 'Thanks. Closing the incident.', at: '08:10' },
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
          { id: 's1', who: 'Concierge', text: 'I stopped before sending. The macro for late deliveries offers a refund above the $50 limit.', at: '10:41', agent: true },
          { id: 's2', who: 'Concierge', text: 'Late delivery macro', at: '10:41', agent: true, asks: 'm3' },
        ],
      },
    ],
  },
];

const CHANNELS = PROJECTS.flatMap((p) => p.channels.map((c) => ({ ...c, project: p })));
type ChannelWithProject = (typeof CHANNELS)[number];
type Chats = Record<string, Message[]>;

/** What Concierge wants to send. `MacroForm` shows it in the channel and in the inbox, and keeps your changes apart from this draft. */
const MACRO_ID = 'm3';
const MACRO: ActionValues = {
  to: 'Lea Park and Tom Becker',
  refund: 75,
  body: `Hi {first name},

Your order is late, and that is on us. We have refunded part of it to your card, and you will see it in 3 to 5 days.

The parcel is still on its way. You don’t need to do anything.

Northwind support`,
};
const CHATS: Chats = Object.fromEntries(CHANNELS.map((c) => [c.id, c.messages]));
/** Channels the person can see but not open. They lead to the no access page. */
const LOCKED = [{ id: 'payroll', name: 'payroll', project: 'finance', owner: 'Kenji Mori', reason: 'The payroll agent reads salaries, so only people its owner chose can open it.' }];
const findLocked = (id?: string) => LOCKED.find((c) => c.id === id);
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
  { id: 'm3', kind: 'approval', from: 'Concierge', agent: true, subject: 'Late delivery macro is outside policy', body: 'The macro for late deliveries offers a refund above the $50 limit. Change it and send it, or dismiss it and Concierge will redraft it within policy.', at: '10:41', channel: 'escalations', unread: true },
  { id: 'm4', kind: 'update', from: 'Concierge', agent: true, subject: 'Duplicate charges refunded', body: 'All 17 duplicate charges from Dec 14 are refunded and every customer has a reply.', at: '08:02', channel: 'refunds', unread: false },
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

const ACTIVITY: { at: string; who: string; agent?: boolean; text: string; channel: string; tone?: ActivityFeedItem['tone'] }[] = [
  { at: '10:41', who: 'Concierge', agent: true, text: 'stopped before sending a macro that failed the refund policy check', channel: 'escalations', tone: 'fault' },
  { at: '09:31', who: 'Matcher', agent: true, text: 'matched 52 of 61 invoice exceptions and asked for approval', channel: 'invoice-exceptions' },
  { at: '09:16', who: 'Kenji Mori', text: 'asked to hold the Dublin accruals', channel: 'month-end-close' },
  { at: '09:02', who: 'Ledger', agent: true, text: 'started the November close for 4 EU entities', channel: 'month-end-close' },
  { at: '08:10', who: 'Lea Park', text: 'closed the duplicate charge incident', channel: 'refunds' },
  { at: '08:02', who: 'Concierge', agent: true, text: 'refunded 17 duplicate charges and replied to each ticket', channel: 'refunds', tone: 'truth' },
];

// --- navigation ------------------------------------------------------------
type AreaKey = 'home' | 'agents' | 'inbox' | 'tasks' | 'settings';

const VIEWS: Record<AreaKey, SecondaryNavItem[]> = {
  home: [
    { key: 'overview', label: 'Overview', icon: <HouseIcon size={18} animation="intent" /> },
    { key: 'activity', label: 'Activity', icon: <TraceIcon size={18} animation="intent" /> },
  ],
  agents: [
    { key: 'running', label: 'Running', icon: <RefreshCwIcon size={18} animation="intent" /> },
    { key: 'review', label: 'Needs review', icon: <ApprovalGateIcon size={18} animation="intent" />, tag: 'AI' },
    { key: 'done', label: 'Done', icon: <CircleCheckIcon size={18} animation="intent" /> },
  ],
  inbox: [
    { key: 'all', label: 'All', icon: <InboxIcon size={18} animation="intent" /> },
    { key: 'mentions', label: 'Mentions', icon: <AtSignIcon size={18} animation="intent" /> },
    { key: 'approvals', label: 'Approvals', icon: <ApprovalGateIcon size={18} animation="intent" /> },
  ],
  tasks: [
    { key: 'mine', label: 'My tasks', icon: <ListTodoIcon size={18} animation="intent" /> },
    { key: 'team', label: 'Team', icon: <UsersIcon size={18} animation="intent" /> },
    { key: 'completed', label: 'Completed', icon: <ListChecksIcon size={18} animation="intent" /> },
  ],
  settings: [
    { key: 'profile', label: 'Profile', icon: <UserIcon size={18} animation="intent" /> },
    { key: 'security', label: 'Security', icon: <ShieldCheckIcon size={18} animation="intent" /> },
    { key: 'appearance', label: 'Appearance', icon: <PaletteIcon size={18} animation="intent" /> },
    { key: 'notifications', label: 'Notifications', icon: <BellIcon size={18} animation="intent" /> },
    { heading: true, label: 'Workspace' },
    { key: 'team', label: 'Team', icon: <UsersIcon size={18} animation="intent" /> },
    { key: 'ai', label: 'AI and data', icon: <SlidersHorizontalIcon size={18} animation="intent" /> },
    { key: 'usage', label: 'Usage', icon: <ChartColumnIcon size={18} animation="intent" /> },
  ],
};

const AREA_LABEL: Record<AreaKey, string> = { home: 'Home', agents: 'Agents', inbox: 'Inbox', tasks: 'Tasks', settings: 'Settings' };
const AREA_KEYS = Object.keys(AREA_LABEL) as AreaKey[];

/** The pages around the app. They fill the window, without the sidebar. */
const ACCOUNT_PAGES = {
  'sign-in': 'Sign in',
  'sign-in-code': 'Sign in with a code',
  'two-step': 'Two-step sign-in',
  'sign-up': 'Sign up',
  'verify-email': 'Verify your email',
  'set-up': 'Set up a workspace',
  invite: 'Accept an invite',
  'forgot-password': 'Forgot password',
  'reset-password': 'Choose a new password',
};
type AccountPage = keyof typeof ACCOUNT_PAGES;
const isAccountPage = (key: string): key is AccountPage => Object.hasOwn(ACCOUNT_PAGES, key);

/** Where you are in the app: an area and one of its views, or a project or channel from the Tree. */
type AppRoute = {
  page?: undefined;
  area: AreaKey;
  view?: string;
  project?: string;
  channel?: string;
  /** A channel the person can't open. */
  locked?: string;
  /** The address, when nothing lives there. */
  missing?: string;
};
/** A place in the app, or one of the account pages around it. */
type Route = AppRoute | { page: AccountPage };
const HOME: AppRoute = { area: 'home', view: 'overview' };
const firstView = (area: AreaKey): AppRoute => ({ area, view: VIEWS[area].find((v) => v.key)!.key });

function formatRoute(r: Route) {
  if (r.page) return `#/${r.page}`;
  if (r.missing) return r.missing;
  if (r.locked) return `#/${r.area}/p/${r.project}/${r.locked}`;
  if (r.channel) return `#/${r.area}/p/${r.project}/${r.channel}`;
  if (r.project) return `#/${r.area}/p/${r.project}`;
  return `#/${r.area}/${r.view}`;
}

function parseRoute(hash: string): Route {
  const [area, a, b, c] = hash.replace(/^#\/?/, '').split('/');
  if (!area) return HOME;
  if (isAccountPage(area)) return { page: area };
  const missing: Route = { area: 'home', missing: hash };
  if (!AREA_KEYS.includes(area as AreaKey)) return missing;
  const key = area as AreaKey;
  if (!a) return firstView(key);
  if (a === 'p') {
    const project = findProject(b);
    if (!project) return missing;
    if (!c) return { area: key, project: b };
    if (findLocked(c)?.project === b) return { area: key, project: b, locked: c };
    return project.channels.some((ch) => ch.id === c) ? { area: key, project: b, channel: c } : missing;
  }
  return VIEWS[key].some((v) => v.key === a) ? { area: key, view: a } : missing;
}

const routeKey = (r: Route) => formatRoute(r);

// --- small pieces ------------------------------------------------------------
const pause = (ms = 500) => new Promise<void>((done) => setTimeout(done, ms));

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
        <h1 ref={headingRef} tabIndex={-1} style={{ margin: 0, font: `600 24px/1.3 ${sans}`, color: ink, outline: 'none' }}>{title}</h1>
        {lead ? <p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.55, color: muted }}>{lead}</p> : null}
      </div>
      {side ? <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>{side}</div> : null}
    </div>
  );
}

function Panel({ id, title, action, children, pad = true }: { id?: string; title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; pad?: boolean }) {
  return (
    <section id={id} style={{ border: `1px solid ${line}`, borderRadius: 'var(--radius-card)', background: surface, minWidth: 0, overflow: 'hidden' }}>
      {title ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: pad ? '14px 16px 0' : '12px 16px' }}>
          <h2 style={{ margin: 0, font: `600 14px ${sans}`, color: ink }}>{title}</h2>
          {action}
        </div>
      ) : null}
      <div style={pad ? { padding: 16 } : undefined}>{children}</div>
    </section>
  );
}

/** A page with nothing on it: a line drawing that moves on hover, what it means and what happens next. */
function Blank({ scene, title, body, action }: { scene: IllustrationName; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="pix-illustration-trigger" style={{ display: 'grid', justifyItems: 'center', gap: 6, padding: '32px 16px 40px', textAlign: 'center' }}>
      <Illustration name={scene} size={170} />
      <h2 style={{ margin: '8px 0 0', font: `600 16px/1.4 ${sans}`, color: ink }}>{title}</h2>
      <p style={{ margin: 0, maxWidth: 360, fontSize: 14, lineHeight: 1.55, color: muted }}>{body}</p>
      {action ? <div style={{ marginTop: 10 }}>{action}</div> : null}
    </div>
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

function Plan({ channel, title = 'Plan', bare }: { channel: Channel; title?: string; bare?: boolean }) {
  const steps = usePlan(channel);
  return <ExecutionSteps title={title} meta={`started ${channel.started}`} label={`${channel.agent} plan`} steps={steps} bare={bare} />;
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
      text: 'One job stopped: in #escalations, Concierge drafted a late-delivery macro that offers a refund above the $50 limit, so it stopped before sending. Change it and send it, or dismiss it and Concierge redrafts it within policy.',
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
    <section id="pxs-ask-bar" aria-label="Ask your workspace" style={{ marginBottom: 16 }}>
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
          style={{ flex: 1, minWidth: 0, minHeight: 36, maxHeight: 140, resize: 'none', border: 0, outline: 'none', background: 'transparent', padding: '8px 0', font: `400 16px/1.35 ${sans}`, color: ink, fieldSizing: 'content' } as React.CSSProperties} />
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
  /** Messages by channel. They outlive the page, so a reply is still there when you come back. */
  chats: Chats;
  setChats: React.Dispatch<React.SetStateAction<Chats>>;
  decided: Record<string, 'approved' | 'rejected'>;
  decide: (id: string, verdict: 'approved' | 'rejected') => void;
  /** Concierge's draft, with your changes once you have sent it. */
  macro: ActionValues;
  /** Sends or dismisses the draft, or takes that back, and has Concierge answer in the channel. */
  settleMacro: (verdict: 'approved' | 'rejected' | null, values?: ActionValues) => void;
  /** Opens Home and shows a new person around it. */
  showAround: () => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  look: Look;
  setLook: (look: Look) => void;
  route: AppRoute;
  workspace: Workspace;
  me: Me;
  setMe: (me: Me) => void;
  twoStep: boolean;
  setTwoStep: (on: boolean) => void;
  members: Member[];
  setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
  inviting: boolean;
  setInviting: (open: boolean) => void;
  /** Opens Team with the invite dialog. */
  invite: () => void;
  ai: typeof AI_DEFAULTS;
  setAi: (ai: typeof AI_DEFAULTS) => void;
  /** Opens the global search. */
  search: () => void;
};

const channelRoute = (c: ChannelWithProject, area: AreaKey): AppRoute => ({ area, project: c.project.id, channel: c.id });

function HomeOverview({ go, headingRef, inbox, tasks, decided, workspace, me, invite, showAround }: PageProps) {
  const [tipOpen, setTipOpen] = React.useState(true);
  const running = CHANNELS.filter((c) => c.status === 'running');
  const waiting = inbox.filter((m) => m.kind === 'approval' && !decided[m.id]);
  const mine = tasks.filter((t) => t.owner === ME && !t.done);
  const calls = CHANNELS.reduce((n, c) => n + c.calls, 0);
  return (
    <>
      <PageHeader headingRef={headingRef} title={`Good morning, ${me.name.split(' ')[0]}`} lead={`Here is what your agents did in ${workspace.name} today, and what is waiting on you.`}
        side={<AvatarGroup avatars={[ME, ...TEAM.map((t) => t.name)].map(face)} size="sm" max={5} />} />
      <AskBar go={go} inbox={inbox} tasks={tasks} decided={decided} />
      {tipOpen ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start', padding: 14, marginBottom: 16, border: `1px solid ${line}`, borderRadius: 'var(--radius-card)', background: surfaceAlt }}>
          <span style={{ color: muted, marginTop: 2 }}><SparklesIcon size={18} animation="intent" /></span>
          <div style={{ flex: '1 1 240px', minWidth: 0, fontSize: 14, lineHeight: 1.55, color: muted }}>
            <strong style={{ color: ink }}>This is a starter.</strong> Rename the areas, swap the demo data for your own and replace each page with your screens. The navigation, the breadcrumb and the URL already work, and so do <PageLink go={go} to={{ page: 'sign-in' }}>sign in</PageLink>, <PageLink go={go} to={{ page: 'sign-up' }}>sign up</PageLink> and the <PageLink go={go} to={{ page: 'set-up' }}>first run</PageLink>.
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4, marginLeft: 'auto' }}>
            <Button variant="outline" size="sm" onClick={showAround}>Show me around</Button>
            <Button variant="ghost" size="sm" onClick={() => setTipOpen(false)}>Dismiss</Button>
          </div>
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
          <Panel id="pxs-waiting" title="Waiting on you" pad={false} action={<Button variant="ghost" size="sm" onClick={() => go({ area: 'inbox', view: 'approvals' })}>Open inbox</Button>}>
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
              <Plan channel={c} title={c.goal} bare />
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
          <Panel title="Your team" pad={false} action={<Button variant="ghost" size="sm" onClick={invite}>Invite</Button>}>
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
      <Panel>
        <ActivityFeed label="Today" onSelect={(item) => go(channelRoute(findChannel(ACTIVITY[Number(item.id)].channel)!, 'home'))}
          items={ACTIVITY.map((a, i) => ({
            id: String(i), actor: a.who, agent: a.agent, avatar: PHOTOS[a.who], action: `${a.text} in`,
            target: <span style={{ fontFamily: mono, fontSize: 13 }}>#{a.channel}</span>, time: a.at, tone: a.tone,
          }))} />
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
              style={{ display: 'grid', gap: 10, padding: 16, border: `1px solid ${line}`, borderRadius: 'var(--radius-card)', background: surface, color: ink, cursor: 'pointer', textAlign: 'left', font: `14px ${sans}` }}>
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
        <Blank scene="agent" title="No jobs here" body="Jobs move here as your agents work." />
      )}
    </>
  );
}

/** An agent's draft that a person reads, changes and sends. Sent or dismissed in one place, it is settled in the other too. */
function MacroForm({ decided, macro, settleMacro, ai }: Pick<PageProps, 'decided' | 'macro' | 'settleMacro' | 'ai'>) {
  const now = decided[MACRO_ID];
  // Settled before this page opened: show the outcome. Settled here, the form follows its own Send, Undo and Dismiss.
  const [before] = React.useState(now);
  const settled = before && now === before ? before : undefined;
  return (
    <ActionForm
      kind="email"
      title="Late delivery macro"
      agent="Concierge"
      submitLabel="Send to the leads"
      status={settled ? (settled === 'approved' ? 'done' : 'dismissed') : undefined}
      message={settled === 'approved' ? `To ${macro.to}` : undefined}
      fields={[
        { name: 'to', label: 'To', value: macro.to, readOnly: true },
        { name: 'refund', label: 'Refund', type: 'number', value: macro.refund, min: 0, max: 200, required: 'Enter an amount, or 0 for no refund.', mono: true, hint: 'In US dollars, for each late order.', format: (v) => `$${v}` },
        { name: 'body', label: 'Message', type: 'textarea', value: macro.body, required: true, rows: 9 },
      ]}
      // The limit is the one in Settings > AI and data.
      notice={(v) => (Number(v.refund) > ai.limit ? `$${v.refund} is above the $${ai.limit} limit, so only a person can send this.` : null)}
      onSubmit={async (values) => { await pause(700); settleMacro('approved', values); return `To ${values.to}`; }}
      onUndo={async () => { await pause(300); settleMacro(null); }}
      onDismiss={() => settleMacro('rejected')}
      onRestore={() => settleMacro(null)}
      dismissReasons={['Refund too high', 'Wrong tone', 'Not needed']}
      style={{ maxWidth: 'none' }}
    />
  );
}

const INBOX_LEADS: Record<string, string> = {
  all: 'Mentions, approvals and updates from your channels.',
  mentions: 'Messages where someone mentioned you.',
  approvals: 'Steps your agents will not take without a person.',
};

function InboxView({ go, headingRef, route, inbox, setInbox, decided, decide, macro, settleMacro, ai }: PageProps) {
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
                        <span style={{ fontFamily: m.agent ? mono : sans, fontWeight: m.unread ? 600 : 500, fontSize: 13 }}>{m.from}</span>
                        <span style={{ flex: 1 }} />
                        <span style={{ font: `500 12px ${mono}`, color: faint }}>{m.at}</span>
                      </span>
                      <span style={{ fontWeight: m.unread ? 600 : 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.subject}</span>
                      <span style={{ fontSize: 13, color: muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.body}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
          {open ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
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
              <h2 style={{ margin: '0 0 8px', font: `600 18px/1.35 ${sans}`, color: ink }}>{open.subject}</h2>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: muted }}>{open.body}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                {open.kind === 'approval' && open.id !== MACRO_ID && !verdict ? (
                  <>
                    <Button variant="primary" size="sm" onClick={() => decide(open.id, 'approved')}>Approve</Button>
                    <Button variant="outline" size="sm" onClick={() => decide(open.id, 'rejected')}>Reject</Button>
                  </>
                ) : null}
                {verdict && open.id !== MACRO_ID ? <Badge tone={verdict === 'approved' ? 'success' : 'neutral'} dot>{verdict === 'approved' ? 'You approved this' : 'You rejected this'}</Badge> : null}
                <Button variant="ghost" size="sm" onClick={() => go(channelRoute(findChannel(open.channel)!, 'inbox'))}>Open channel</Button>
              </div>
            </Panel>
            {open.id === MACRO_ID ? <MacroForm decided={decided} macro={macro} settleMacro={settleMacro} ai={ai} /> : null}
            </div>
          ) : null}
        </div>
      ) : (
        <Blank scene="inbox" title="You are all caught up" body="New messages from your channels show up here." />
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
        <Blank scene={view === 'completed' ? 'documents' : 'done'} title={view === 'completed' ? 'Nothing finished yet' : 'No open tasks'} body={view === 'mine' ? 'Add one above, or enjoy the quiet.' : 'Tasks show up here as people add them.'} />
      )}
    </>
  );
}

type Theme = 'system' | 'light' | 'dark';

// Color themes from @pix-ui/css/themes.css, set with data-accent and
// data-neutral. The full list is at pixui.digitalwithdeep.com/docs/themes.
// Every accent keeps readable contrast on every neutral, in light and dark.
type Look = { accent?: string; neutral?: string };
const ACCENTS: [string, string][] = [
  ['emerald', '#00bc7d'], ['teal', '#00bba7'], ['sky', '#00a6f4'], ['blue', '#2b7fff'], ['indigo', '#615fff'], ['violet', '#8e51ff'],
  ['fuchsia', '#e12afb'], ['pink', '#f6339a'], ['rose', '#ff2056'], ['orange', '#ff6900'], ['amber', '#fe9a00'], ['green', '#00c950'],
];
const NEUTRALS: [string, string][] = [
  ['zinc', '#9f9fa9'], ['slate', '#90a1b9'], ['gray', '#99a1af'], ['stone', '#a6a09b'], ['taupe', '#aba09c'], ['mauve', '#a89ea9'], ['mist', '#9ca8ab'], ['olive', '#abab9c'],
];

function Swatches({ label, options, value, onPick }: { label: string; options: [string, string][]; value?: string; onPick: (name?: string) => void }) {
  return (
    <div role="group" aria-label={label} style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
      {options.map(([name, color]) => {
        const on = value === name;
        return (
          <button key={name} type="button" className="pxs-menu-btn" title={name} aria-label={name} aria-pressed={on} onClick={() => onPick(on ? undefined : name)}
            style={{ width: 28, height: 28, padding: 0, borderRadius: 999, border: on ? `2px solid ${ink}` : '2px solid transparent', boxShadow: on ? `inset 0 0 0 2px ${surface}` : 'none', background: color, cursor: 'pointer' }} />
        );
      })}
    </div>
  );
}

function SettingsView(props: PageProps) {
  const { headingRef, route, theme, setTheme, look, setLook, me, setMe } = props;
  const view = route.view ?? 'profile';
  const { toast } = useToast();
  const [name, setName] = React.useState(me.name);
  const [email, setEmail] = React.useState(me.email);
  const [prefs, setPrefs] = React.useState({ review: true, mentions: true, digest: false });
  const save = () => {
    if (!name.trim() || !isEmail(email)) return;
    setMe({ name: name.trim(), email: email.trim() });
    toast({ tone: 'truth', title: 'Profile saved' });
  };
  if (view === 'security') return <SecuritySettings {...props} />;
  if (view === 'team') return <TeamSettings {...props} />;
  if (view === 'ai') return <AISettings {...props} />;
  if (view === 'usage') return <UsageSettings {...props} />;
  if (view === 'appearance') {
    return (
      <>
        <PageHeader headingRef={headingRef} title="Appearance" lead="Choose how the app looks on this device." />
        <Panel>
          <div style={{ margin: '-20px 0' }}>
          <Setting first title="Mode" text="Light, dark, or whatever your device uses.">
          <RadioGroup aria-label="Mode" value={theme} onChange={(v) => setTheme(v as Theme)} options={[
            { value: 'system', label: 'Match the system', description: 'Follows your device setting.' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]} />
          </Setting>
          <Setting title="Accent" text="Switches, checks, links and the parts that say something is on."><Swatches label="Accent" options={ACCENTS} value={look.accent} onPick={(accent) => setLook({ ...look, accent })} /></Setting>
          <Setting title="Grays" text="Surfaces, borders and text, from cool to warm."><Swatches label="Grays" options={NEUTRALS} value={look.neutral} onPick={(neutral) => setLook({ ...look, neutral })} /></Setting>
          <Setting title="Preview" text="What it looks like together.">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              <Button variant="filled" size="sm">Approve</Button><Button variant="outline" size="sm">Reject</Button>
              <Badge tone="accent" dot>Running</Badge><Checkbox label="Tell the owner" defaultChecked /><Avatar {...face('Ledger')} size="sm" />
              {look.accent || look.neutral ? <Button variant="ghost" size="sm" onClick={() => setLook({})}>Back to the default</Button> : null}
            </div>
          </Setting>
          </div>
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
            <Avatar name={name || me.name} src={PHOTOS[me.name]} size="lg" status="online" />
            <div style={{ fontSize: 13, color: muted }}>Your initials stand in until you add a photo.</div>
          </div>
          <TextField label="Name" value={name} onChange={setName} required />
          <TextField label="Email" type="email" value={email} onChange={setEmail} required />
          <div><Button type="submit" variant="primary" disabled={!name.trim() || !isEmail(email)}>Save changes</Button></div>
        </form>
      </Panel>
    </>
  );
}

// --- workspace settings --------------------------------------------------------
/** A setting: what it is on the left, the control on the right. Stacks on narrow screens. */
function Setting({ title, text, children, first }: { title: string; text: string; children: React.ReactNode; first?: boolean }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px 40px', padding: '20px 0', borderTop: first ? 'none' : `1px solid ${line}` }}>
      <div style={{ flex: '1 1 200px', maxWidth: 260 }}>
        <h2 style={{ margin: 0, font: `600 14px/1.45 ${sans}`, color: ink }}>{title}</h2>
        <p style={{ margin: '3px 0 0', fontSize: 13, lineHeight: 1.5, color: muted }}>{text}</p>
      </div>
      <div style={{ flex: '3 1 320px', minWidth: 0 }}>{children}</div>
    </div>
  );
}

const DEVICES = [
  { id: 'd1', name: 'This browser', where: 'Lisbon, now', icon: <MonitorIcon size={18} />, here: true },
  { id: 'd2', name: 'Phone app', where: 'Lisbon, 08:12 today', icon: <SmartphoneIcon size={18} /> },
  { id: 'd3', name: 'Laptop', where: 'Porto, 2 days ago', icon: <MonitorIcon size={18} /> },
];

function SecuritySettings({ headingRef, twoStep, setTwoStep }: PageProps) {
  const { toast } = useToast();
  const [step, setStep] = React.useState<'idle' | 'scan' | 'codes'>('idle');
  const [error, setError] = React.useState('');
  const [now, setNow] = React.useState('');
  const [next, setNext] = React.useState('');
  const [wrong, setWrong] = React.useState<{ now?: string; next?: string }>({});
  const [busy, setBusy] = React.useState(false);
  const [devices, setDevices] = React.useState(DEVICES);
  React.useEffect(() => { if (step === 'codes') document.getElementById('pxs-codes')?.focus(); }, [step]);
  const change = async () => {
    const found = { now: now ? undefined : 'Enter your current password.', next: next.length < 10 ? 'Use at least 10 characters.' : undefined };
    setWrong(found);
    if (found.now || found.next) return;
    setBusy(true);
    const problem = await auth.setPassword(next);
    setBusy(false);
    if (problem) { setWrong({ now: problem }); return; }
    setNow(''); setNext('');
    toast({ tone: 'truth', title: 'Password changed' });
  };
  return (
    <>
      <PageHeader headingRef={headingRef} title="Security" lead="You approve what agents send and spend, so your account is worth protecting." />
      <Panel>
        <div style={{ margin: '-20px 0' }}>
          <Setting first title="Two-step sign-in" text="A code from your phone, after your password.">
            {twoStep ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
                <Badge tone="success" dot>On</Badge>
                <Button variant="outline" size="sm" onClick={() => { setTwoStep(false); toast({ title: 'Two-step sign-in is off', action: { label: 'Undo', onClick: () => setTwoStep(true) } }); }}>Turn off</Button>
              </div>
            ) : step === 'idle' ? (
              <Button variant="primary" size="sm" onClick={() => setStep('scan')}>Turn on</Button>
            ) : step === 'scan' ? (
              <div style={{ display: 'grid', gap: 18 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
                  <QRCode value={TWO_STEP.link} size={148} label="Setup code for an authenticator app" />
                  <div style={{ flex: '1 1 180px', fontSize: 14, lineHeight: 1.5 }}>
                    <strong>1. Scan it with an authenticator app</strong>
                    <p style={{ margin: '6px 0 4px', color: muted }}>Can’t scan? Type this key.</p>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <code style={{ font: `500 12px ${mono}` }}>{TWO_STEP.key}</code>
                      <CopyButton size="sm" text={TWO_STEP.key.replace(/ /g, '')} label="Copy the key" />
                    </span>
                  </div>
                </div>
                <VerificationCodeInput autoFocus label="2. Enter the code it shows" groupSize={3} hint={<>In this demo it is <span style={{ fontFamily: mono }}>{DEMO_CODE}</span>.</>} error={error || undefined}
                  onChange={() => setError('')} onComplete={async (code) => { const problem = await auth.checkCode(code); if (problem) setError(problem); else setStep('codes'); }} />
                <div><Button variant="ghost" size="sm" onClick={() => { setError(''); setStep('idle'); }}>Cancel</Button></div>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                <p id="pxs-codes" tabIndex={-1} style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: muted, outline: 'none' }}><strong style={{ color: ink }}>3. Save your recovery codes.</strong> Each one signs you in once if you lose your phone. You won’t see them again.</p>
                <ul aria-label="Recovery codes" style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8, margin: 0, padding: 14, borderRadius: 8, border: `1px solid ${line}`, background: surfaceAlt, font: `500 14px/1.6 ${mono}` }}>
                  {TWO_STEP.codes.map((code) => <li key={code}>{code}</li>)}
                </ul>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <Button variant="primary" size="sm" onClick={() => { setTwoStep(true); setStep('idle'); toast({ tone: 'truth', title: 'Two-step sign-in is on', description: 'Sign out and in again to see the extra step.' }); }}>I saved them</Button>
                  <CopyButton variant="outline" size="sm" text={TWO_STEP.codes.join('\n')} label="Copy all codes" />
                </div>
              </div>
            )}
          </Setting>
          <Setting title="Password" text="Changing it signs you out on other devices.">
            <form noValidate onSubmit={(e) => { e.preventDefault(); void change(); }} style={{ display: 'grid', gap: 14, maxWidth: 360 }}>
              <TextField label="Current password" type="password" autoComplete="current-password" value={now} onChange={setNow} error={wrong.now} />
              <TextField label="New password" type="password" autoComplete="new-password" value={next} onChange={setNext} hint="At least 10 characters." error={wrong.next} />
              <div><Button type="submit" variant="outline" size="sm" loading={busy} loadingLabel="Saving">Change password</Button></div>
            </form>
          </Setting>
          <Setting title="Where you’re signed in" text="Sign out anything you don’t recognize.">
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {devices.map((d, i) => (
                <li key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: i ? `1px solid ${line}` : 'none' }}>
                  <span style={{ display: 'inline-flex', color: muted }}>{d.icon}</span>
                  <span style={{ flex: 1, minWidth: 0, fontSize: 14 }}><span style={{ display: 'block', fontWeight: 600 }}>{d.name}</span><span style={{ fontSize: 13, color: faint }}>{d.where}</span></span>
                  {d.here ? <Badge tone="outline" size="sm">You’re here</Badge> : <Button variant="ghost" size="sm" aria-label={`Sign out ${d.name}`} onClick={() => { setDevices((all) => all.filter((x) => x.id !== d.id)); toast({ title: `Signed out ${d.name.toLowerCase()}` }); }}>Sign out</Button>}
                </li>
              ))}
            </ul>
          </Setting>
        </div>
      </Panel>
    </>
  );
}

const PERSON_ROLES = ['Owner', 'Approver', 'Member'].map((v) => ({ value: v, label: v }));
const AGENT_ROLES = ['Acts within limits', 'Asks first', 'Read only'].map((v) => ({ value: v, label: v }));
type Member = { id: string; name: string; detail: string; role: string; agent?: boolean; status?: 'online' | 'away' | 'busy' | 'offline' };
const MEMBERS: Member[] = [
  { id: 'ana', name: ME, detail: 'You', role: 'Owner', status: 'online' },
  ...TEAM.map((t, i) => ({ id: `p${i}`, name: t.name, detail: t.role, role: i < 3 ? 'Approver' : 'Member', status: t.status })),
  { id: 'a1', name: 'Ledger', detail: 'Kenji Mori answers for it', role: 'Asks first', agent: true },
  { id: 'a2', name: 'Matcher', detail: 'Sam Okafor answers for it', role: 'Asks first', agent: true },
  { id: 'a3', name: 'Concierge', detail: 'Lea Park answers for it', role: 'Acts within limits', agent: true },
];

function TeamSettings({ headingRef, members, setMembers, inviting, setInviting, workspace, me }: PageProps) {
  const { toast } = useToast();
  const [emails, setEmails] = React.useState<string[]>([]);
  const [find, setFind] = React.useState('');
  const rows = members.filter((m) => `${m.name} ${m.detail} ${m.role}`.toLowerCase().includes(find.trim().toLowerCase()));
  const send = () => {
    setMembers((all) => [...all, ...emails.map((e) => ({ id: e, name: e.split('@')[0], detail: 'Invited just now', role: 'Member' }))]);
    toast({ tone: 'truth', title: emails.length === 1 ? 'Invite sent' : `${emails.length} invites sent`, description: emails.join(', ') });
    setEmails([]);
    setInviting(false);
  };
  const remove = (m: Member) => {
    const before = members;
    setMembers((all) => all.filter((x) => x.id !== m.id));
    toast({ title: `Removed ${m.name}`, action: { label: 'Undo', onClick: () => setMembers(before) } });
  };
  return (
    <>
      <PageHeader headingRef={headingRef} title="Team" lead={`People and agents who can act in ${workspace.name}. Every agent has a person who answers for it.`}
        side={<Button variant="primary" size="sm" onClick={() => setInviting(true)}>Invite people</Button>} />
      <div style={{ maxWidth: 300, marginBottom: 12 }}><TextField type="search" aria-label="Search the team" value={find} onChange={setFind} placeholder="Search by name or role" /></div>
      <section aria-label="Members" style={{ border: `1px solid ${line}`, borderRadius: 'var(--radius-card)', background: surface }}>
        {rows.length ? (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {rows.map((m, i) => {
              const own = m.id === 'ana';
              const shown = own ? me.name : m.name;
              return (
                <li key={m.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px', padding: '12px 16px', borderTop: i ? `1px solid ${line}` : 'none' }}>
                  <Avatar {...face(m.name)} name={shown} size="md" status={m.status} />
                  <span style={{ flex: '1 1 170px', minWidth: 0, fontSize: 14 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Who name={shown} agent={m.agent} />{m.agent ? <Badge tone="outline" size="sm">Agent</Badge> : null}</span>
                    <span style={{ display: 'block', fontSize: 13, color: faint }}>{m.detail}</span>
                  </span>
                  <span style={{ width: 168 }}><Select aria-label={`What ${shown} can do`} searchable={false} disabled={own} value={m.role} options={m.agent ? AGENT_ROLES : PERSON_ROLES}
                    onChange={(role: string) => { setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role } : x))); toast({ title: `${m.name}: ${role.toLowerCase()}` }); }} /></span>
                  <Button variant="ghost" size="sm" disabled={own} aria-label={`Remove ${shown}`} onClick={() => remove(m)}>Remove</Button>
                </li>
              );
            })}
          </ul>
        ) : <EmptyState compact icon="search" title="Nobody matches" body={`No one here matches “${find}”.`} />}
      </section>
      <Dialog open={inviting} onOpenChange={setInviting} title="Invite people" description="They join as members. Approvers can also say yes to what agents do."
        footer={<><Button variant="outline" onClick={() => setInviting(false)}>Cancel</Button><Button variant="primary" disabled={!emails.length} onClick={send}>{emails.length > 1 ? `Send ${emails.length} invites` : 'Send invite'}</Button></>}>
        <TagsInput label="Email addresses" value={emails} onChange={setEmails} placeholder="name@company.com" hint="Press Enter after each one." validate={(v) => (isEmail(v) ? null : `${v} isn’t an email address.`)} />
      </Dialog>
    </>
  );
}

const MODELS: ModelOption[] = [
  { id: 'claude-sonnet', name: 'Claude Sonnet', group: 'Anthropic', description: 'Agents and long documents.', badge: 'Default' },
  { id: 'gpt-4o-mini', name: 'GPT-4o mini', group: 'OpenAI', description: 'Sorting and matching at volume.' },
  { id: 'gemini-flash', name: 'Gemini Flash', group: 'Google', description: 'Quick replies.' },
];
const AI_DEFAULTS = { model: 'claude-sonnet', level: 'confirm' as AutonomyLevel, limit: 50, never: ['Delete a customer', 'Change a bank account'], mask: true, keep: true, train: false };

function AISettings({ headingRef, ai, setAi }: PageProps) {
  const { toast } = useToast();
  const [s, setS] = React.useState(ai);
  const set = <K extends keyof typeof AI_DEFAULTS>(key: K, value: (typeof AI_DEFAULTS)[K]) => setS((all) => ({ ...all, [key]: value }));
  const dirty = JSON.stringify(s) !== JSON.stringify(ai);
  return (
    <>
      <PageHeader headingRef={headingRef} title="AI and data" lead="These apply to every agent in the workspace. An agent can be stricter, never looser." />
      <Panel>
        <div style={{ margin: '-20px 0' }}>
          <Setting first title="Model" text="What agents use unless one says otherwise."><ModelSelector models={MODELS} value={s.model} onChange={(v) => set('model', v)} /></Setting>
          <Setting title="How much agents may do" text="The most any agent can do without a person."><AutonomySetting label="Limit" value={s.level} onChange={(v) => set('level', v)} /></Setting>
          <Setting title="Spending without asking" text="Refunds and purchases above this wait for approval."><Slider label="Per action" min={0} max={200} step={10} value={s.limit} onChange={(v) => set('limit', v)} formatValue={(v) => `$${v}`} /></Setting>
          <Setting title="Never allowed" text="Agents can’t do these, even with approval."><TagsInput label="Actions" value={s.never} onChange={(v) => set('never', v)} placeholder="Add an action" /></Setting>
          <Setting title="Data" text="What happens to conversations and files.">
            <div style={{ display: 'grid', gap: 14 }}>
              <Switch checked={s.mask} onChange={(v) => set('mask', v)} label="Hide card and ID numbers before the model sees them" />
              <Switch checked={s.keep} onChange={(v) => set('keep', v)} label="Keep conversations for 90 days" />
              <Switch checked={s.train} onChange={(v) => set('train', v)} label="Let the model provider train on conversations" />
            </div>
          </Setting>
        </div>
      </Panel>
      {dirty ? (
        <div style={{ marginTop: 16 }}>
          <FormActions status="You have changes that aren’t saved.">
            <Button variant="outline" onClick={() => setS(ai)}>Undo</Button>
            <Button variant="primary" onClick={() => { setAi(s); toast({ tone: 'truth', title: 'Saved for all agents' }); }}>Save</Button>
          </FormActions>
        </div>
      ) : null}
    </>
  );
}

const SPEND = [48, 131, 205, 262, 344, 421, 498, 587, 652, 741, 823, 906];
const BUDGET = 1200;
const COST: Record<string, number> = { Ledger: 412, Matcher: 226, Concierge: 268 };
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

function UsageSettings({ headingRef }: PageProps) {
  const agents = Object.keys(COST).map((name) => ({ name, model: CHANNELS.find((c) => c.agent === name)!.model, calls: CHANNELS.filter((c) => c.agent === name).reduce((n, c) => n + c.calls, 0), cost: COST[name] }));
  const spent = SPEND[SPEND.length - 1];
  return (
    <>
      <PageHeader headingRef={headingRef} title="Usage" lead="What agents spent this month, against the budget. Updated every hour." />
      <div className="pxs-metrics" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginBottom: 16 }}>
        <MetricCard label="Spent this month" value={usd(spent)} hint={`of ${usd(BUDGET)}`} />
        <MetricCard label="Expected by the 31st" value={usd(1150)} hint="$50 under the budget" />
        <MetricCard label="Tool calls today" value={CHANNELS.reduce((n, c) => n + c.calls, 0).toLocaleString('en-US')} delta="+12%" deltaType="up" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
        <LineChart area caption="Spend, added up" hint="USD" formatValue={usd} reference={{ value: BUDGET, label: 'Budget' }} series={[{ label: 'Spend' }]} data={SPEND.map((v, i) => ({ label: `Dec ${1 + i * 2}`, values: [v] }))} />
        <Panel title="By agent" pad={false}>
          <DataTable searchable={false} rowCount={false} style={{ border: 0 }} initialSort={{ key: 'cost', dir: 'desc' }} rows={agents}
            columns={[
              { key: 'name', label: 'Agent', render: (r: (typeof agents)[number]) => <span style={{ fontFamily: mono, fontWeight: 600 }}>{r.name}</span> },
              { key: 'model', label: 'Model', render: (r: (typeof agents)[number]) => <span style={{ fontFamily: mono }}>{r.model}</span> },
              { key: 'calls', label: 'Calls today', numeric: true, align: 'right', sortable: true },
              { key: 'cost', label: 'This month', numeric: true, align: 'right', sortable: true, render: (r: (typeof agents)[number]) => usd(r.cost) },
            ]} />
        </Panel>
      </div>
    </>
  );
}

// --- not found and no access -----------------------------------------------------
function NotFoundPage({ go, headingRef, route, search }: PageProps) {
  return (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 12, padding: '24px 0 40px', textAlign: 'center' }}>
      <Illustration name="missing" size={180} />
      <h1 ref={headingRef} tabIndex={-1} style={{ margin: 0, font: `600 24px/1.25 ${sans}`, letterSpacing: '-0.02em', outline: 'none' }}>We can’t find that page</h1>
      <p style={{ margin: 0, maxWidth: 440, fontSize: 16, lineHeight: 1.55, color: muted }}>
        Nothing lives at <span style={{ fontFamily: mono, fontSize: 13, color: ink, overflowWrap: 'anywhere' }}>{route.missing}</span>. The link may be old, or the job it pointed to was deleted.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 8 }}>
        <Button variant="primary" onClick={() => go(HOME)}>Go to Home</Button>
        <Button variant="outline" onClick={search}>Search the workspace</Button>
      </div>
    </div>
  );
}

function NoAccessPage({ headingRef, route, go }: PageProps) {
  const locked = findLocked(route.locked)!;
  const [why, setWhy] = React.useState('');
  const [sent, setSent] = React.useState(false);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '28px 56px', padding: '32px 0' }}>
      <Illustration name="locked" size={210} />
      <div style={{ flex: '0 1 400px', minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
        <div>
          <h1 ref={headingRef} tabIndex={-1} style={{ margin: 0, font: `600 24px/1.25 ${sans}`, letterSpacing: '-0.02em', outline: 'none' }}>You need access to <span style={{ fontFamily: mono, fontSize: 23 }}>#{locked.name}</span></h1>
          <p style={{ margin: '8px 0 0', fontSize: 16, lineHeight: 1.55, color: muted }}>{locked.reason}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}>
          <Avatar {...face(locked.owner)} size="md" />
          <span><strong style={{ display: 'block' }}>{locked.owner}</strong><span style={{ color: muted }}>Owner, usually answers in a day</span></span>
        </div>
        {sent ? <p role="status" style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>Request sent. We’ll email you when {locked.owner.split(' ')[0]} answers.</p> : (
          <>
            <Textarea label="Why do you need it?" rows={3} value={why} onChange={setWhy} placeholder="I’m covering payroll questions this week." />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Button variant="primary" disabled={!why.trim()} onClick={() => setSent(true)}>Ask for access</Button>
              <Button variant="outline" onClick={() => go(firstView('agents'))}>Back to agents</Button>
            </div>
          </>
        )}
      </div>
    </div>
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
            style={{ display: 'grid', gap: 8, padding: 16, border: `1px solid ${line}`, borderRadius: 'var(--radius-card)', background: surface, color: ink, cursor: 'pointer', textAlign: 'left', font: `14px ${sans}` }}>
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

/** One message as a Conversation turn: yours on the right, everyone else's on the left. A `form` takes the place of the text. */
const asTurn = (m: Message, form?: React.JSX.Element): ConversationMessage => ({
  id: m.id, role: m.who === ME ? 'user' : 'assistant', author: m.who, time: m.at, content: form ?? m.text, hoverActions: !form,
  avatar: <Avatar {...face(m.who)} size={24} />, replyTo: m.replyTo, reactions: m.reactions,
});

function ChannelPage({ go, headingRef, route, chats, setChats, setTasks, decided, macro, settleMacro, ai }: PageProps) {
  const c = findChannel(route.channel)!;
  const messages = chats[c.id];
  // A channel that is waiting for your answer opens at the question.
  const [tab, setTab] = React.useState(messages.some((m) => m.asks && !decided[m.asks]) ? 'messages' : 'plan');
  const [draft, setDraft] = React.useState('');
  const [replyTo, setReplyTo] = React.useState<ConversationReply | null>(null);
  const { toast } = useToast();
  const change = (to: (all: Message[]) => Message[]) => setChats((all) => ({ ...all, [c.id]: to(all[c.id]) }));
  const send = (text: string) => {
    if (!text) return;
    // `replyTo` holds the quoted words, so your agent can be told what is being answered.
    change((all) => [...all, { id: `me${all.length}`, who: ME, text, at: 'now', replyTo: replyTo ?? undefined }]);
    setDraft('');
    setReplyTo(null);
  };
  const makeTask = (text: string) => {
    const title = text.length > 90 ? `${text.slice(0, 89).trimEnd()}…` : text;
    setTasks((all) => [{ id: `m${all.length}`, title, owner: ME, due: 'This week', channel: c.id, done: false }, ...all]);
    toast({ tone: 'truth', title: 'Added to your tasks', description: title, action: { label: 'Open', onClick: () => go({ area: 'tasks', view: 'mine' }) } });
  };
  const status = STATUS[c.status];
  return (
    <>
      <PageHeader headingRef={headingRef} title={<span style={{ fontFamily: mono }}>#{c.name}</span>} lead={c.goal}
        side={<><Badge tone={status.tone} dot>{status.label}</Badge><AvatarGroup avatars={c.people.map(face)} size="sm" max={3} /></>} />
      <Tabs tabs={[{ value: 'plan', label: 'Plan' }, { value: 'messages', label: 'Messages', count: messages.length }, { value: 'details', label: 'Details' }]} value={tab} onChange={setTab} style={{ marginBottom: 16 }} />
      {tab === 'plan' ? (
        <div style={{ display: 'grid', gap: 16, maxWidth: 760 }}>
          <Plan channel={c} />
          <div style={{ display: 'flex', gap: 10, padding: 14, border: `1px solid ${line}`, borderRadius: 'var(--radius-card)', background: surfaceAlt }}>
            <span style={{ color: muted, flexShrink: 0, marginTop: 1 }}><AgentIcon size={18} animation="intent" /></span>
            <div style={{ minWidth: 0 }}>
              <div style={{ font: `600 13px ${mono}`, color: ink }}>{c.agent}</div>
              <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.55, color: muted }}>{c.note}</p>
            </div>
          </div>
        </div>
      ) : null}
      {tab === 'messages' ? (
        // The thread has its own side padding, so pull it out to line up with the page.
        <section aria-label={`Messages in #${c.name}`} style={{ maxWidth: 788, margin: '0 -14px' }}>
          {/* Point at a message, or at one line of a list, to reply to it, react, or make it a task. */}
          <Conversation
            label={`#${c.name}`}
            maxHeight="clamp(400px, calc(100dvh - 300px), 760px)"
            messages={messages.map((m) => asTurn(m, m.asks ? <MacroForm decided={decided} macro={macro} settleMacro={settleMacro} ai={ai} /> : undefined))}
            replyTo={replyTo}
            onReplyToChange={setReplyTo}
            onReact={({ message }, emoji) => change((all) => all.map((m) => (m.id === message.id ? { ...m, reactions: toggleReaction(m.reactions, emoji, ME) } : m)))}
            menuItems={(target) => [{ label: 'Make it a task', onSelect: () => makeTask(target.text) }]}
            footer={
              <PromptInput
                value={draft}
                onChange={setDraft}
                onSubmit={(s) => send(s.text.trim())}
                placeholder={`Message #${c.name}`}
                label={`Message #${c.name}`}
                showPlusMenu={false}
                showModelSelector={false}
                allowFiles={false}
                rows={2}
              />
            }
          />
        </section>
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

// --- account pages -----------------------------------------------------------
// The pages around the app: sign in (password, code or two steps), sign up,
// verify, set up a workspace, accept an invite and reset a password. They fill
// the window, without the sidebar, and each has its own address (#/sign-in,
// #/sign-up ...). Signing in returns people to the page they were headed for.

const APP_NAME = 'Starter';
const DEMO_CODE = '123456';
const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v.trim());

type Outcome = Promise<string | null>;
/**
 * Everything the account pages ask of your auth provider, in one place.
 * Replace each body with your provider's call. Return null when it worked, or
 * the sentence to show under the field when it didn't.
 */
const auth = {
  async signIn(email: string, password: string): Outcome { await pause(); return email && password ? null : 'That email and password don’t match.'; },
  async signInWith(_provider: 'Google' | 'passkey'): Outcome { await pause(); return null; },
  async sendCode(_email: string): Outcome { await pause(); return null; },
  async checkCode(code: string): Outcome { await pause(250); return code === DEMO_CODE ? null : 'That code isn’t right. Check it and try again.'; },
  async signUp(_account: { name: string; email: string; password: string }): Outcome { await pause(); return null; },
  async sendReset(_email: string): Outcome { await pause(); return null; },
  async setPassword(_password: string): Outcome { await pause(); return null; },
};

/** The setup link, key and recovery codes for two-step sign-in. Made up: get real ones from your auth provider. */
const TWO_STEP = {
  link: 'otpauth://totp/Starter:ana@northwind.example?secret=DEMOKEY4STARTERAPP22&issuer=Starter',
  key: 'DEMO KEY4 STAR TERA PP22',
  codes: ['K7QP-2MXA', '9TRD-LW4E', 'HV3N-8CYB', 'PZ6J-QF1K', '4XGS-MU7T', 'WB2E-R9DN'],
};

type Me = { name: string; email: string };
type AccountProps = {
  page: AccountPage;
  go: (r: Route) => void;
  headingRef: React.Ref<HTMLHeadingElement>;
  me: Me;
  setMe: (me: Me) => void;
  twoStep: boolean;
  /** Signs the person in and opens the page they were headed for. */
  enter: () => void;
  /** Adds the workspace made in set-up and opens it. */
  createWorkspace: (w: { name: string; invited: number; agent: string }) => void;
  /** Leaves set-up for the app. Not there on a first run. */
  cancel?: () => void;
};

/** A link to another page of the app. */
function PageLink({ to, go, children, quiet }: { to: Route; go: (r: Route) => void; children: React.ReactNode; quiet?: boolean }) {
  return (
    <a href={formatRoute(to)} className="pxs-link" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(to); }}
      style={{ color: quiet ? muted : ink, fontWeight: quiet ? 500 : 600, fontSize: 14, textDecoration: quiet ? 'none' : 'underline', textUnderlineOffset: 3, borderRadius: 4 }}>
      {children}
    </a>
  );
}

function Brand() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, font: `600 16px ${sans}`, color: ink }}>
      <span aria-hidden style={{ display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: 8, background: 'var(--fg1, #18181b)', color: 'var(--fg-inverse, #fff)' }}><AgentIcon size={17} /></span>
      {APP_NAME}
    </div>
  );
}

function Title({ headingRef, children, lead, center }: { headingRef: React.Ref<HTMLHeadingElement>; children: React.ReactNode; lead?: React.ReactNode; center?: boolean }) {
  return (
    <div style={{ textAlign: center ? 'center' : undefined }}>
      <h1 id="pxs-title" ref={headingRef} tabIndex={-1} style={{ margin: 0, font: `600 24px/1.25 ${sans}`, letterSpacing: '-0.02em', color: ink, outline: 'none' }}>{children}</h1>
      {lead ? <p style={{ margin: '8px 0 0', fontSize: 16, lineHeight: 1.55, color: muted }}>{lead}</p> : null}
    </div>
  );
}

/** Page frame. With an `aside` the form sits on the left and the aside on the right, which drops away on narrow screens. */
function AccountFrame({ aside, asideLabel, width = 380, children }: { aside?: React.ReactNode; asideLabel?: string; width?: number; children: React.ReactNode }) {
  return (
    <div className="pxs-account" style={{ display: 'flex', width: '100%', overflowY: 'auto', background: surface }}>
      <main style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', padding: '24px clamp(20px, 4vw, 44px)', boxSizing: 'border-box' }}>
        <Brand />
        <div style={{ width: '100%', maxWidth: width, margin: 'auto', padding: '32px 0', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 20 }}>{children}</div>
      </main>
      {aside ? (
        <section aria-label={asideLabel} className="pxs-aside" style={{ flex: '1 1 0', minWidth: 0, display: 'grid', alignContent: 'center', padding: '40px clamp(24px, 4vw, 64px)', boxSizing: 'border-box', background: 'var(--bg-muted, #f4f4f5)', borderLeft: `1px solid ${line}` }}>
          <div style={{ width: '100%', maxWidth: 520, margin: '0 auto' }}>{aside}</div>
        </section>
      ) : null}
    </div>
  );
}

/** The panel beside sign-in: the app at work, not a screenshot of it. */
function AtWork() {
  const c = findChannel('month-end-close')!;
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h2 style={{ margin: 0, font: `600 24px/1.3 ${sans}`, letterSpacing: '-0.02em', color: ink }}>Agents do the steps. You make the calls.</h2>
      <Plan channel={c} title={c.goal} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', border: `1px solid ${line}`, borderRadius: 'var(--radius-card)', background: surface }}>
        <Avatar {...face('Matcher')} size="sm" />
        <span style={{ flex: 1, minWidth: 0, fontSize: 14, lineHeight: 1.5, color: muted }}><Who name="Matcher" agent /> is holding 52 invoices for a person to approve.</span>
        <Badge tone="warning" size="sm">Approval</Badge>
      </div>
    </div>
  );
}

const FIRST_WEEK = [
  { icon: <AgentIcon size={20} />, title: 'Day one', text: 'Pick a job and the model that runs it. Every agent starts by asking first.' },
  { icon: <ApprovalGateIcon size={20} />, title: 'Day two', text: 'Approve or reject what it wants to do. It keeps to what you decided.' },
  { icon: <ListChecksIcon size={20} />, title: 'By Friday', text: 'Read what it did, step by step, and give it a little more room.' },
];

function FirstWeek() {
  return (
    <div style={{ display: 'grid', gap: 26 }}>
      <h2 style={{ margin: 0, font: `600 24px/1.3 ${sans}`, letterSpacing: '-0.02em', color: ink }}>Your first week with an agent</h2>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 22 }}>
        {FIRST_WEEK.map((f) => (
          <li key={f.title} style={{ display: 'flex', gap: 14 }}>
            <FeaturedIcon variant="outline" size="md">{f.icon}</FeaturedIcon>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'block', font: `600 16px/1.4 ${sans}`, color: ink }}>{f.title}</span>
              <span style={{ display: 'block', marginTop: 2, fontSize: 14, lineHeight: 1.55, color: muted }}>{f.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const formGap: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 };
const wide: React.CSSProperties = { justifyContent: 'center' };

function CodeStep({ title, email, error, setError, onCode, onResend }: { title: string; email?: string; error: string; setError: (e: string) => void; onCode: (code: string) => void; onResend?: () => void }) {
  const [left, setLeft] = React.useState(0);
  React.useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <>
      <div style={{ justifySelf: 'center' }}>
        <VerificationCodeInput autoFocus label={title} groupSize={3} error={error || undefined} hint={<>In this demo it is <span style={{ fontFamily: mono }}>{DEMO_CODE}</span>.</>}
          onChange={() => setError('')} onComplete={onCode} />
      </div>
      {onResend ? (
        <p role="status" style={{ margin: 0, textAlign: 'center', fontSize: 14, color: muted }}>
          {left ? <>Sent again to {email}. You can ask for another in <span style={{ fontFamily: mono }}>{left}</span>s.</> : (
            <>No email? <button type="button" className="pxs-link" onClick={() => { onResend(); setLeft(30); }} style={{ padding: 0, border: 0, background: 'none', font: `600 14px ${sans}`, color: ink, textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>Send it again</button></>
          )}
        </p>
      ) : null}
    </>
  );
}

function AccountPages({ page, go, headingRef, me, setMe, twoStep, enter, createWorkspace, cancel }: AccountProps) {
  // These stay filled as people move between the pages.
  const [email, setEmail] = React.useState('');
  const [name, setName] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [again, setAgain] = React.useState('');
  const [sent, setSent] = React.useState<'code' | 'reset' | null>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState('');
  const [shown, setShown] = React.useState(page);
  if (shown !== page) { setShown(page); setErrors({}); setSent(null); setPassword(''); setAgain(''); }

  // When a page moves to its next part, take the focus along.
  React.useEffect(() => { if (sent === 'reset') document.getElementById('pxs-title')?.focus(); }, [sent]);

  const run = async (what: string, field: string, call: () => Outcome, then: () => void) => {
    setBusy(what);
    const problem = await call();
    setBusy('');
    if (problem) setErrors({ [field]: problem });
    else { setErrors({}); then(); }
  };
  const check = (found: Record<string, string | false>) => {
    const wrong = Object.fromEntries(Object.entries(found).filter(([, v]) => v)) as Record<string, string>;
    setErrors(wrong);
    return Object.keys(wrong).length === 0;
  };
  const noEmail = !isEmail(email) && 'Enter your email address.';
  const providers = (action: 'sign-in' | 'sign-up') => (
    <div style={{ display: 'grid', gap: 10 }}>
      <SocialButton provider="Google" action={action} fullWidth busy={busy === 'google'} onClick={() => run('google', 'form', () => auth.signInWith('Google'), action === 'sign-in' ? enter : () => go({ page: 'set-up' }))} />
      {action === 'sign-in' ? <SocialButton provider="passkey" label="Use a passkey" icon={<KeyIcon size={18} />} fullWidth busy={busy === 'passkey'} onClick={() => run('passkey', 'form', () => auth.signInWith('passkey'), enter)} /> : null}
    </div>
  );
  const emailField = (error = errors.email) => <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} placeholder="you@company.com" error={error || undefined} />;

  if (page === 'sign-in') {
    return (
      <AccountFrame aside={<AtWork />} asideLabel="An example of agents at work">
        <Title headingRef={headingRef} lead={`Sign in to ${APP_NAME} to see what your agents did.`}>Welcome back</Title>
        <form aria-labelledby="pxs-title" noValidate style={formGap}
          onSubmit={(e) => { e.preventDefault(); if (check({ email: noEmail, password: !password && 'Enter your password.' })) run('sign-in', 'password', () => auth.signIn(email, password), () => (twoStep ? go({ page: 'two-step' }) : enter())); }}>
          {emailField()}
          <TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} error={errors.password || undefined} />
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Checkbox label="Keep me signed in" defaultChecked />
            <PageLink go={go} to={{ page: 'forgot-password' }} quiet>Forgot password?</PageLink>
          </div>
          <Button type="submit" variant="primary" size="lg" loading={busy === 'sign-in'} loadingLabel="Signing in" style={wide}>Sign in</Button>
        </form>
        <Divider label="or" />
        {providers('sign-in')}
        <Button variant="ghost" onClick={() => go({ page: 'sign-in-code' })} style={wide}>Email me a code instead</Button>
        <p style={{ margin: 0, textAlign: 'center', fontSize: 14, color: muted }}>New here? <PageLink go={go} to={{ page: 'sign-up' }}>Sign up</PageLink></p>
      </AccountFrame>
    );
  }

  if (page === 'sign-in-code') {
    return (
      <AccountFrame width={360}>
        <div style={{ justifySelf: 'center' }}>{sent === 'code' ? <Illustration name="mail" size={150} /> : <FeaturedIcon variant="outline" size="xl"><MailIcon size={24} /></FeaturedIcon>}</div>
        {sent === 'code' ? (
          <>
            <Title headingRef={headingRef} center lead={<>We sent a six-digit code to <strong style={{ color: ink, overflowWrap: 'anywhere' }}>{email}</strong>. It works for 10 minutes.</>}>Check your email</Title>
            <CodeStep title="Sign-in code" email={email} error={errors.code ?? ''} setError={() => setErrors({})}
              onCode={(code) => run('check', 'code', () => auth.checkCode(code), enter)} onResend={() => auth.sendCode(email)} />
            <Button variant="ghost" onClick={() => setSent(null)} style={{ justifySelf: 'center' }}>Use another email</Button>
          </>
        ) : (
          <>
            <Title headingRef={headingRef} center lead="No password needed. We’ll email you a code.">Sign in with a code</Title>
            <form aria-labelledby="pxs-title" noValidate style={formGap} onSubmit={(e) => { e.preventDefault(); if (check({ email: noEmail })) run('send', 'email', () => auth.sendCode(email), () => setSent('code')); }}>
              {emailField()}
              <Button type="submit" variant="primary" size="lg" loading={busy === 'send'} loadingLabel="Sending" style={wide}>Email me a code</Button>
            </form>
          </>
        )}
        <div style={{ textAlign: 'center' }}><PageLink go={go} to={{ page: 'sign-in' }} quiet>Back to sign in</PageLink></div>
      </AccountFrame>
    );
  }

  if (page === 'two-step') {
    return (
      <AccountFrame width={360}>
        <div style={{ justifySelf: 'center' }}><FeaturedIcon variant="outline" size="xl"><LockIcon size={24} /></FeaturedIcon></div>
        <Title headingRef={headingRef} center lead="Enter the code your authenticator app shows for this account.">One more step</Title>
        <CodeStep title="Authenticator code" error={errors.code ?? ''} setError={() => setErrors({})} onCode={(code) => run('check', 'code', () => auth.checkCode(code), enter)} />
        <Checkbox label="Trust this device for 30 days" />
        <div style={{ textAlign: 'center' }}><PageLink go={go} to={{ page: 'sign-in' }} quiet>Back to sign in</PageLink></div>
      </AccountFrame>
    );
  }

  if (page === 'sign-up' || page === 'invite') {
    const invited = page === 'invite';
    const rules: [string, boolean][] = [['10 characters or more', password.length >= 10], ['A number or a symbol', /[^a-z\s]/i.test(password)]];
    return (
      <AccountFrame aside={<FirstWeek />} asideLabel="What the first week looks like">
        {invited ? <AvatarGroup avatars={['Kenji Mori', 'Lea Park', 'Sam Okafor'].map(face)} size="md" /> : null}
        <Title headingRef={headingRef} lead={invited ? 'Kenji Mori invited you. You can approve what agents do as soon as you’re in.' : 'Set up your first agent in a few minutes. No card needed.'}>
          {invited ? 'Join Northwind' : 'Create your account'}
        </Title>
        <form aria-labelledby="pxs-title" noValidate style={formGap}
          onSubmit={(e) => {
            e.preventDefault();
            if (!check({ name: !name.trim() && 'Enter your name.', email: noEmail, password: !rules.every(([, ok]) => ok) && 'Use a password that meets both rules.' })) return;
            run('sign-up', 'email', () => auth.signUp({ name, email, password }), () => { setMe({ name: name.trim(), email: email.trim() }); if (invited) enter(); else go({ page: 'verify-email' }); });
          }}>
          <TextField label="Name" autoComplete="name" value={name} onChange={setName} error={errors.name || undefined} />
          {emailField()}
          <div>
            <TextField label="Password" type="password" autoComplete="new-password" aria-describedby="pxs-rules" value={password} onChange={setPassword} error={errors.password || undefined} />
            <ul id="pxs-rules" style={{ listStyle: 'none', margin: '10px 0 0', padding: 0, display: 'grid', gap: 5, fontSize: 13, color: muted }}>
              {rules.map(([rule, ok]) => (
                <li key={rule} style={{ display: 'flex', alignItems: 'center', gap: 7, color: ok ? ink : muted }}>
                  <span style={{ display: 'inline-flex', opacity: ok ? 1 : 0.45 }}><CircleCheckIcon size={15} /></span>{rule}
                  <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{ok ? '(done)' : '(not yet)'}</span>
                </li>
              ))}
            </ul>
          </div>
          <Button type="submit" variant="primary" size="lg" loading={busy === 'sign-up'} loadingLabel="Creating your account" style={wide}>{invited ? 'Join the workspace' : 'Create account'}</Button>
        </form>
        {invited ? null : <><Divider label="or" />{providers('sign-up')}</>}
        <p style={{ margin: 0, textAlign: 'center', fontSize: 14, color: muted }}>Have an account? <PageLink go={go} to={{ page: 'sign-in' }}>Sign in</PageLink></p>
      </AccountFrame>
    );
  }

  if (page === 'verify-email') {
    const to = email || me.email;
    return (
      <AccountFrame width={380}>
        <div style={{ justifySelf: 'center' }}><Illustration name="mail" size={150} /></div>
        <Title headingRef={headingRef} center lead={<>We sent a six-digit code to <strong style={{ color: ink, overflowWrap: 'anywhere' }}>{to}</strong>. Agents can email you once it’s verified.</>}>Verify your email</Title>
        <CodeStep title="Verification code" email={to} error={errors.code ?? ''} setError={() => setErrors({})}
          onCode={(code) => run('check', 'code', () => auth.checkCode(code), () => go({ page: 'set-up' }))} onResend={() => auth.sendCode(to)} />
        <div style={{ textAlign: 'center' }}><PageLink go={go} to={{ page: 'sign-up' }} quiet>Use another email</PageLink></div>
      </AccountFrame>
    );
  }

  if (page === 'forgot-password') {
    return (
      <AccountFrame width={360}>
        <div style={{ justifySelf: 'center' }}>{sent === 'reset' ? <Illustration name="mail" size={150} /> : <FeaturedIcon variant="outline" size="xl"><KeyIcon size={24} /></FeaturedIcon>}</div>
        {sent === 'reset' ? (
          <>
            {/* The same answer whether or not the address has an account, so nobody can fish for one. */}
            <Title headingRef={headingRef} center lead={<>If <strong style={{ color: ink, overflowWrap: 'anywhere' }}>{email}</strong> has an account, a link is on its way. It works for one hour.</>}>Check your email</Title>
            <Button variant="outline" size="lg" onClick={() => go({ page: 'reset-password' })} style={wide}>Open the link (demo)</Button>
          </>
        ) : (
          <>
            <Title headingRef={headingRef} center lead="Enter your email and we’ll send a link to choose a new one.">Forgot your password?</Title>
            <form aria-labelledby="pxs-title" noValidate style={formGap} onSubmit={(e) => { e.preventDefault(); if (check({ email: noEmail })) run('reset', 'email', () => auth.sendReset(email), () => setSent('reset')); }}>
              {emailField()}
              <Button type="submit" variant="primary" size="lg" loading={busy === 'reset'} loadingLabel="Sending" style={wide}>Send the link</Button>
            </form>
          </>
        )}
        <div style={{ textAlign: 'center' }}><PageLink go={go} to={{ page: 'sign-in' }} quiet>Back to sign in</PageLink></div>
      </AccountFrame>
    );
  }

  if (page === 'reset-password') {
    return (
      <AccountFrame width={360}>
        <div style={{ justifySelf: 'center' }}><FeaturedIcon variant="outline" size="xl"><KeyIcon size={24} /></FeaturedIcon></div>
        <Title headingRef={headingRef} center lead="You’ll be signed out on other devices. Your agents keep running.">Choose a new password</Title>
        <form aria-labelledby="pxs-title" noValidate style={formGap}
          onSubmit={(e) => { e.preventDefault(); if (check({ password: password.length < 10 && 'Use at least 10 characters.', again: password.length >= 10 && password !== again && 'The two passwords don’t match.' })) run('set', 'password', () => auth.setPassword(password), enter); }}>
          <TextField label="New password" type="password" autoComplete="new-password" value={password} onChange={setPassword} hint="At least 10 characters." error={errors.password || undefined} />
          <TextField label="Type it again" type="password" autoComplete="new-password" value={again} onChange={setAgain} error={errors.again || undefined} />
          <Button type="submit" variant="primary" size="lg" loading={busy === 'set'} loadingLabel="Saving" style={wide}>Save and sign in</Button>
        </form>
      </AccountFrame>
    );
  }

  return <SetUp headingRef={headingRef} createWorkspace={createWorkspace} cancel={cancel} />;
}

const SETUP_STEPS = ['Workspace', 'People', 'First agent', 'Limits'];
const SETUP_JOBS = [
  { value: 'close', label: 'Close the books', description: 'Match balances and draft entries' },
  { value: 'support', label: 'Answer customers', description: 'Orders, returns and billing' },
  { value: 'research', label: 'Do research', description: 'Read, compare and report' },
  { value: 'empty', label: 'Something else', description: 'Start with an empty agent' },
];

/** First run: name the workspace, invite people, pick the first agent and say how much it may do. */
function SetUp({ headingRef, createWorkspace, cancel }: Pick<AccountProps, 'headingRef' | 'createWorkspace' | 'cancel'>) {
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState('');
  const [people, setPeople] = React.useState<string[]>([]);
  const [job, setJob] = React.useState('close');
  const [level, setLevel] = React.useState<AutonomyLevel>('confirm');
  const [error, setError] = React.useState('');
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useImperativeHandle(headingRef, () => heading.current!);
  const move = (to: number) => { setStep(to); requestAnimationFrame(() => heading.current?.focus()); };
  const next = () => {
    if (step === 0 && !name.trim()) { setError('Give the workspace a name.'); return; }
    if (step < SETUP_STEPS.length - 1) move(step + 1);
    else createWorkspace({ name: name.trim(), invited: people.length, agent: SETUP_JOBS.find((j) => j.value === job)!.label });
  };
  const [title, lead] = [
    ['Name your workspace', 'Usually your company or your team.'],
    ['Who should be in it?', 'They can approve what agents do. You can also do this later.'],
    ['What should your first agent do?', 'You can change its instructions and add more agents any time.'],
    ['How much may it do alone?', 'Start careful. You can loosen this once you have seen it work.'],
  ][step];
  return (
    <AccountFrame width={520}>
      <Stepper steps={SETUP_STEPS} current={step} onStepClick={move} />
      <Title headingRef={heading} lead={lead}>{title}</Title>
      <form aria-labelledby="pxs-title" noValidate style={{ ...formGap, gap: 22 }} onSubmit={(e) => { e.preventDefault(); next(); }}>
        {step === 0 ? <TextField label="Workspace name" autoComplete="organization" value={name} onChange={(v) => { setName(v); setError(''); }} error={error || undefined} placeholder="Harbor Coffee" /> : null}
        {step === 1 ? <TagsInput label="Email addresses" value={people} onChange={setPeople} placeholder="name@company.com" hint="Press Enter after each one." validate={(v) => (isEmail(v) ? null : `${v} isn’t an email address.`)} /> : null}
        {step === 2 ? <RadioGroup label="Job" variant="cards" columns={2} value={job} onChange={setJob} options={SETUP_JOBS} /> : null}
        {step === 3 ? <AutonomySetting label="Autonomy" value={level} onChange={setLevel} /> : null}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          {step ? <Button variant="ghost" onClick={() => move(step - 1)}>Back</Button> : cancel ? <Button variant="ghost" onClick={cancel}>Cancel</Button> : <span />}
          <Button type="submit" variant="primary">{step === SETUP_STEPS.length - 1 ? 'Open the workspace' : step === 1 && !people.length ? 'Skip for now' : 'Continue'}</Button>
        </div>
      </form>
    </AccountFrame>
  );
}

const CSS = `
  .pxs { --radius-card: 12px; }
  /* Paragraphs in a message keep the size of the lists beside them. */
  .pxs [data-pix-markdown] p { font-size: inherit; line-height: inherit; color: inherit; }
  .pxs-row:hover, .pxs-card:hover { background: var(--surface-alt, #fafaf9) !important; }
  .pxs-chip:hover { color: var(--fg1, #1c1917) !important; border-color: var(--fg3, #6f6f7a) !important; }
  .pxs-ask:has(textarea:focus-visible) { box-shadow: 0 0 0 2px var(--focus-ring, #2563eb); }
  .pxs-row:focus-visible, .pxs-card:focus-visible, .pxs-link:focus-visible, .pxs-menu:focus-visible, .pxs-chip:focus-visible, .pxs-icon-btn:focus-visible, .pxs-menu-btn:focus-visible { outline: 2px solid var(--focus-ring, #2563eb); outline-offset: -2px; }
  .pxs-link:hover { color: var(--fg1, #1c1917) !important; text-decoration: underline; }
  .pxs-scrim { display: none; }
  @media (max-width: 899px) { .pxs-aside { display: none !important; } }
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
`;

/** What a new person sees first. Keep it short, and point at what they will use today. */
const TOUR: WalkthroughStep[] = [
  { title: 'A quick look around', body: 'Four things to know before your agents start. It takes a minute, and you can skip it.', media: <Illustration name="agent" size={170} />, nextLabel: 'Show me' },
  { target: '#pxs-waiting', title: 'Agents stop here for you', body: 'When an agent wants to pay, send or go past a limit, it waits on this list until you decide.' },
  { target: '#pxs-ask-bar', title: 'Ask instead of looking', body: 'Type or say a question about your agents, tasks or team. The answer takes you to the right page.' },
  { target: '.pxs-nav [role="tree"]', title: 'One channel for each job', body: 'Open one to see the agent’s plan and talk to it. A dot means something is new.', placement: 'right', optional: true },
  { target: '#pxs-search', title: 'Find anything', body: 'Search every page, channel and task from here.', placement: 'bottom' },
];

// --- app -----------------------------------------------------------------------
function StarterApp() {
  const [place, setPlace] = React.useState<Route>(HOME);
  // The demo starts signed in. Read this from your session instead.
  const [signedIn, setSignedIn] = React.useState(true);
  const [me, setMe] = React.useState<Me>({ name: ME, email: 'ana@northwind.example' });
  const [twoStep, setTwoStep] = React.useState(false);
  const [members, setMembers] = React.useState(MEMBERS);
  const [inviting, setInviting] = React.useState(false);
  const [ai, setAi] = React.useState(AI_DEFAULTS);
  const [searching, setSearching] = React.useState(false);
  const [inbox, setInbox] = React.useState(INBOX);
  const [tasks, setTasks] = React.useState(TASKS);
  const [chats, setChats] = React.useState(CHATS);
  const [macro, setMacro] = React.useState(MACRO);
  const [touring, setTouring] = React.useState(false);
  const [decided, setDecided] = React.useState<Record<string, 'approved' | 'rejected'>>({});
  const [theme, setTheme] = React.useState<Theme>('system');
  const [look, setLook] = React.useState<Look>({});
  const [workspaces, setWorkspaces] = React.useState(WORKSPACES);
  const [workspaceId, setWorkspaceId] = React.useState(WORKSPACES[0].id);
  const workspace = workspaces.find((w) => w.id === workspaceId) ?? workspaces[0];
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
    const sync = () => setPlace(parseRoute(window.location.hash));
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  // Dialogs, menus and toasts are drawn in <body>, so the colors go on the page as well.
  React.useEffect(() => {
    const root = document.documentElement;
    const before = { accent: root.dataset.accent, neutral: root.dataset.neutral };
    if (look.accent) root.dataset.accent = look.accent;
    if (look.neutral) root.dataset.neutral = look.neutral;
    return () => {
      for (const key of ['accent', 'neutral'] as const) {
        if (before[key]) root.dataset[key] = before[key];
        else delete root.dataset[key];
      }
    };
  }, [look]);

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
    setPlace(r);
    setNavOpen(false);
  }, []);

  // After a navigation, move focus to the new page's heading for keyboard and
  // screen reader users.
  React.useEffect(() => {
    if (!arrived) return;
    if (touring) return; // the walkthrough holds the focus
    document.querySelector('.pxs-account, #pxs-content')?.scrollTo({ top: 0 });
    // Account pages start in their first field. On phones only a code does, so the keyboard doesn't cover a form.
    const field = document.querySelector<HTMLElement>(`.pxs-account input[autocomplete="one-time-code"]${mobile ? '' : ', .pxs-account form input'}`);
    (field ?? headingRef.current)?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on arrival, not when the window is resized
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

  // Signed out, every page of the app asks to sign in first and is opened after.
  const accountPage: AccountPage | undefined = place.page ?? (signedIn ? undefined : 'sign-in');
  const route: AppRoute = place.page ? HOME : place;
  const enter = () => {
    setSignedIn(true);
    go(route);
  };
  const showAround = () => {
    go(HOME);
    setTouring(true);
  };
  const createWorkspace = ({ name, invited, agent }: { name: string; invited: number; agent: string }) => {
    const id = `ws-${workspaces.length}`;
    setWorkspaces((all) => [...all, { id, name, description: `Free plan · ${invited + 1} ${invited ? 'members' : 'member'}`, initials: name.slice(0, 2).toUpperCase() }]);
    setWorkspaceId(id);
    setSignedIn(true);
    // A new workspace starts with a look around. Save on their account that they have seen it, so it comes up once.
    showAround();
    toast({ tone: 'truth', title: `${name} is ready`, description: `First agent: ${agent.toLowerCase()}. The demo data is the same in every workspace.` });
  };
  const signOut = () => {
    setSignedIn(false);
    go({ page: 'sign-in' });
    toast({ title: 'You’re signed out' });
  };
  const invite = () => {
    go({ area: 'settings', view: 'team' });
    setInviting(true);
  };
  const account: MenuItem[] = [
    { heading: me.email },
    { label: 'Profile', onSelect: () => go({ area: 'settings', view: 'profile' }) },
    { label: 'Security', onSelect: () => go({ area: 'settings', view: 'security' }) },
    { label: 'Invite people', onSelect: invite },
    { label: 'Show me around', onSelect: showAround },
    { separator: true },
    { label: 'Sign out', onSelect: signOut },
  ];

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

  const settleMacro: PageProps['settleMacro'] = (verdict, values) => {
    if (values) setMacro(values);
    setDecided(({ [MACRO_ID]: _before, ...rest }) => (verdict ? { ...rest, [MACRO_ID]: verdict } : rest));
    const answer = verdict === 'approved' ? `Sent to the leads with a refund of $${values?.refund}. I’ll use it for late deliveries from now on.` : `I’ll redraft it with a refund of $${ai.limit} or less and ask you again.`;
    setChats((all) => {
      const thread = all.escalations.filter((m) => m.id !== 'settled');
      return { ...all, escalations: verdict ? [...thread, { id: 'settled', who: 'Concierge', agent: true, at: 'now', text: answer }] : thread };
    });
  };

  const reviewCount = CHANNELS.filter((c) => c.status === 'review').length;
  const unread = inbox.some((m) => m.unread);
  const openTasks = tasks.filter((t) => t.owner === ME && !t.done).length;

  const areas: NavRailItem[] = [
    { key: 'home', label: 'Home', icon: <HouseIcon size={20} animation="intent" /> },
    { key: 'agents', label: 'Agents', icon: <AgentIcon size={20} animation="intent" />, badge: reviewCount || undefined },
    { key: 'inbox', label: 'Inbox', icon: <InboxIcon size={20} animation="intent" />, badge: unread || undefined },
    { key: 'tasks', label: 'Tasks', icon: <ListTodoIcon size={20} animation="intent" /> },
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
    children: [
      ...p.channels.map((c) => ({ id: `c:${c.id}`, label: c.name, icon: <HashIcon size={16} />, unread: c.status === 'review' })),
      ...LOCKED.filter((c) => c.project === p.id).map((c) => ({ id: `x:${c.id}`, label: c.name, icon: <LockIcon size={16} /> })),
    ],
  }));
  const selectedTreeId = route.locked ? `x:${route.locked}` : route.channel ? `c:${route.channel}` : route.project ? `p:${route.project}` : null;
  const onTree = (id: string) => {
    const [kind, key] = id.split(':');
    if (kind === 'p') go({ area: route.area, project: key });
    else if (kind === 'x') go({ area: route.area, project: findLocked(key)?.project, locked: key });
    else { const c = findChannel(key); if (c) go(channelRoute(c, route.area)); }
  };

  const project = findProject(route.project);
  const channel = findChannel(route.channel);
  const locked = findLocked(route.locked);
  const crumbs: BreadcrumbItem[] = [{ label: workspace.name, onClick: () => go(HOME) }];
  if (route.missing) crumbs.push({ label: 'Not found' });
  else if (project) {
    crumbs.push({ label: project.name, ...(channel || locked ? { onClick: () => go({ area: route.area, project: project.id }) } : {}) });
    if (channel || locked) crumbs.push({ label: `#${(channel ?? locked)!.name}`, mono: true });
  } else {
    crumbs.push({ label: AREA_LABEL[route.area], onClick: () => go(firstView(route.area)) });
    crumbs.push({ label: VIEWS[route.area].find((v) => v.key === route.view)?.label ?? '' });
  }

  // The breadcrumb is left off Home, where you already are at the top.
  const showCrumbs = !(route.area === 'home' && route.view === 'overview' && !project);

  // Everything the global search finds: every view, project, channel and open task.
  const searchItems: GlobalSearchItem[] = [
    ...AREA_KEYS.flatMap((area) => VIEWS[area].filter((v) => v.key).map((v) => ({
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
    // Handy while you build: every account page. Leave this out of your product.
    ...(Object.keys(ACCOUNT_PAGES) as AccountPage[]).map((key) => ({
      id: `a:${key}`, label: ACCOUNT_PAGES[key], group: 'Account pages', icon: <KeyIcon size={16} />, onSelect: () => go({ page: key }),
    })),
  ];

  const props: PageProps = { go, headingRef, inbox, setInbox, tasks, setTasks, chats, setChats, decided, decide, macro, settleMacro, showAround, theme, setTheme, look, setLook, route, workspace, me, setMe, twoStep, setTwoStep, members, setMembers, inviting, setInviting, invite, ai, setAi, search: () => setSearching(true) };
  let page: React.ReactNode;
  if (route.missing) page = <NotFoundPage {...props} />;
  else if (locked) page = <NoAccessPage key={locked.id} {...props} />;
  else if (channel) page = <ChannelPage key={channel.id} {...props} />;
  else if (project) page = <ProjectPage {...props} />;
  else if (route.area === 'home') page = route.view === 'activity' ? <HomeActivity {...props} /> : <HomeOverview {...props} />;
  else if (route.area === 'agents') page = <AgentsView {...props} />;
  else if (route.area === 'inbox') page = <InboxView key={route.view} {...props} />;
  else if (route.area === 'tasks') page = <TasksView {...props} />;
  else page = <SettingsView key={route.view} {...props} />;

  const drawerHidden = mobile && !navOpen;

  if (accountPage) {
    return (
      <div className="pxs" data-theme={theme === 'system' ? undefined : theme} data-accent={look.accent} data-neutral={look.neutral}
        style={{ display: 'flex', height: 'calc(100dvh - 3.5rem)', minHeight: 560, overflow: 'hidden', background: surface, color: ink, font: `14px ${sans}` }}>
        <AccountPages page={accountPage} go={go} headingRef={headingRef} me={me} setMe={setMe} twoStep={twoStep} enter={enter} createWorkspace={createWorkspace} cancel={signedIn ? () => go(HOME) : undefined} />
        <style>{CSS}</style>
      </div>
    );
  }

  return (
    <div className="pxs" data-theme={theme === 'system' ? undefined : theme} data-accent={look.accent} data-neutral={look.neutral} data-nav-open={navOpen || undefined}
      style={{ position: 'relative', display: 'flex', height: 'calc(100dvh - 3.5rem)', minHeight: 560, overflow: 'hidden', background: 'var(--bg, #ffffff)', color: ink, font: `14px ${sans}` }}>
      <div ref={navRef} className="pxs-nav" inert={drawerHidden || undefined} aria-hidden={drawerHidden || undefined}
        style={{ display: 'flex', flexShrink: 0, background: 'var(--bg, #ffffff)', borderRight: `1px solid ${line}` }}>
        <SecondaryNav
          rail={{
            items: areas,
            footerItems: footerAreas,
            activeKey: route.missing ? undefined : route.area,
            onNavigate: (key) => go(firstView(key as AreaKey)),
            label: 'Areas',
            header: (
              <WorkspaceSwitcher compact workspaces={workspaces} value={workspace.id}
                onChange={(id, ws) => { setWorkspaceId(id); toast({ title: `Switched to ${ws.name}`, description: 'The demo data is the same in every workspace.' }); }}
                onCreate={() => go({ page: 'set-up' })}
                actions={[{ id: 'invite', label: 'Invite people', icon: <UserPlusIcon size={16} />, onSelect: invite }]} />
            ),
          }}
          title={AREA_LABEL[route.area]}
          subtitle={`${workspace.name} workspace`}
          items={views}
          activeKey={route.project || route.missing ? null : route.view ?? null}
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
          <div id="pxs-search">
            <GlobalSearch items={searchItems} variant={mobile ? 'icon' : 'field'} width={260} placeholder="Search pages, projects, channels"
              label="Search the workspace" recent={['c:month-end-close', 'c:invoice-exceptions', 'v:inbox:approvals']} recentLabel="Recent" open={searching} onOpenChange={setSearching} />
          </div>
          <Menu width={210} items={account} trigger={
            <button type="button" className="pxs-menu-btn" aria-label={`Account: ${me.name}`} style={{ display: 'grid', padding: 0, border: 0, borderRadius: 999, background: 'none', cursor: 'pointer' }}>
              <Avatar name={me.name} src={PHOTOS[me.name]} size="sm" status="online" title={me.name} />
            </button>
          } />
          </div>
        </header>
        <main id="pxs-content" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          <div key={routeKey(route)} className="pxs-page" style={{ maxWidth: 1080, margin: '0 auto', padding: 'clamp(16px, 3vw, 28px)' }}>
            {page}
          </div>
        </main>
      </div>

      <Walkthrough steps={TOUR} open={touring} width={330} onOpenChange={(open) => {
        setTouring(open);
        // After set-up there is no button to go back to, so the page's heading takes the focus.
        if (!open) requestAnimationFrame(() => { if (document.activeElement === document.body) headingRef.current?.focus({ preventScroll: true }); });
      }} />
      <style>{CSS}</style>
    </div>
  );
}

export default function StarterPage() {
  return (
    <ThemedShell>
      <ToastProvider placement="bottom">
        <StarterApp />
      </ToastProvider>
    </ThemedShell>
  );
}
