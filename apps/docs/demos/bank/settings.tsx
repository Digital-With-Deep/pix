'use client';
// The Settings area: the company, payroll setup, people, security, developers and your own preferences.
import * as React from 'react';
import { AllocationBar, Badge, Button, Callout, Card, DataTable, DescriptionList, Dialog, Grid, MaskedValue, Progress, RadioGroup, Select, Slider, Stack, TextField, TimeBrush, ActivityFeed, AmountField, Avatar, Checkbox } from '@pix-ui/react';
import { ACCOUNTS, BANK, CATEGORIES, COMPANY, DEPARTMENTS, ME, MONTHS, MONTH_NAMES, TODAY, addDays, day, monthOf, moves, type Person, type Role } from './data';
import { useBank } from './store';
import { A, AdminButton, Confirm, DOWNLOAD, Detail, FormDialog, Listing, Money, PLUS, Screen, Stats, Status, Two, Two2, When, Who, download, mono, muted, rule, text, useMoney, useSay, type FieldDef, type Kids, Toggle } from './ui';

const Row = ({ children, first }: { children: Kids; first?: boolean }) => <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px', padding: '14px 18px', borderTop: first ? 0 : rule }}>{children}</div>;
/** A switch that remembers itself by name. */
function Flag({ name, label, sub, start = true, admin, first }: { name: string; label: string; sub?: string; start?: boolean; admin?: boolean; first?: boolean }) {
  const { state, flag, can } = useBank(), on = state.flags[name] ?? start;
  return <Toggle label={label} description={sub} divider={!first} checked={on} disabled={admin && !can.move} onChange={(v) => flag(name, v)} />;
}
/** Details people can edit in a dialog, kept with the demo. */
function Facts({ name, title, items, admin = true }: { name: string; title: string; items: Record<string, string>; admin?: boolean }) {
  const { state, update, can } = useBank(), say = useSay(), [edit, setEdit] = React.useState(false), now = { ...items, ...((state.lists[name] ?? [])[0] as Record<string, string> | undefined) };
  return (
    <Card title={title} action={<Button size="sm" variant="ghost" disabled={admin && !can.move} onClick={() => setEdit(true)}>Edit</Button>}>
      <DescriptionList items={Object.keys(items).map((k) => ({ label: k, value: now[k] }))} />
      {edit ? <FormDialog title={title} sub="Use made-up details." submit="Save" onClose={() => setEdit(false)} fields={Object.keys(items).map((k): FieldDef => ({ key: k, label: k, value: now[k] }))} onSubmit={(v) => { update((s) => ({ lists: { ...s.lists, [name]: [v] } })); say('Saved'); }} /> : null}
    </Card>
  );
}
/** A small list people can add to and take from. */
function Rows({ name, noun, start, cols, fields, add = `Add a ${noun}`, sub }: { name: string; noun: string; start: Record<string, unknown>[]; cols: { key: string; label: string; right?: boolean; hide?: number; render?: (r: Record<string, unknown>) => Kids }[]; fields: FieldDef[]; add?: string; sub?: string }) {
  const { state, update } = useBank(), say = useSay(), [form, setForm] = React.useState(false), [gone, setGone] = React.useState<Record<string, unknown> | null>(null), rows = (state.lists[name] ?? start) as ({ id: string } & Record<string, unknown>)[];
  const set = (l: Record<string, unknown>[]) => update((s) => ({ lists: { ...s.lists, [name]: l } }));
  return (
    <Screen sub={sub} actions={<AdminButton iconPath={PLUS} onClick={() => setForm(true)}>{add}</AdminButton>}>
      <Listing rows={rows} noun={noun} searchKeys={['name']} columns={[...cols.map((c) => ({ key: c.key, label: c.label, align: c.right ? 'right' as const : undefined, hideBelow: c.hide, render: c.render })), { key: 'x', label: '', align: 'right' as const, render: (r) => <Button size="sm" variant="ghost" onClick={() => setGone(r)}>Remove</Button> }]} />
      {gone ? <Confirm title={`Remove ${String(gone.name)}?`} body="You can add it again later." yes="Remove" onYes={() => { set(rows.filter((r) => r.id !== gone.id)); say(`${String(gone.name)} removed`); }} onClose={() => setGone(null)} /> : null}
      {form ? <FormDialog title={add} submit="Add" onClose={() => setForm(false)} fields={fields} onSubmit={(v) => { set([{ id: `r${Date.now()}`, added: TODAY, ...v }, ...rows]); say(`${String(v.name)} added`); }} /> : null}
    </Screen>
  );
}

