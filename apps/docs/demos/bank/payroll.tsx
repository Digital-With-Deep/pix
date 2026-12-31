'use client';
// The Payroll area: home, pay runs, reports, benefits, and what each person sees about their own pay.
import * as React from 'react';
import { ACCOUNTS, COMPANY, ME, MONTHS, PAY_RUNS, PEOPLE, TODAY, addDays, cents, day, fullDay, monthOf, payFor, sum, type PayRun, type Person } from './data';
import { AllocationBar, Amount, Badge, BarChart, Button, Card, DataTable, DescriptionList, EmptyState, MilestoneTrack, RadioGroup, Select, Stack, StatementTable, Switch, type StatementRow } from '@pix-ui/react';
import { useBank } from './store';
import { A, AdminButton, Confirm, DOWNLOAD, Detail, LinkButton, Listing, Money, Screen, Stats, Status, Two, Two2, When, Who, download, muted, rule, text, useMoney, useSay } from './ui';

type Run = PayRun & { net: number; tax: number; benefits: number; employer: number; gross: number; all: number; people: number };
function costOf(r: PayRun, people: Person[]): Run {
  const l = people.filter((p) => p.start <= r.end).map(payFor), of = (k: keyof ReturnType<typeof payFor>) => sum(l.map((x) => x[k]));
  const net = of('net'), tax = of('tax'), benefits = of('benefits'), employer = of('employerTax'), gross = of('gross');
  return { ...r, net, tax, benefits, employer, gross, all: cents(gross + employer), people: l.length };
}
function useRuns() {
  const { state } = useBank();
  const extra = ((state.lists.runs ?? []) as { id: string; name: string; payday: string; amount: number; people: number }[]).map((r): Run => ({ id: r.id, name: r.name, payday: r.payday, start: TODAY, end: TODAY, status: 'Draft', kind: 'One time', net: r.amount, tax: 0, benefits: 0, employer: cents(r.amount * 0.0765), gross: r.amount, all: cents(r.amount * 1.0765), people: r.people }));
  const all = PAY_RUNS.map((r) => costOf(r, state.people));
  return { upcoming: [...extra, ...all.filter((r) => r.payday > TODAY)].sort((a, b) => (a.payday < b.payday ? -1 : 1)), past: all.filter((r) => r.payday <= TODAY) };
}
const track = (r: Run) => {
  const at = [addDays(r.payday, -4), addDays(r.payday, -2), r.payday], now = at.filter((d) => d <= TODAY).length;
  return [{ label: 'Last day to change it', date: day(at[0]) }, { label: 'Money leaves Payroll', date: day(at[1]) }, { label: 'People are paid', date: day(at[2]) }].map((s, i) => ({ ...s, status: i < now ? 'done' as const : i === now ? 'current' as const : 'upcoming' as const }));
};

