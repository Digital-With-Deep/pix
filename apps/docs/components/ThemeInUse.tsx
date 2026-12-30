'use client';
import * as React from 'react';
import {
  ActivityFeed, ActivityGauge, AIResponse, Alert, ApprovalCard, AvatarField, AvatarGroup, Badge, BadgeGroup, BarChart, Button, ButtonGroup,
  Callout, Checkbox, CloseButton, CopyButton, DataTable, DatePicker, Divider, ExecutionSteps, FeaturedIcon, FileUpload, IconButton,
  InlineCode, LineChart, MetricCard, NavRail, Pagination, PieChart, Progress, PromptInput, RadioGroup, Rating, SearchField, Select, Slider,
  SocialButton, Stack, Stepper, Switch, Tabs, TagsInput, TextField, ThinkingTrace, UsageMeter, VerificationCodeInput,
  type DateRange, type UploadFile,
} from '@pix-ui/react';
import { AgentIcon, HouseIcon, InboxIcon, TraceIcon } from '@pix-ui/icons';

const line = 'var(--border, #e4e4e7)';
const mono = 'var(--font-mono, ui-monospace, Menlo, monospace)';

function Panel({ title, children, wide }: { title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section className={wide ? 'theme-panel theme-panel-wide' : 'theme-panel'} style={{ minWidth: 0, border: `1px solid ${line}`, borderRadius: 'var(--radius-lg, 6px)', padding: 16, background: 'var(--surface, #fff)' }}>
      <h3 style={{ margin: '0 0 12px', font: '600 13px var(--font-sans)', color: 'var(--fg2, #52525b)' }}>{title}</h3>
      {children}
    </section>
  );
}
const col: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 14 };
const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 };
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const SOURCES: UploadFile[] = [
  { id: '1', name: 'refund-policy.pdf', size: 482000, status: 'ready', detail: '24 pages' },
  { id: '2', name: 'vendor-contracts.pdf', size: 9120000, status: 'reading', progress: 62 },
];