// --- company ----------------------------------------------------------------
export const CompanyProfile = () => <Screen sub={`What ${BANK} knows about ${COMPANY}.`}><Two2><Facts name="company" title="Company" items={{ 'Legal name': `${COMPANY}, Inc.`, 'Trades as': COMPANY, 'What you do': 'Stoneware for hotels, cafes and homes', Website: 'cobaltkiln.example' }} /><Facts name="address" title="Addresses" items={{ 'Main address': '18 Slip Lane, Portland, OR 97200', 'Mail goes to': '18 Slip Lane, Portland, OR 97200' }} /></Two2><Card title="Registered details"><DescriptionList items={[{ label: 'Kind', value: 'Corporation, Oregon' }, { label: 'Tax ID', value: <MaskedValue value="00-0004182" label="tax ID" />, hint: 'A sample number' }, { label: 'Customer since', value: 'Mar 4, 2021' }]} /></Card></Screen>;
const PLANS = [{ value: 'Bench', label: 'Bench', price: 0, body: 'Accounts, cards, bills and invoices' }, { value: 'Wheel', label: 'Wheel', price: 35, body: 'Adds the books, recurring invoices and approval rules' }, { value: 'Kiln', label: 'Kiln', price: 350, body: 'Adds payroll reports, more agents and a person to call' }];
export function Plan() {
  const { state, update, can } = useBank(), say = useSay(), now = String((state.lists.plans ?? [])[0]?.plan ?? 'Wheel'), [pick, setPick] = React.useState<string | null>(null), p = PLANS.find((x) => x.value === (pick ?? now))!;
  return (
    <Screen>
      <Card title="Your plan" footer={<Button disabled={!pick || pick === now || !can.move} onClick={() => { update((s) => ({ lists: { ...s.lists, plans: [{ id: 'p', plan: pick }] } })); setPick(null); say(`You are on ${pick}`, 'It starts today. Nothing is charged in the demo.'); }}>Switch to {p.label}</Button>}>
        <RadioGroup label="Plan" variant="cards" columns={3} value={pick ?? now} onChange={setPick} options={PLANS.map((x) => ({ value: x.value, label: x.label, description: x.body, meta: x.price ? `$${x.price} a month` : 'Free' }))} />
      </Card>
      <Two2><Card title="This month"><Stack gap={16}><Progress label="Recurring invoices" value={2} max={10} formatValue={() => '2 of 10'} /><Progress label="Agents" value={3} max={5} formatValue={() => '3 of 5'} /><Progress label="People with access" value={8} max={25} formatValue={() => '8 of 25'} /></Stack></Card>
        <Card title="Past charges" padding="none"><DataTable bare searchable={false} rows={[11, 10, 9].map((m) => ({ id: String(m), when: `${MONTHS[m]} 1`, amount: 35 }))} columns={[{ key: 'when', label: 'Date' }, { key: 'plan', label: 'Plan', render: () => 'Wheel' }, { key: 'amount', label: 'Amount', align: 'right', render: (r) => <Money value={r.amount} /> }]} /></Card></Two2>
    </Screen>
  );
}
export function Documents() {
  const { balance } = useBank(), say = useSay();
  const rows = [...ACCOUNTS.flatMap((a) => [11, 10, 9, 8].map((m) => ({ id: `${a.id}-${m}`, name: `${a.name}, ${MONTH_NAMES[m]} 2026`, kind: 'Statement', date: addDays(`2026-${String(m + 1).padStart(2, '0')}-28`, 2) }))), { id: 'l1', name: 'Letter that confirms your account', kind: 'Letter', date: '2026-12-02' }, { id: 't1', name: 'Interest earned, 2025', kind: 'Tax form', date: '2026-01-30' }, { id: 'g1', name: 'Account agreement', kind: 'Agreement', date: '2021-03-04' }];
  return <Screen sub="Statements, letters and tax forms."><Listing rows={rows} noun="document" searchKeys={['name']} sort={{ key: 'date', dir: 'desc' }} filters={[{ key: 'kind', label: 'Kind', options: ['Statement', 'Letter', 'Tax form', 'Agreement'] }, { key: 'date', label: 'Date', type: 'date' }]} columns={[{ key: 'name', label: 'Document', strong: true }, { key: 'kind', label: 'Kind', hideBelow: 560 }, { key: 'date', label: 'Date', sortable: true, hideBelow: 480, render: (r) => <When d={r.date} /> }, { key: 'x', label: '', align: 'right', render: (r) => <Button size="sm" variant="ghost" iconPath={DOWNLOAD} onClick={() => { download(r.id, [{ document: r.name, kind: r.kind, date: r.date, note: `Sample file from the ${BANK} demo`, balance_today: balance(r.id.split('-')[0]) || '' }]); say('Sample file saved'); }}>Save</Button> }]} /></Screen>;
}
export function Categories() {
  const { state, addRow } = useBank(), say = useSay(), [form, setForm] = React.useState(false), rows = [...((state.lists.categories ?? []) as { id: string; name: string }[]), ...CATEGORIES.map((c) => ({ id: c, name: c }))].map((c) => ({ ...c, used: state.txns.filter((t) => t.category === c.name).length }));
  return <Screen sub="People choose from these when they spend." actions={<AdminButton iconPath={PLUS} onClick={() => setForm(true)}>Add a category</AdminButton>}><Listing rows={rows} noun="category" searchKeys={['name']} pageSize={30} columns={[{ key: 'name', label: 'Category', strong: true }, { key: 'used', label: 'Payments this year', align: 'right', numeric: true, sortable: true }, { key: 'on', label: 'People can choose it', align: 'right', render: (c) => <CategorySwitch name={c.name} /> }]} />{form ? <FormDialog title="Add a category" submit="Add" onClose={() => setForm(false)} fields={[{ key: 'name', label: 'Name' }]} onSubmit={(v) => { addRow('categories', { id: `c${Date.now()}`, name: v.name }); say(`${v.name} added`); }} /> : null}</Screen>;
}
function CategorySwitch({ name }: { name: string }) { const { state, flag } = useBank(), key = `cat-${name}`; return <Toggle aria-label={`People can choose ${name}`} checked={state.flags[key] ?? !['Payroll', 'Payroll taxes', 'Transfers', 'Loan payments', 'Interest earned'].includes(name)} onChange={(v) => flag(key, v)} />; }
const APPS = [{ id: 'ledgerly', name: 'Ledgerly', kind: 'Accounting', body: 'Sends each payment with its category and receipt.' }, { id: 'tallybook', name: 'Tallybook', kind: 'Accounting', body: 'A nightly copy of every account.' }, { id: 'parcel', name: 'Parcel Payments', kind: 'Payments', body: 'Shows card sales before they pay out.' }, { id: 'chatter', name: 'Chatter', kind: 'Messages', body: 'Posts approvals where your team talks.' }, { id: 'rosterly', name: 'Rosterly', kind: 'People', body: 'Adds and removes people as they join or leave.' }, { id: 'shelf', name: 'Shelf', kind: 'Files', body: 'Files statements and receipts in your folders.' }];
export function Integrations() {
  const { state, flag, can } = useBank(), say = useSay();
  return <Screen sub="Apps that work with your accounts. These are made up, like the rest of the demo."><Grid min={300} gap={16}>{APPS.map((a) => { const on = state.flags[a.id] ?? (a.id === 'parcel' || a.id === 'chatter'); return <Card key={a.id}><div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span style={{ flex: 1 }}><Who name={a.name} sub={a.kind} /></span>{on ? <Badge tone="success">Connected</Badge> : null}</div><p style={{ ...text(13, 400, muted), margin: '12px 0 14px' }}>{a.body}</p><Button size="sm" variant="outline" disabled={!can.move} onClick={() => { flag(a.id, !on); say(on ? `${a.name} is off` : `${a.name} is connected`); }}>{on ? 'Disconnect' : 'Connect'}</Button></Card>; })}</Grid></Screen>;
}