export function PayrollHome() {
  const { state, flag, can, balance } = useBank(), money = useMoney(), say = useSay(), { upcoming, past } = useRuns(), next = upcoming[0], [team, setTeam] = React.useState<Person | null>(null);
  const months = MONTHS.map((l, m) => { const r = past.filter((x) => monthOf(x.payday) === m); return { label: l, values: [sum(r.map((x) => x.net)), sum(r.map((x) => cents(x.tax + x.employer))), sum(r.map((x) => x.benefits))] }; });
  return (
    <Screen sub="Paydays for the whole team, employees and contractors together." actions={can.move ? <LinkButton to="move/payroll" variant="primary">One-time payroll</LinkButton> : undefined}>
      <Card title={`Next payday, ${fullDay(next.payday)}`} description={`${next.people} people, for ${day(next.start)} to ${day(next.end)}`} action={<LinkButton size="sm" to={next.kind === 'Regular' ? `payroll/runs/${next.id}` : 'payroll/runs'}>Review</LinkButton>}>
        <Stack gap={20}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '8px 28px' }}><Amount value={next.all} size="xl" /><p style={text(13, 400, muted)}>Payroll holds {money(balance('payroll'), { cents: true })}. {balance('payroll') >= next.all ? 'That covers it.' : 'Top it up before the money leaves.'}</p></div>
          <MilestoneTrack label="Next payday" steps={track(next)} />
          <Switch divider label="Run payroll by itself" description={state.flags['autopay-payroll'] ? 'On. It goes out as planned unless someone changes it.' : 'Off. An admin approves each payday.'} checked={state.flags['autopay-payroll']} disabled={!can.move} onChange={(v) => { flag('autopay-payroll', v); say(v ? 'Payroll runs by itself' : 'You approve each payday'); }} />
        </Stack>
      </Card>
      <Card title="Paid this year"><BarChart bare stacked height={230} series={[{ label: 'To people', color: 'var(--accent-solid, #047857)' }, { label: 'Taxes', color: 'var(--chart-2, #ea580c)' }, { label: 'Benefits', color: 'var(--chart-4, #7c3aed)' }]} data={months} formatValue={(v) => money(v)} /></Card>
      <DataTable caption="Team" searchable={false} rows={state.people} onRowClick={(p: Person) => setTeam(p)} rowLabel={(p: Person) => p.name} columns={[{ key: 'name', label: 'Person', render: (p) => <Who name={p.name} sub={p.title} /> }, { key: 'kind', label: 'Kind', hideBelow: 560 }, { key: 'location', label: 'Works in', hideBelow: 760 }, { key: 'pay', label: 'Pay', align: 'right', render: (p) => <Two a={<Money value={p.pay} cents={false} />} b={`a${p.per === 'hour' ? 'n' : ''} ${p.per}`} /> }]} />
      {team ? <PersonDetail p={team} onClose={() => setTeam(null)} /> : null}
    </Screen>
  );
}
function PersonDetail({ p, onClose }: { p: Person; onClose: () => void }) {
  const x = payFor(p);
  return <Detail open onClose={onClose} title={p.name} sub={p.title} items={[{ label: 'Kind', value: p.kind }, { label: 'Department', value: p.department }, { label: 'Works in', value: p.location }, { label: 'Started', value: day(p.start) }, { label: 'Reports to', value: p.manager, empty: 'Nobody' }, { label: 'Pay', value: <><Money value={p.pay} cents={false} /> {p.per === 'hour' ? 'an hour' : 'a year'}</> }]}><Card title="A usual payday"><DescriptionList layout="between" size="sm" items={[{ label: 'Before tax', value: <Money value={x.gross} /> }, { label: 'Tax', value: <Money value={-x.tax} /> }, { label: 'Benefits', value: <Money value={-x.benefits} /> }, { label: 'Paid out', value: <Money value={x.net} strong /> }]} /></Card></Detail>;
}