/** Components working together the way they do in an app, so a theme can be judged as a whole. Everything here can be used. */
export function ThemeInUse() {
  const [tab, setTab] = React.useState('summary');
  const [retry, setRetry] = React.useState(true);
  const [model, setModel] = React.useState('gpt-5.2');
  const [cadence, setCadence] = React.useState('nightly');
  const [span, setSpan] = React.useState('week');
  const [limit, setLimit] = React.useState(50);
  const [tools, setTools] = React.useState(['search_orders', 'read_invoice']);
  const [range, setRange] = React.useState<DateRange | null>(['2026-12-07', '2026-12-18']);
  const [page, setPage] = React.useState(2);
  const [note, setNote] = React.useState(true);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <Stack gap={6}>
          <div style={{ font: '700 18px var(--font-sans)', letterSpacing: '-0.01em' }}>Evaluation run</div>
          <span style={{ fontSize: 13, color: 'var(--fg2, #52525b)' }}>Started by <InlineCode>nightly_eval</InlineCode></span>
        </Stack>
        <div style={row}>
          <Button variant="ghost" size="sm">Export</Button>
          <Button variant="outline" size="sm">Share</Button>
          <Button variant="filled" size="sm">Run again</Button>
        </div>
      </div>
      <div style={{ marginBottom: 20 }}>
        <Tabs tabs={[{ value: 'summary', label: 'Summary' }, { value: 'findings', label: 'Findings', count: 3 }, { value: 'runs', label: 'Runs' }]} value={tab} onChange={setTab} />
      </div>

      <div className="theme-panels">
        <Panel title="Buttons">
          <div style={col}>
            <div style={row}>
              <Button variant="primary" size="sm">Primary</Button>
              <Button variant="filled" size="sm">Filled</Button>
              <Button variant="outline" size="sm">Outline</Button>
              <Button variant="ghost" size="sm">Ghost</Button>
              <Button variant="destructive" size="sm">Delete</Button>
            </div>
            <div style={row}>
              <ButtonGroup size="sm" label="Period" value={span} onChange={setSpan} items={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
              <CopyButton text="run_8f21c3" label="Copy the run ID" />
              <IconButton label="Edit" variant="outline" size="sm" iconPath="M4 20h4L19 9l-4-4L4 16v4z" />
            </div>
          </div>
        </Panel>
        <Panel title="Badges">
          <div style={col}>
            <div style={row}>
              <Badge tone="accent" dot>Active</Badge>
              <Badge tone="success" dot>Passed</Badge>
              <Badge tone="warning" dot>Review</Badge>
              <Badge tone="danger" dot>Failed</Badge>
              <Badge tone="outline" size="md">run_8f21c3</Badge>
            </div>
            {note ? <div style={{ ...row, flexWrap: 'nowrap' }}><BadgeGroup badge="New" tone="accent">Agents read spreadsheets</BadgeGroup><CloseButton size="sm" label="Hide the note" onClick={() => setNote(false)} /></div> : null}
          </div>
        </Panel>
        <Panel title="Metrics">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <MetricCard label="Runs" value="1,284" delta="+42" deltaType="up" />
            <MetricCard label="Pass rate" value="92.4%" delta="1.8 pts" deltaType="down" valueTone="warning" />
          </div>
        </Panel>
        <Panel title="Fields">
          <div style={col}>
            <TextField label="Run name" defaultValue="Nightly refund check" />
            <AvatarField label="Agent picture" defaultValue="rocket" shape="square" groups={['marks', 'things', 'animals']} />
            <Select aria-label="Model" searchable={false} value={model} onChange={(v) => setModel(v)} options={[{ value: 'gpt-5.2', label: 'gpt-5.2' }, { value: 'claude-4.6', label: 'claude-4.6-sonnet' }]} />
            <SearchField placeholder="Search runs…" width="100%" />
            <TagsInput label="Allowed tools" mono value={tools} onChange={setTools} />
          </div>
        </Panel>
        <Panel title="Choices">
          <div style={col}>
            <RadioGroup value={cadence} onChange={setCadence} options={[{ value: 'nightly', label: 'Nightly', description: 'Run the suite every night' }, { value: 'on-merge', label: 'On merge', description: 'Run on every merge to main' }]} />
            <Checkbox label="Email me the result" defaultChecked />
            <Switch checked={retry} onChange={setRetry} label="Auto-retry on rate limit" />
            <Slider label="Ask above" min={0} max={200} step={10} value={limit} onChange={(v) => setLimit(v)} formatValue={usd} />
          </div>
        </Panel>
        <Panel title="Sign in">
          <div style={col}>
            <SocialButton provider="Google" action="sign-in" fullWidth />
            <Divider label="or" />
            <VerificationCodeInput label="Code from your email" size="sm" groupSize={3} defaultValue="482" />
            <Stepper steps={['Account', 'Team', 'Agent']} current={1} />
          </div>
        </Panel>
        <Panel title="Dates">
          <DatePicker inline presets={[]} mode="range" label="Period" today="2026-12-23" value={range} onChange={setRange} weekStart={1} />
        </Panel>
        <Panel title="Navigation">
          <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
            <NavRail label="Areas" defaultActiveKey="agents" style={{ height: 250, border: `1px solid ${line}` }} items={[{ key: 'home', label: 'Home', icon: <HouseIcon size={20} /> }, { key: 'agents', label: 'Agents', icon: <AgentIcon size={20} />, badge: 3 }, { key: 'inbox', label: 'Inbox', icon: <InboxIcon size={20} />, badge: true }, { key: 'traces', label: 'Traces', icon: <TraceIcon size={20} /> }]} />
            <div style={{ ...col, flex: 1, minWidth: 0 }}>
              <FeaturedIcon tone="accent"><AgentIcon size={20} /></FeaturedIcon>
              <AvatarGroup size="sm" avatars={['Dana Reyes', { name: 'Sam Okafor', tone: 'accent' }, 'Priya N', 'Lee Watts', 'Mara Vos']} max={4} />
              <Rating label="This answer" defaultValue={4} />
              <Pagination variant="simple" total={214} pageSize={20} page={page} onChange={setPage} />
            </div>
          </div>
        </Panel>
        <Panel title="Progress">
          <div style={{ ...col, justifyItems: 'stretch' }}>
            <Progress label="Reading 48 pages" value={62} tone="accent" />
            <UsageMeter label="Tokens this month" used={842000} limit={1000000} />
            <div style={{ display: 'grid', justifyItems: 'center' }}><ActivityGauge label="Goals this week" size={150} items={[{ label: 'Solved', value: 82 }, { label: 'Checked', value: 64 }]} /></div>
          </div>
        </Panel>

        <Panel title="Charts" wide>
          <div className="theme-charts">
            <LineChart bare caption="Solved without a person" hint="Last 7 weeks" height={200} min={0} max={100} formatValue={(n) => `${n}%`} series={[{ label: 'Support agent' }, { label: 'Billing agent' }]} data={[[71, 82], [74, 81], [78, 83], [80, 79], [84, 80], [86, 82], [88, 83]].map((values, i) => ({ label: `W${45 + i}`, values }))} />
            <PieChart bare caption="Spend by agent" center={usd(2390)} centerLabel="December" formatValue={usd} data={[{ label: 'Support', value: 1180 }, { label: 'Research', value: 742 }, { label: 'Invoices', value: 468 }]} />
            <BarChart caption="Runs by month" summary="1,240 executed · 908 passed" series={[{ label: 'Executed', color: 'var(--zinc-300, #d4d4d8)' }, { label: 'Passed', color: 'var(--accent, #10b981)' }]} data={[{ label: 'Jul', values: [180, 150] }, { label: 'Aug', values: [240, 182] }, { label: 'Sep', values: [300, 214] }, { label: 'Oct', values: [520, 362] }]} />
          </div>
        </Panel>
        <Panel title="An agent at work">
          <ExecutionSteps title="Match the November invoices" steps={[{ id: '1', label: 'Read the open invoices', detail: '214 found', status: 'done' }, { id: '2', label: 'Match each to an order', status: 'running' }, { id: '3', label: 'Draft credit requests', status: 'pending' }]} />
          <div style={{ marginTop: 14 }}><ThinkingTrace status="done" steps={[{ kind: 'read', system: 'SAP S/4HANA', label: 'BSEG line items', detail: 'invoice 4500112', duration: '1.2s', state: 'done' }, { kind: 'tool', label: 'get_treaty_certificate', duration: '210ms', state: 'done' }]} /></div>
        </Panel>
        <Panel title="Waiting for a person">
          <ApprovalCard title="Write off a small balance" agent="invoice-agent" target="INV-2291" reason="The customer paid the rest in full." risk="low" reversible changes={[{ field: 'Open amount', before: '$12.40', after: '$0.00' }]} onApprove={() => {}} onReject={() => {}} />
        </Panel>
        <Panel title="Activity">
          <ActivityFeed connected={false} items={[{ actor: 'Research agent', agent: true, action: 'finished', target: 'Competitor pricing', time: '9:41 AM', tone: 'truth' }, { actor: 'Support agent', agent: true, action: 'could not reach', target: 'the order system', time: '9:12 AM', tone: 'claim' }, { actor: 'Priya Nair', action: 'changed the instructions of', target: 'Support agent', time: '8:55 AM' }]} />
        </Panel>
        <Panel title="Ask and answer" wide>
          <div style={col}>
            <AIResponse model="gpt-5.2" duration="4.2s" tokens="2,140 tokens" text="Both runs skipped the certificate read. The difference is one tool call, not one number." citations={[{ label: 'run #0042', note: 'execution trace' }]} onCopy={() => {}} />
            <PromptInput placeholder="Ask a follow-up…" showPlusMenu={false} showModelSelector={false} tools={['Web search', 'Replay run']} activeTools={['Replay run']} rows={2} />
          </div>
        </Panel>
        <Panel title="Files">
          <FileUpload compact files={SOURCES} onAdd={() => {}} onRemove={() => {}} />
        </Panel>
        <Panel title="Claim and truth">
          <div style={col}>
            <Callout tone="claim" title="What the model said" compact>The certificate was read before the rate was applied.</Callout>
            <Callout tone="truth" title="What’s true" compact>The certificate was never fetched.</Callout>
          </div>
        </Panel>
        <Panel title="Notices">
          <div style={col}>
            <Alert tone="fault" title="Benchmarking not available">Decision logic changed between runs.</Alert>
            <Callout tone="info" title="Loading" compact>Every component has a skeleton in its own footprint.</Callout>
          </div>
        </Panel>
        <Panel title="Recent runs" wide>
          <DataTable searchable={false} rowCount={false}
            columns={[
              { key: 'run', label: 'Run', strong: true },
              { key: 'control', label: 'Control' },
              { key: 'verdict', label: 'Verdict', render: (r: { verdict: string }) => (r.verdict === 'Pass' ? <Badge tone="success" dot>Pass</Badge> : <Badge tone="danger" dot>Fail</Badge>) },
              { key: 'amount', label: 'Withholding', numeric: true, align: 'right' },
            ]}
            rows={[{ run: 'wht-treaty-001', control: 'O-WHT-01', verdict: 'Pass', amount: '$4,820.00' }, { run: 'wht-treaty-003', control: 'O-WHT-01', verdict: 'Fail', amount: '$4,820.00' }]} />
        </Panel>
      </div>
      <p style={{ margin: '16px 0 0', font: `12px ${mono}`, color: 'var(--fg3, #6f6f7a)' }}>Claim stays red and truth stays emerald in every theme.</p>
      <style>{`
        .theme-panels { columns: 3 290px; column-gap: 12px; }
        .theme-panel { break-inside: avoid; margin-bottom: 12px; }
        .theme-panel-wide { column-span: all; margin: 12px 0; }
        .theme-charts { display: grid; gap: 24px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); align-items: start; }
      `}</style>
    </div>
  );
}