// --- payroll setup ----------------------------------------------------------
export const PaySchedules = () => <Rows name="schedules" noun="schedule" sub="When people are paid." add="New schedule" start={[{ id: 's1', name: 'Twice a month', when: 'On the 15th and the 28th', people: 8, next: '2027-01-15' }]} fields={[{ key: 'name', label: 'Name' }, { key: 'when', label: 'How often', kind: 'select', options: ['Every week, on Friday', 'Every two weeks, on Friday', 'On the 15th and the 28th', 'On the last day of the month'] }]} cols={[{ key: 'name', label: 'Schedule', render: (r) => <Two a={String(r.name)} b={String(r.when)} /> }, { key: 'people', label: 'People', right: true, render: (r) => String(r.people ?? 0) }, { key: 'next', label: 'Next payday', hide: 520, render: (r) => <When d={r.next as string} /> }]} />;
export const WorkLocations = () => <Rows name="places" noun="location" sub="Where people work decides which taxes apply." add="Add a location" start={[{ id: 'w1', name: 'Portland studio', address: '18 Slip Lane, Portland, OR 97200', people: 5 }, { id: 'w2', name: 'Austin office', address: '210 Pecan Row, Austin, TX 78700', people: 2 }, { id: 'w3', name: 'Remote', address: 'New Mexico', people: 1 }]} fields={[{ key: 'name', label: 'Name' }, { key: 'address', label: 'Address', hint: 'A made-up one' }]} cols={[{ key: 'name', label: 'Location', render: (r) => <Two a={String(r.name)} b={String(r.address)} /> }, { key: 'people', label: 'People', right: true, render: (r) => String(r.people ?? 0) }]} />;
export function TaxAccounts() {
  const { state, flag } = useBank(), say = useSay(), ok = state.flags['tax-nm'], [form, setForm] = React.useState(false);
  return <Screen sub="The agencies payroll taxes go to.">{!ok ? <Callout tone="warn" title="New Mexico needs an account" action={<AdminButton size="sm" onClick={() => setForm(true)}>Add it</AdminButton>}>Kofi Mensah works there. As a contractor nothing is owed yet, and an employee there would need it.</Callout> : null}<DataTable searchable={false} rows={[{ id: 'f', name: 'Federal', what: 'Income tax, Social Security and Medicare', every: 'Twice a month', status: 'Ready' }, { id: 'or', name: 'Oregon', what: 'Income tax and unemployment', every: 'Each quarter', status: 'Ready' }, { id: 'tx', name: 'Texas', what: 'Unemployment', every: 'Each quarter', status: 'Ready' }, { id: 'nm', name: 'New Mexico', what: 'Income tax and unemployment', every: 'Each quarter', status: ok ? 'Ready' : 'Missing' }]} columns={[{ key: 'name', label: 'Agency', render: (r) => <Two a={r.name} b={r.what} /> }, { key: 'every', label: 'Paid', hideBelow: 560 }, { key: 'status', label: 'Status', align: 'right', render: (r) => <Status s={r.status} /> }]} />{form ? <Confirm danger={false} title="Add a sample account for New Mexico?" body="A real setup asks for the number the state gave you. The demo fills one in." yes="Add it" onYes={() => { flag('tax-nm', true); say('New Mexico is ready'); }} onClose={() => setForm(false)} /> : null}</Screen>;
}
export function Signatory() {
  const { state, update, can } = useBank(), say = useSay(), now = String((state.lists.signatory ?? [])[0]?.who ?? ME), [who, setWho] = React.useState<string | null>(null);
  return <Screen sub="The person whose name goes on payroll tax forms."><Card title="Signatory" footer={<Button disabled={!who || who === now || !can.move} onClick={() => { update((s) => ({ lists: { ...s.lists, signatory: [{ id: 's', who }] } })); say(`${who} signs from now on`); setWho(null); }}>Save</Button>}><Stack gap={16}><Who name={now} sub={state.people.find((p) => p.name === now)?.title} /><Select label="Change to" value={who ?? now} onChange={setWho} options={state.people.filter((p) => p.role === 'Admin').map((p) => ({ value: p.name, label: p.name, description: p.title }))} hint="Only admins can sign for the company." /></Stack></Card></Screen>;
}