export function PayRuns() {
  const { upcoming, past } = useRuns(), [tab, setTab] = React.useState('next'), { dropRow } = useBank(), say = useSay();
  return (
    <Screen actions={<LinkButton to="move/payroll">One-time payroll</LinkButton>} tabs={[{ value: 'next', label: 'Coming up', count: upcoming.length }, { value: 'past', label: 'Past' }]} tab={tab} onTab={setTab}>
      <DataTable searchable={false} rows={tab === 'next' ? upcoming : past} pageSize={12} columns={[{ key: 'payday', label: 'Payday', sortable: true, render: (r) => <Two a={r.kind === 'Regular' ? <A to={`payroll/runs/${r.id}`}>{day(r.payday)}</A> : day(r.payday)} b={r.name} /> }, { key: 'start', label: 'For', hideBelow: 640, render: (r) => (r.kind === 'Regular' ? `${day(r.start)} to ${day(r.end)}` : 'One time') }, { key: 'people', label: 'People', align: 'right', numeric: true, hideBelow: 560 }, { key: 'all', label: 'Total cost', align: 'right', numeric: true, sortable: true, render: (r) => <Money value={r.all} /> }, { key: 'status', label: 'Status', align: 'right', render: (r) => (r.kind === 'One time' ? <Button size="sm" variant="ghost" onClick={() => { dropRow('runs', r.id); say('One-time payroll canceled'); }}>Cancel</Button> : <Status s={r.status} />) }]} />
    </Screen>
  );
}
export function PayRunPage({ id }: { id: string }) {
  const { state, flag, can } = useBank(), say = useSay(), { upcoming, past } = useRuns(), r = [...upcoming, ...past].find((x) => x.id === id), [skip, setSkip] = React.useState(false), [who, setWho] = React.useState<Person | null>(null);
  if (!r) return null;
  const skipped = state.flags[`skip-${id}`], soon = r.payday > TODAY;
  return (
    <Screen pin={false} title={`Payday, ${day(r.payday)}`} crumb={[{ label: 'Pay runs', to: 'payroll/runs' }, { label: day(r.payday) }]} sub={`${r.name}, for ${day(r.start)} to ${day(r.end)}`} actions={soon ? skipped ? <Badge>Skipped</Badge> : <AdminButton variant="outline" onClick={() => setSkip(true)}>Skip this payday</AdminButton> : <Button variant="outline" iconPath={DOWNLOAD} onClick={() => download(`payday-${r.payday}`, state.people.map((p) => ({ name: p.name, ...payFor(p) })))}>Export</Button>}>
      <Card><MilestoneTrack label="Payday" steps={track(r)} /></Card>
      <Two2>
        <Card title="What it costs"><Amount value={r.all} size="xl" /><AllocationBar style={{ marginTop: 14 }} label="What it costs" items={[{ label: 'To people', value: r.net }, { label: 'Taxes held back', value: r.tax }, { label: 'Your share of taxes', value: r.employer }, { label: 'Benefits', value: r.benefits }]} formatValue={(v) => `$${v.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} /></Card>
        <Card title="What leaves the account"><DescriptionList layout="between" items={[{ label: `Pay, on ${day(addDays(r.payday, -2))}`, value: <Money value={cents(r.net)} /> }, { label: `Taxes, on ${day(addDays(r.payday, -2))}`, value: <Money value={cents(r.tax + r.employer)} /> }, { label: 'Benefits, at month end', value: <Money value={r.benefits} /> }, { label: 'From', value: ACCOUNTS[1].name }]} /></Card>
      </Two2>
      <DataTable caption="Who is paid" rows={state.people} searchPlaceholder="Search people" onRowClick={(p: Person) => setWho(p)} rowLabel={(p: Person) => p.name} columns={[{ key: 'name', label: 'Person', render: (p) => <Who name={p.name} sub={p.kind} /> }, { key: 'gross', label: 'Before tax', align: 'right', hideBelow: 560, render: (p) => <Money value={payFor(p).gross} /> }, { key: 'tax', label: 'Tax', align: 'right', hideBelow: 700, render: (p) => <Money value={payFor(p).tax} /> }, { key: 'net', label: 'Paid out', align: 'right', render: (p) => <Money value={payFor(p).net} strong /> }]} footer={(c) => (c.key === 'name' ? 'Total' : c.key === 'gross' ? <Money value={r.gross} /> : c.key === 'tax' ? <Money value={r.tax} /> : c.key === 'net' ? <Money value={r.net} /> : null)} />
      {who ? <PersonDetail p={who} onClose={() => setWho(null)} /> : null}
      {skip ? <Confirm title={`Skip ${day(r.payday)}?`} body={`${r.people} people aren’t paid that day. Run a one-time payroll later to make up for it.`} yes="Skip it" onYes={() => { flag(`skip-${id}`, true); say('Payday skipped'); }} onClose={() => setSkip(false)} /> : null}
      {!can.move ? <p style={text(13, 400, muted)}>Only admins can change a payday.</p> : null}
    </Screen>
  );
}

const REPORTS = [{ value: 'journal', label: 'Payroll journal' }, { value: 'summary', label: 'Summary' }, { value: 'tax', label: 'Tax to pay' }, { value: 'roster', label: 'Team list' }];
export function PayReports() {
  const { state } = useBank(), { past } = useRuns(), [tab, setTab] = React.useState('journal'), [q, setQ] = React.useState('3');
  const inQ = past.filter((r) => Math.floor(monthOf(r.payday) / 3) === Number(q)), months = [0, 1, 2].map((i) => Number(q) * 3 + i), cols = [...months.map((m) => ({ key: `m${m}`, label: MONTHS[m] })), { key: 't', label: 'Quarter' }];
  const by = (f: (r: Run) => number) => { const v = months.map((m) => sum(inQ.filter((r) => monthOf(r.payday) === m).map(f))); return [...v, sum(v)]; };
  const rows: StatementRow[] = tab === 'tax' ? [{ id: 'f', label: 'Federal', hideWhenOpen: true, values: by((r) => cents(r.tax * 0.72 + r.employer)), children: [{ label: 'Income tax held back', values: by((r) => cents(r.tax * 0.72)) }, { label: 'Social Security and Medicare, your share', values: by((r) => r.employer) }, { label: 'Total federal', values: by((r) => cents(r.tax * 0.72 + r.employer)), total: true }] }, { id: 's', label: 'State income tax', values: by((r) => cents(r.tax * 0.28)) }, { id: 'a', label: 'All taxes', values: by((r) => cents(cents(r.tax * 0.72 + r.employer) + cents(r.tax * 0.28))), total: true }]
    : [{ id: 'g', label: 'Pay', hideWhenOpen: true, values: by((r) => r.gross), children: [{ label: 'Paid out', values: by((r) => r.net) }, { label: 'Taxes held back', values: by((r) => r.tax) }, { label: 'Benefits held back', values: by((r) => r.benefits) }, { label: 'Total pay', values: by((r) => r.gross), total: true }] }, { id: 'e', label: 'Your share of taxes', values: by((r) => r.employer) }, { id: 'a', label: 'What payroll cost', values: by((r) => r.all), total: true }];
  const lines = inQ.flatMap((r) => state.people.filter((p) => p.start <= r.end).map((p) => ({ id: `${r.id}-${p.id}`, payday: r.payday, name: p.name, ...payFor(p) })));
  const file = () => (tab === 'roster' ? download('team', state.people.map(({ name, title, kind, location, start }) => ({ name, title, kind, location, start }))) : download(`payroll-${tab}`, tab === 'journal' ? lines : inQ.map(({ payday, gross, tax, benefits, employer, net }) => ({ payday, gross, tax, benefits, employer, net }))));
  return (
    <Screen tabs={REPORTS} tab={tab} onTab={setTab} actions={<>{tab !== 'roster' ? <Select aria-label="Quarter" value={q} onChange={setQ} searchable={false} options={[0, 1, 2, 3].map((n) => ({ value: String(n), label: `Q${n + 1} 2026` }))} style={{ width: 130 }} /> : null}<Button variant="outline" iconPath={DOWNLOAD} onClick={file}>Export</Button></>}>
      {tab === 'journal' ? <Listing key={q} rows={lines} noun="payslip" searchKeys={['name']} filters={[{ key: 'name', label: 'Person', options: PEOPLE.map((p) => p.name) }]} groupBy={(l) => day(l.payday)} columns={[{ key: 'name', label: 'Person' }, { key: 'gross', label: 'Before tax', align: 'right', hideBelow: 480, render: (l) => <Money value={l.gross} /> }, { key: 'tax', label: 'Tax', align: 'right', hideBelow: 640, render: (l) => <Money value={l.tax} /> }, { key: 'benefits', label: 'Benefits', align: 'right', hideBelow: 760, render: (l) => <Money value={l.benefits} /> }, { key: 'net', label: 'Paid out', align: 'right', render: (l) => <Money value={l.net} strong /> }]} footer={(c, l) => (c.key === 'name' ? 'Total' : <Money value={sum(l.map((x) => x[c.key as 'gross' | 'tax' | 'benefits' | 'net']))} />)} />
        : tab === 'roster' ? <Listing rows={state.people} noun="person" searchKeys={['name', 'title', 'department']} columns={[{ key: 'name', label: 'Person', render: (p) => <Who name={p.name} sub={p.title} /> }, { key: 'kind', label: 'Kind', hideBelow: 520 }, { key: 'location', label: 'Works in', hideBelow: 700 }, { key: 'start', label: 'Started', align: 'right', render: (p) => <When d={p.start} /> }]} />
          : <><StatementTable caption={REPORTS.find((r) => r.value === tab)!.label} labelHeading={tab === 'tax' ? 'Tax' : 'Part'} columns={cols} rows={rows} /><p style={text(12, 400, muted)}>Sample rates, not a real tax calculation.</p></>}
    </Screen>
  );
}

// --- benefits ---------------------------------------------------------------
const PLANS = [{ id: 'silver', name: 'Alder Silver', kind: 'Medical', month: 412, note: '$2,500 before cover starts' }, { id: 'gold', name: 'Alder Gold', kind: 'Medical', month: 568, note: '$900 before cover starts' }, { id: 'dental', name: 'Alder Dental', kind: 'Dental', month: 38, note: 'Two cleanings a year' }, { id: 'vision', name: 'Alder Vision', kind: 'Vision', month: 11, note: 'New glasses every two years' }];
export function Benefits() {
  const { state, flag, can } = useBank(), say = useSay(), [tab, setTab] = React.useState('now'), staff = state.people.filter((p) => p.kind === 'Employee'), [end, setEnd] = React.useState(false), sent = state.flags['benefits-reminder'];
  const plans = PLANS.map((p) => ({ ...p, people: { silver: 3, gold: 3, dental: 5, vision: 4 }[p.id]! })), cost = sum(plans.map((p) => p.month * p.people));
  return (
    <Screen sub="Health cover for employees, paid half by the company." tabs={[{ value: 'now', label: 'Plans now' }, { value: 'next', label: 'For 2027' }, { value: 'past', label: 'Past plans' }]} tab={tab} onTab={setTab}>
      {tab === 'now' ? <><Stats items={[{ label: 'A month', value: <Money value={cost} cents={false} /> }, { label: 'Company pays', value: <Money value={cost / 2} cents={false} /> }, { label: 'People covered', value: `${staff.length} of ${staff.length}` }]} /><DataTable searchable={false} rows={plans} columns={[{ key: 'name', label: 'Plan', render: (p) => <Two a={p.name} b={p.note} /> }, { key: 'kind', label: 'Kind', hideBelow: 520 }, { key: 'people', label: 'People', align: 'right', numeric: true }, { key: 'month', label: 'Each, a month', align: 'right', render: (p) => <Money value={p.month} cents={false} /> }]} /></>
        : tab === 'next' ? <><Card title="Choosing plans for 2027" action={<AdminButton size="sm" variant="outline" onClick={() => { flag('benefits-reminder', true); say('Two people reminded'); }}>{sent ? 'Remind again' : 'Remind the rest'}</AdminButton>}><MilestoneTrack label="Enrollment" steps={[{ label: 'Plans picked', date: 'Dec 1', status: 'done' }, { label: 'People choose', date: 'Until Jan 8', note: '4 of 6 have', status: 'current' }, { label: 'Cover starts', date: 'Feb 1, 2027' }]} /></Card><DataTable searchable={false} rows={staff.map((p, i) => ({ id: p.id, name: p.name, title: p.title, plan: i === 2 || i === 5 ? '' : i % 2 ? 'Alder Silver' : 'Alder Gold' }))} columns={[{ key: 'name', label: 'Person', render: (p) => <Who name={p.name} sub={p.title} /> }, { key: 'plan', label: 'Chose', align: 'right', render: (p) => p.plan || <Badge tone="warning">Not yet</Badge> }]} />{can.move ? <span><Button variant="outline" onClick={() => setEnd(true)}>Close enrollment early</Button></span> : null}</>
          : <DataTable searchable={false} rows={[{ id: '1', name: 'Fernbank Silver', year: '2025', people: 6 }, { id: '2', name: 'Fernbank Silver', year: '2024', people: 4 }]} columns={[{ key: 'name', label: 'Plan' }, { key: 'year', label: 'Year' }, { key: 'people', label: 'People', align: 'right', numeric: true }]} />}
      {end ? <Confirm title="Close enrollment early?" body="Two people haven’t chosen. They would keep the plan they have now." yes="Close it" onYes={() => { flag('benefits-closed', true); say('Enrollment is closed'); }} onClose={() => setEnd(false)} /> : null}
    </Screen>
  );
}
function Offer({ name, title, body, steps, done }: { name: string; title: string; body: string; steps: string[]; done: string }) {
  const { state, flag } = useBank(), say = useSay(), on = state.flags[name];
  return <Screen>{on ? <Card title={done} action={<Badge tone="success">Asked for</Badge>}><MilestoneTrack label="What happens next" steps={steps.map((label, i) => ({ label, status: i ? i === 1 ? 'current' : 'upcoming' : 'done' }))} /></Card> : <EmptyState icon="shield" title={title} body={body} actions={<AdminButton onClick={() => { flag(name, true); say(done); }}>Set it up</AdminButton>} />}</Screen>;
}
export const Retirement = () => <Offer name="retirement" title="No retirement plan yet" body="People could save part of each payday, and the company can add to it. Six employees could join." steps={['You asked for it', 'A plan is drafted for you', 'You choose what the company adds', 'People join']} done="Retirement plan started" />;
export const Injury = () => <Offer name="injury" title="No injury cover through Larkwell" body="Cobalt Kiln has a policy with Northpine Insurance today. Moving it here ties the price to each payday, so nothing is owed at the end of the year." steps={['You asked for it', 'Two quotes are prepared', 'You pick one', 'Cover starts']} done="Quotes on their way" />;

// --- one person's own pay ---------------------------------------------------
const TABS = [{ value: 'slips', label: 'Payslips' }, { value: 'pay', label: 'Pay' }, { value: 'work', label: 'Work details' }, { value: 'tax', label: 'Tax details' }];
export function MyPay() {
  const { state } = useBank(), { past, upcoming } = useRuns(), [tab, setTab] = React.useState('slips'), [slip, setSlip] = React.useState<Run | null>(null), me = state.people.find((p) => p.name === ME)!, x = payFor(me), n = past.length;
  return (
    <Screen sub={`What ${COMPANY} pays you.`} tabs={TABS} tab={tab} onTab={setTab}>
      {tab === 'slips' ? <><Stats items={[{ label: `Next, on ${day(upcoming.find((r) => r.kind === 'Regular')!.payday)}`, value: <Money value={x.net} /> }, { label: 'Paid out in 2026', value: <Money value={cents(x.net * n)} /> }, { label: 'Tax in 2026', value: <Money value={cents(x.tax * n)} /> }]} /><DataTable searchable={false} rows={past} pageSize={12} onRowClick={(r: Run) => setSlip(r)} rowLabel={(r: Run) => day(r.payday)} columns={[{ key: 'payday', label: 'Payday', render: (r) => day(r.payday) }, { key: 'g', label: 'Before tax', align: 'right', hideBelow: 480, render: () => <Money value={x.gross} /> }, { key: 'n', label: 'Paid out', align: 'right', render: () => <Money value={x.net} strong /> }]} /></>
        : tab === 'pay' ? <Two2><Card title="Salary"><Amount value={me.pay} size="xl" cents={false} /><p style={{ ...text(13, 400, muted), marginTop: 4 }}>A year, paid twice a month</p></Card><Card title="Extras"><DescriptionList layout="between" items={[{ label: 'Phone, each month', value: <Money value={60} /> }, { label: 'Expenses to pay back', value: <Money value={sum(state.reimbursements.filter((r) => r.who === ME && r.status === 'Approved').map((r) => r.amount))} /> }]} /></Card></Two2>
          : tab === 'work' ? <Card><DescriptionList items={[{ label: 'Title', value: me.title }, { label: 'Department', value: me.department }, { label: 'Kind', value: 'Employee, full time' }, { label: 'Works in', value: me.location }, { label: 'Started', value: day(me.start) }, { label: 'Paid into', value: 'Checking ending 0021', hint: 'A sample account' }]} /></Card>
            : <Two2><Card title="Federal"><DescriptionList layout="between" items={[{ label: 'Files as', value: 'Single' }, { label: 'Dependents', value: <Money value={0} cents={false} /> }, { label: 'Extra held back', value: <Money value={0} cents={false} /> }]} /></Card><Card title="Oregon"><DescriptionList layout="between" items={[{ label: 'Files as', value: 'Single' }, { label: 'Allowances', value: '1' }]} /></Card></Two2>}
      {slip ? <Detail open onClose={() => setSlip(null)} title={`Payslip, ${day(slip.payday)}`} sub={`${day(slip.start)} to ${day(slip.end)}`} amount={x.net} status="Paid" actions={<Button size="sm" variant="outline" iconPath={DOWNLOAD} onClick={() => download(`payslip-${slip.payday}`, [{ payday: slip.payday, ...x }])}>Save</Button>}><StatementTable caption="Payslip" labelHeading="Line" columns={[{ key: 'a', label: 'Amount' }]} rows={[{ label: 'Pay', values: [x.gross] }, { label: 'Federal tax', values: [-cents(x.tax * 0.72)] }, { label: 'Oregon tax', values: [-cents(x.tax - cents(x.tax * 0.72))] }, { label: 'Benefits', values: [-x.benefits] }, { label: 'Paid out', values: [x.net], total: true }]} /></Detail> : null}
    </Screen>
  );
}
export function MyBenefits() {
  const { state, update } = useBank(), say = useSay(), saved = String((state.lists.plan ?? [])[0]?.plan ?? 'gold'), [pick, setPlan] = React.useState<string | null>(null), plan = pick ?? saved;
  return (
    <Screen sub="Your cover now, and your choice for 2027.">
      <Card title="Covered now" padding="none">{PLANS.slice(1).map((p, i) => <div key={p.id} style={{ display: 'flex', gap: 12, padding: '12px 18px', borderTop: i ? rule : 0 }}><span style={{ flex: 1 }}><Two a={p.name} b={p.note} /></span><Two a={<Money value={p.month / 2} />} b="a month from you" /></div>)}</Card>
      <Card title="Your medical plan for 2027" description="Choose by Jan 8. Cover starts Feb 1." footer={<Button disabled={plan === saved} onClick={() => { update((s) => ({ lists: { ...s.lists, plan: [{ id: 'plan', plan }] } })); say('Choice saved', 'You can change it until Jan 8.'); }}>Save choice</Button>}><RadioGroup label="Medical plan" variant="cards" columns={2} value={plan} onChange={setPlan} options={PLANS.slice(0, 2).map((p) => ({ value: p.id, label: p.name, description: p.note, meta: `$${p.month / 2} a month` }))} /></Card>
    </Screen>
  );
}