// --- people -----------------------------------------------------------------
const CAN: Record<Role, string> = { Admin: 'Moves money, sees everything, changes settings', Bookkeeper: 'Sees everything and keeps the books, but can’t move money', Employee: 'Sees their own cards, expenses and pay' };
const ROLES = (Object.keys(CAN) as Role[]).map((r) => ({ value: r, label: r, description: CAN[r] }));
export function Team() {
  const { state, add, patch, remove, can } = useBank(), say = useSay(), [form, setForm] = React.useState(false), [open, setOpen] = React.useState<string | null>(null), [gone, setGone] = React.useState<Person | null>(null), p = state.people.find((x) => x.id === open);
  const admins = state.people.filter((x) => x.role === 'Admin').length;
  return (
    <Screen sub="Who can sign in, and what they can do." actions={<AdminButton iconPath={PLUS} onClick={() => setForm(true)}>Invite someone</AdminButton>}>
      <Listing rows={state.people} noun="person" searchKeys={['name', 'email', 'title']} onOpen={(x) => setOpen(x.id)} openId={open} filters={[{ key: 'role', label: 'Role', options: ['Admin', 'Bookkeeper', 'Employee'] }, { key: 'department', label: 'Department', options: DEPARTMENTS }, { key: 'status', label: 'Status', options: ['Active', 'Invited'] }]} columns={[{ key: 'name', label: 'Person', sortable: true, render: (x) => <Who name={x.name} sub={x.email} /> }, { key: 'department', label: 'Department', hideBelow: 700 }, { key: 'role', label: 'Role', hideBelow: 480 }, { key: 'status', label: 'Status', align: 'right', render: (x) => <Status s={x.status} /> }]} />
      {p ? <Detail open onClose={() => setOpen(null)} title={p.name} sub={p.email} status={p.status} items={[{ label: 'Title', value: p.title }, { label: 'Department', value: p.department }, { label: 'Reports to', value: p.manager, empty: 'Nobody' }, { label: 'Started', value: day(p.start) }, { label: 'Cards', value: state.cards.filter((c) => c.holder === p.name && c.status !== 'canceled').length, action: <A to="cards">See cards</A> }]} actions={p.name === ME ? undefined : <Button size="sm" variant="ghost" disabled={!can.move} onClick={() => setGone(p)}>Remove access</Button>}>
        <RadioGroup label="Role" variant="cards" value={p.role} disabled={!can.move || (p.role === 'Admin' && admins < 2)} onChange={(role) => { patch('people', p.id, { role: role as Role }); say(`${p.name} is now ${role === 'Employee' || role === 'Admin' ? 'an' : 'a'} ${role.toLowerCase()}`); }} options={ROLES} />
      </Detail> : null}
      {gone ? <Confirm title={`Remove access for ${gone.name}?`} body="They are signed out everywhere, and their cards stop. Their past payments stay." yes="Remove access" onYes={() => { state.cards.filter((c) => c.holder === gone.name).forEach((c) => patch('cards', c.id, { status: 'canceled' })); remove('people', gone.id); setOpen(null); say(`${gone.name} no longer has access`); }} onClose={() => setGone(null)} /> : null}
      {form ? <FormDialog title="Invite someone" sub="Use a made-up name. No mail is sent." submit="Send invite" onClose={() => setForm(false)} fields={[{ key: 'name', label: 'Name' }, { key: 'title', label: 'Title' }, { key: 'department', label: 'Department', kind: 'select', options: DEPARTMENTS }, { key: 'role', label: 'Role', kind: 'select', options: ROLES, value: 'Employee' }]} onSubmit={(v) => { add('people', { id: `p${Date.now()}`, name: String(v.name), email: `${String(v.name).split(' ')[0].toLowerCase()}@cobaltkiln.example`, title: String(v.title), department: String(v.department), role: v.role as Role, kind: 'Employee', pay: 0, per: 'year', start: addDays(TODAY, 11), location: 'Portland, OR', status: 'Invited', manager: ME }); say('Invite sent'); }} /> : null}
    </Screen>
  );
}
export function Departments() {
  const { state, addRow } = useBank(), say = useSay(), [form, setForm] = React.useState(false), names = [...DEPARTMENTS, ...(state.lists.departments ?? []).map((d) => String(d.name))];
  const rows = names.map((name) => { const l = state.people.filter((p) => p.department === name); return { id: name, name, people: l.map((p) => p.name).join(', '), n: l.length, spent: state.txns.filter((t) => t.card && moves(t) && l.some((p) => p.name === t.by)).reduce((n, t) => n - t.amount, 0) }; });
  return <Screen actions={<AdminButton iconPath={PLUS} onClick={() => setForm(true)}>Add a department</AdminButton>}><Listing rows={rows} noun="department" searchKeys={['name', 'people']} columns={[{ key: 'name', label: 'Department', render: (r) => <Two a={r.name} b={r.people || 'Nobody yet'} /> }, { key: 'n', label: 'People', align: 'right', numeric: true, hideBelow: 480 }, { key: 'spent', label: 'On cards this year', align: 'right', numeric: true, sortable: true, render: (r) => <Money value={r.spent} cents={false} /> }]} />{form ? <FormDialog title="Add a department" submit="Add" onClose={() => setForm(false)} fields={[{ key: 'name', label: 'Name' }]} onSubmit={(v) => { addRow('departments', { id: `d${Date.now()}`, name: v.name }); say(`${v.name} added`); }} /> : null}</Screen>;
}
export const Advisors = () => <Rows name="advisors" noun="advisor" sub="People outside the company who help with the books or taxes." add="Invite an advisor" start={[{ id: 'a1', name: 'Tandem Accounting', role: 'Keeps the books', added: '2022-02-14' }, { id: 'a2', name: 'Bramble Legal', role: 'Looks, changes nothing', added: '2024-02-01' }]} fields={[{ key: 'name', label: 'Name' }, { key: 'role', label: 'They can', kind: 'select', options: ['Keeps the books', 'Looks, changes nothing'] }]} cols={[{ key: 'name', label: 'Advisor', render: (r) => <Who name={String(r.name)} sub={String(r.role)} /> }, { key: 'added', label: 'Since', hide: 520, render: (r) => <When d={r.added as string} /> }]} />;

// --- security ---------------------------------------------------------------
export function Activity() {
  const { state } = useBank(), money = useMoney(), [range, setRange] = React.useState<[number, number]>([25, 30]), days = Array.from({ length: 31 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);
  const log = React.useMemo(() => [
    { id: 'l1', date: '2026-12-31', actor: 'Restock agent', agent: true, action: 'paid', target: 'Pinecrest Clay Supply, with its own card', kind: 'Money' }, { id: 'l2', date: '2026-12-31', actor: 'Priya Nair', action: 'added', target: 'a journal entry', kind: 'Books' }, { id: 'l3', date: '2026-12-30', actor: 'Theo Lindqvist', action: 'froze', target: 'a card ending 9035, then unfroze it', kind: 'Cards' }, { id: 'l4', date: '2026-12-29', actor: 'Ada Moreno', action: 'signed in', target: 'on a new phone in Portland', kind: 'Sign-in' }, { id: 'l5', date: '2026-12-22', actor: 'Ada Moreno', action: 'invited', target: 'Kofi Mensah', kind: 'People' }, { id: 'l6', date: '2026-12-09', actor: 'Tandem Accounting', action: 'closed', target: 'November', kind: 'Books' },
    ...state.txns.filter((t) => monthOf(t.date) === 11 && t.date.startsWith('2026') && !['Interest'].includes(t.method)).map((t) => ({ id: t.id, date: t.date, actor: t.by ?? (t.amount > 0 && t.category !== 'Transfers' ? t.who : t.how === 'Rule' ? 'Automatic' : 'Priya Nair'), action: t.amount > 0 ? 'paid in' : 'paid', target: `${t.amount > 0 ? '' : `${t.who}, `}${state.hidden ? 'an amount' : money(Math.abs(t.amount), { cents: true })}`, kind: 'Money', agent: false })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1)), [state.txns, state.hidden, money]);
  const [kind, setKind] = React.useState('All'), shown = log.filter((l) => { const i = Number(l.date.slice(8)) - 1; return i >= range[0] && i <= range[1] && (kind === 'All' || l.kind === kind); });
  return (
    <Screen sub="Who did what, agents included." actions={<Button variant="outline" iconPath={DOWNLOAD} onClick={() => download('activity', shown.map(({ date, actor, action, target }) => ({ date, actor, action, target })))}>Export</Button>}>
      <Card title="December"><TimeBrush label="Days" value={range} onChange={setRange} data={days.map((d) => ({ label: String(Number(d.slice(8))), name: day(d), value: log.filter((l) => l.date === d).length }))} formatValue={(v) => `${v} ${v === 1 ? 'event' : 'events'}`} /></Card>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Select aria-label="Kind" value={kind} onChange={setKind} searchable={false} options={['All', 'Money', 'Cards', 'Books', 'People', 'Sign-in'].map((k) => ({ value: k, label: k }))} style={{ width: 130 }} /><span role="status" style={text(13, 400, muted)}>{shown.length} {shown.length === 1 ? 'event' : 'events'}</span></div>
      <Card><ActivityFeed label="Activity" items={shown.slice(0, 40).map((l) => ({ id: l.id, actor: l.actor, agent: l.agent, action: l.action, target: l.target, group: day(l.date) }))} emptyMessage="Nothing happened on those days." /></Card>
    </Screen>
  );
}
const AGENTS = [{ id: 'restock', name: 'Restock agent', does: 'Buys studio supplies when stock runs low', limit: 2000, asks: 500, used: 1182 }, { id: 'books', name: 'Books assistant', does: 'Suggests ledger accounts and matches receipts', limit: 0, asks: 0, used: 0 }, { id: 'chaser', name: 'Invoice chaser', does: 'Reminds customers about late invoices', limit: 0, asks: 0, used: 0 }];
export function Agents() {
  const { state, flag, update, can } = useBank(), say = useSay(), money = useMoney(), [edit, setEdit] = React.useState<(typeof AGENTS)[number] | null>(null), saved = (state.lists.agents ?? []) as { id: string; limit: number; asks: number }[], of = (a: (typeof AGENTS)[number]) => ({ ...a, ...saved.find((s) => s.id === a.id) });
  return (
    <Screen sub="Software that works in your accounts, and how far each one may go alone.">
      {AGENTS.map((x) => { const a = of(x), on = state.flags[`agent-${a.id}`] ?? true; return (
        <Card key={a.id} title={a.name} description={a.does} action={<Toggle aria-label={`${a.name} is on`} checked={on} disabled={!can.move} onChange={(v) => { flag(`agent-${a.id}`, v); say(v ? `${a.name} is on` : `${a.name} stopped`); }} />}>
          {a.limit ? <Two2><div><Progress label="Spent this month" value={a.used} max={a.limit} formatValue={() => `${money(a.used)} of ${money(a.limit)}`} /></div><DescriptionList layout="between" size="sm" items={[{ label: 'Asks someone above', value: <Money value={a.asks} cents={false} />, action: <Button size="sm" variant="ghost" disabled={!can.move} onClick={() => setEdit(a)}>Change</Button> }]} /></Two2> : <p style={text(13, 400, muted)}>It can’t move money.</p>}
        </Card>); })}
      {edit ? <AgentLimits a={edit} onClose={() => setEdit(null)} onSave={(l) => { update((s) => ({ lists: { ...s.lists, agents: [{ id: edit.id, ...l }, ...saved.filter((r) => r.id !== edit.id)] } })); say('Limits saved'); }} /> : null}
    </Screen>
  );
}
function AgentLimits({ a, onClose, onSave }: { a: { name: string; limit: number; asks: number }; onClose: () => void; onSave: (l: { limit: number; asks: number }) => void }) {
  const [limit, setLimit] = React.useState<number | null>(a.limit), [asks, setAsks] = React.useState(a.asks), money = useMoney();
  return <Dialog open onOpenChange={onClose} size="sm" title={`Limits for ${a.name}`} footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button disabled={!limit} onClick={() => { onSave({ limit: limit!, asks: Math.min(asks, limit!) }); onClose(); }}>Save</Button></>}><Stack gap={20}><AmountField label="Highest total each month" value={limit} onChange={setLimit} error={!limit ? 'Enter an amount above zero.' : undefined} /><Slider label="Ask someone above" min={0} max={limit || 100} step={50} value={Math.min(asks, limit || 100)} onChange={(v) => setAsks(Number(v))} formatValue={(v: number) => money(v)} /></Stack></Dialog>;
}
export function Approvals() {
  const { state, update, can } = useBank(), say = useSay(), start = [{ id: 't1', name: 'Up to $1,000', who: 'Nobody has to agree' }, { id: 't2', name: '$1,000 to $25,000', who: 'One admin' }, { id: 't3', name: 'Above $25,000', who: 'Two admins' }], tiers = (state.lists.tiers ?? start) as typeof start, [max, setMax] = React.useState<number | null>(Number((state.lists.max ?? [])[0]?.max ?? 150000));
  return (
    <Screen sub="Who has to agree before money leaves.">
      <Card title="By size" padding="none">{tiers.map((t, i) => <Row key={t.id} first={!i}><span style={{ flex: '1 1 180px', ...text(13, 500) }}>{t.name}</span><Select aria-label={`Who agrees to payments ${t.name.toLowerCase()}`} value={t.who} disabled={!can.move} searchable={false} options={['Nobody has to agree', 'One admin', 'Two admins'].map((v) => ({ value: v, label: v }))} onChange={(who) => { update((s) => ({ lists: { ...s.lists, tiers: tiers.map((x) => (x.id === t.id ? { ...x, who } : x)) }, flags: t.id === 't3' ? { ...s.flags, 'dual-admin': who === 'Two admins' } : s.flags })); say('Rule saved'); }} style={{ width: 210 }} /></Row>)}</Card>
      <Two2>
        <Card title="In one day" footer={<Button disabled={!can.move || !max} onClick={() => { update((s) => ({ lists: { ...s.lists, max: [{ id: 'm', max }] } })); say('Daily limit saved'); }}>Save</Button>}><AmountField label="Highest total for the company" value={max} onChange={setMax} hint="Payments above it wait until the next day." /></Card>
        <Card title="Always"><Flag first admin name="separate-duties" start={false} label="Nobody approves their own payment" sub="The person who sets it up and the one who agrees must differ." /><Flag admin name="new-payee" label="A second look at new recipients" sub="The first payment to anyone new waits for an admin." /></Card>
      </Two2>
    </Screen>
  );
}
export function Controls() {
  const { state, flag, can } = useBank(), say = useSay(), [ask, setAsk] = React.useState(false), on = state.flags['safe-mode'];
  return (
    <Screen sub="Switches that stop or slow money, for the days you need them.">
      <Card title={on ? 'Everything is paused' : 'Pause all money going out'} description={on ? 'Cards decline and payments wait. Money can still come in.' : 'For when something looks wrong. Cards decline and payments wait until you turn it off.'} action={<AdminButton variant={on ? 'primary' : 'outline'} onClick={() => (on ? (flag('safe-mode', false), say('Money moves again')) : setAsk(true))}>{on ? 'Start again' : 'Pause'}</AdminButton>} />
      <Card title="Transfers"><Flag first admin name="intl" start={false} label="Payments outside the US" sub="Off means nobody can add a recipient abroad." /><Flag admin name="link-out" label="Money can go to linked accounts" sub="Accounts of yours at other banks." /><Flag admin name="api-pay" start={false} label="Software can send payments" sub="Through an API token that has permission." /></Card>
      <Card title="Cards"><Flag first admin name="cash" start={false} label="Cash from a machine" /><Flag admin name="card-abroad" label="Use outside the US" /></Card>
      {ask ? <Confirm title="Pause all money going out?" body="Every card declines and every payment waits, payroll included. You can start again at any time." yes="Pause everything" onYes={() => { flag('safe-mode', true); say('Money going out is paused'); }} onClose={() => setAsk(false)} /> : null}
      {!can.move ? <p style={text(13, 400, muted)}>Only admins can change these.</p> : null}
    </Screen>
  );
}
const PARTNERS = ['Partner bank 1', 'Partner bank 2', 'Partner bank 3', 'Partner bank 4', 'Partner bank 5', 'Partner bank 6'];
export function Coverage() {
  const { balance, total } = useBank(), money = useMoney(), deposits = total - balance('treasury'), per = Math.min(250000, deposits / 5), rows = PARTNERS.map((name, i) => ({ id: name, name, amount: Math.max(0, Math.min(per, deposits - per * i)) })).filter((r) => r.amount > 0.5);
  return (
    <Screen sub="How deposits would be spread across partner banks, so that no one bank holds more than the insured limit.">
      <Callout tone="note" title="This is a demo">{BANK} isn’t a bank and nothing here is insured. The page shows how coverage could be explained.</Callout>
      <Stats items={[{ label: 'In checking and savings', value: <Money value={deposits} cents={false} /> }, { label: 'Within the sample limits', value: `${Math.round(Math.min(1, (rows.length * 250000) / deposits) * 100)}%` }, { label: 'Partner banks used', value: rows.length }]} />
      <Card title="Where it would sit"><AllocationBar label="Deposits by bank" columns={2} items={rows.map((r) => ({ label: r.name, value: r.amount }))} formatValue={(v) => money(v)} /></Card>
      <Card title="Not part of this"><p style={text(13, 400, muted)}>Treasury holds <Money value={balance('treasury')} cents={false} /> in funds. Funds can go down as well as up, and deposit insurance never covers them.</p></Card>
    </Screen>
  );
}

// --- developers -------------------------------------------------------------
export function Tokens() {
  const { state, addRow, dropRow, can } = useBank(), say = useSay(), [form, setForm] = React.useState(false), [made, setMade] = React.useState<string | null>(null), [gone, setGone] = React.useState<{ id: string; name: string } | null>(null);
  const rows = [...((state.lists.tokens ?? []) as { id: string; name: string; can: string; end: string; made: string }[]), ...(state.lists.gone?.length ? [] : [{ id: 't1', name: 'Warehouse sync', can: 'Read only', end: '4c1f', made: '2026-06-02' }])];
  return (
    <Screen sub="Keys that let your own software read or act on these accounts." actions={<AdminButton iconPath={PLUS} onClick={() => setForm(true)}>New token</AdminButton>}>
      <Listing rows={rows} noun="token" empty={{ title: 'No tokens', body: 'Create one when your software needs to read your accounts.' }} columns={[{ key: 'name', label: 'Token', render: (t) => <Two a={t.name} b={<span style={{ fontFamily: mono }}>demo_••••{t.end}</span>} /> }, { key: 'can', label: 'It can', hideBelow: 520 }, { key: 'made', label: 'Made', hideBelow: 640, render: (t) => <When d={t.made} /> }, { key: 'x', label: '', align: 'right', render: (t) => <Button size="sm" variant="ghost" disabled={!can.move} onClick={() => setGone(t)}>Revoke</Button> }]} />
      {form ? <FormDialog title="New token" submit="Create" onClose={() => setForm(false)} fields={[{ key: 'name', label: 'Name' }, { key: 'can', label: 'It can', kind: 'select', options: ['Read only', 'Read and prepare payments', 'Read and send payments'], value: 'Read only' }]} onSubmit={(v) => { const end = String(rows.length + 1).padStart(4, '0'); addRow('tokens', { id: `t${Date.now()}`, name: v.name, can: v.can, end, made: TODAY }); setMade(`demo_not_a_real_key_${end}`); }} /> : null}
      {made ? <Dialog open onOpenChange={() => setMade(null)} size="sm" title="Copy it now" description="A real token is shown only once. This one opens nothing." footer={<Button onClick={() => setMade(null)}>Done</Button>}><DescriptionList items={[{ label: 'Token', value: made, mono: true, copy: true }]} /></Dialog> : null}
      {gone ? <Confirm title={`Revoke ${gone.name}?`} body="Software that uses it stops working at once." yes="Revoke" onYes={() => { if (gone.id === 't1') { addRow('gone', { id: 't1' }); } dropRow('tokens', gone.id); say('Token revoked'); }} onClose={() => setGone(null)} /> : null}
    </Screen>
  );
}
export function Webhooks() {
  const { state, update } = useBank(), say = useSay(), [tab, setTab] = React.useState('ends'), [form, setForm] = React.useState(false), start = [{ id: 'h1', name: 'https://hooks.cobaltkiln.example/bank', events: 'Payments and cards', on: true }], ends = (state.lists.hooks ?? start) as typeof start, set = (l: typeof start) => update((s) => ({ lists: { ...s.lists, hooks: l } }));
  const sent = state.txns.slice(0, 14).map((t, i) => ({ id: t.id, event: t.amount > 0 ? 'payment.received' : t.card ? 'card.charged' : 'payment.sent', code: i === 3 ? 500 : 200, date: t.date, ms: 84 + ((i * 37) % 160) }));
  return (
    <Screen sub="Tell your own software when something happens here." actions={tab === 'ends' ? <AdminButton iconPath={PLUS} onClick={() => setForm(true)}>Add an endpoint</AdminButton> : undefined} tabs={[{ value: 'ends', label: 'Endpoints' }, { value: 'sent', label: 'Deliveries' }]} tab={tab} onTab={setTab}>
      {tab === 'ends' ? <Listing rows={ends} noun="endpoint" columns={[{ key: 'name', label: 'Address', render: (h) => <Two a={<span style={{ fontFamily: mono, overflowWrap: 'anywhere' }}>{h.name}</span>} b={h.events} /> }, { key: 'on', label: 'On', align: 'right', render: (h) => <Toggle aria-label={`Send to ${h.name}`} checked={h.on} onChange={(on) => set(ends.map((x) => (x.id === h.id ? { ...x, on } : x)))} /> }, { key: 'x', label: '', align: 'right', render: (h) => <Button size="sm" variant="ghost" onClick={() => { set(ends.filter((x) => x.id !== h.id)); say('Endpoint removed'); }}>Remove</Button> }]} />
        : <DataTable searchable={false} rows={sent} columns={[{ key: 'event', label: 'Event', render: (d) => <span style={{ fontFamily: mono }}>{d.event}</span> }, { key: 'date', label: 'Date', hideBelow: 520, render: (d) => <When d={d.date} /> }, { key: 'ms', label: 'Took', align: 'right', numeric: true, hideBelow: 520, render: (d) => `${d.ms} ms` }, { key: 'code', label: 'Answer', align: 'right', render: (d) => (d.code === 200 ? <Badge tone="success"><span style={{ fontFamily: mono }}>200</span></Badge> : <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Button size="sm" variant="ghost" onClick={() => say('Sent again', 'It answered 200 this time.')}>Send again</Button><Badge tone="danger"><span style={{ fontFamily: mono }}>500</span></Badge></span>) }]} />}
      {form ? <FormDialog title="Add an endpoint" sub="Nothing is sent to it from the demo." submit="Add" onClose={() => setForm(false)} fields={[{ key: 'name', label: 'Address', value: 'https://hooks.cobaltkiln.example/new' }, { key: 'events', label: 'Events', kind: 'select', options: ['Everything', 'Payments and cards', 'Invoices', 'Payroll'] }]} onSubmit={(v) => { set([{ id: `h${Date.now()}`, name: String(v.name), events: String(v.events), on: true }, ...ends]); say('Endpoint added'); }} /> : null}
    </Screen>
  );
}

// --- you --------------------------------------------------------------------
export function Profile() {
  const { state } = useBank(), me = state.people.find((p) => p.name === ME)!;
  return <Screen><Card><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Avatar name={ME} size={56} /><span style={{ flex: 1 }}><span style={text(16, 600)}>{ME}</span><br /><span style={text(13, 400, muted)}>{me.title}, {COMPANY}</span></span></div></Card><Two2><Facts admin={false} name="me" title="You" items={{ 'Goes by': 'Ada', Email: me.email, Phone: '(503) 555-0142' }} /><Card title="How things look"><Flag first name="cents-always" label="Always show cents" sub="On lists and details" /><Flag name="week-monday" start={false} label="Weeks start on Monday" /></Card></Two2></Screen>;
}
const NOTES = [['approve', 'Something needs your yes'], ['large', 'A payment above $5,000'], ['in', 'Money came in'], ['card', 'A card was declined'], ['bill', 'A bill is due in two days'], ['agent', 'An agent did something'], ['sign', 'A sign-in from somewhere new']];
export function Notifications() {
  const { state, flag } = useBank(), on = (k: string, w: string) => state.flags[`n-${k}-${w}`] ?? !(w === 'push' && ['in', 'bill'].includes(k));
  return (
    <Screen sub="What to tell you, and where.">
      <Card padding="none"><table style={{ width: '100%', borderCollapse: 'collapse', ...text() }}><thead><tr>{['Tell me when', 'Email', 'Phone'].map((h, i) => <th key={h} scope="col" style={{ ...text(12, 500, muted), textAlign: i ? 'center' : 'left', padding: '12px 18px', width: i ? 80 : undefined }}>{h}</th>)}</tr></thead>
        <tbody>{NOTES.map(([k, label]) => <tr key={k}><th scope="row" style={{ ...text(13, 500), textAlign: 'left', padding: '12px 18px', borderTop: rule }}>{label}{k === 'sign' ? <span style={{ display: 'block', ...text(12, 400, muted) }}>Always by email, to keep you safe</span> : null}</th>{(['mail', 'push'] as const).map((w) => <td key={w} style={{ textAlign: 'center', borderTop: rule }}><span style={{ display: 'inline-flex' }}><Checkbox aria-label={`${label}, by ${w === 'mail' ? 'email' : 'phone'}`} checked={k === 'sign' && w === 'mail' ? true : on(k, w)} disabled={k === 'sign' && w === 'mail'} onChange={(v: boolean) => flag(`n-${k}-${w}`, v)} /></span></td>)}</tr>)}</tbody></table></Card>
      <Card title="A summary"><Flag first name="n-weekly" label="Every Monday morning" sub="Balances, what came in and what needs you" /></Card>
    </Screen>
  );
}
export function Security() {
  const { state, flag } = useBank(), say = useSay(), [out, setOut] = React.useState(false), rows = [{ id: '1', name: 'This browser', where: 'Portland, OR', when: 'Now' }, ...(state.flags['signed-out'] ? [] : [{ id: '2', name: 'Phone', where: 'Portland, OR', when: 'Dec 29' }, { id: '3', name: 'Studio tablet', where: 'Portland, OR', when: 'Dec 11' }])];
  return (
    <Screen>
      <Two2><Card title="Ways to sign in"><DescriptionList layout="between" items={[{ label: 'Passkey on this computer', value: <Badge tone="success">Used most</Badge> }, { label: 'Passkey on your phone', value: 'Added Dec 29' }]} /></Card><Card title="Extra checks"><Flag first name="two-step" label="Ask twice on a new device" sub="A passkey, then your phone" /><Flag name="recheck" label="Ask again before money moves" sub="After 15 quiet minutes" /></Card></Two2>
      <Card title="Signed in on" action={rows.length > 1 ? <Button size="sm" variant="outline" onClick={() => setOut(true)}>Sign out the others</Button> : undefined} padding="none">{rows.map((r, i) => <Row key={r.id} first={!i}><span style={{ flex: 1 }}><Two a={r.name} b={r.where} /></span><span style={text(13, 400, muted)}>{r.when}</span></Row>)}</Card>
      {out ? <Confirm title="Sign out everywhere else?" body="Two devices are signed out. You stay signed in here." yes="Sign them out" onYes={() => { flag('signed-out', true); say('Signed out everywhere else'); }} onClose={() => setOut(false)} /> : null}
    </Screen>
  );
}

// --- extras -----------------------------------------------------------------
const PERKS = [{ id: 'p1', name: 'Cloudmoor Hosting', body: '$2,000 of credit in your first year' }, { id: 'p2', name: 'Signalpost Email', body: 'Half price for six months' }, { id: 'p3', name: 'Tern Air', body: '10% off fares booked by the team' }, { id: 'p4', name: 'Deskmate Office', body: 'Free delivery on everything' }];
export function Perks() {
  const { state, flag } = useBank(), say = useSay();
  return <Screen sub="Offers from companies that customers use a lot. All made up."><Grid min={280} gap={16}>{PERKS.map((p) => { const on = state.flags[p.id]; return <Card key={p.id}><Who name={p.name} /><p style={{ ...text(13, 400, muted), margin: '12px 0 14px' }}>{p.body}</p><Button size="sm" variant="outline" disabled={on} onClick={() => { flag(p.id, true); say(`${p.name} added`, 'It applies to your next bill.'); }}>{on ? 'Added' : 'Get it'}</Button></Card>; })}</Grid></Screen>;
}
export function Referrals() {
  const { state, addRow } = useBank(), say = useSay(), [name, setName] = React.useState(''), sent = [...((state.lists.referrals ?? []) as { id: string; name: string; status: string }[]), { id: 'r1', name: 'Birch and Bellows', status: 'Joined' }, { id: 'r2', name: 'Half Moon Press', status: 'Invited' }], joined = sent.filter((s) => s.status === 'Joined').length;
  return (
    <Screen sub="You and the company you invite both get $250 once they join.">
      <Two2><Card title="Invite a company"><form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; addRow('referrals', { id: `r${Date.now()}`, name: name.trim(), status: 'Invited' }); setName(''); say('Invite ready', 'No mail is sent from the demo.'); }}><Stack gap={12}><TextField label="Company" value={name} onChange={setName} placeholder="A made-up name" /><span><Button type="submit" disabled={!name.trim()}>Invite</Button></span></Stack></form></Card>
        <Card title="Earned so far"><Money value={joined * 250} size="xl" cents={false} /><p style={{ ...text(13, 400, muted), marginTop: 4 }}>{joined} of {sent.length} joined</p></Card></Two2>
      <DataTable searchable={false} rows={sent} columns={[{ key: 'name', label: 'Company', render: (r) => <Who name={r.name} /> }, { key: 'status', label: 'Status', align: 'right', render: (r) => <Status s={r.status} /> }]} />
    </Screen>
  );
}
