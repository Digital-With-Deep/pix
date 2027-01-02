'use client';
// Bills, Recipients, Contractor taxes, Drawdowns, Debit approvals, Checks, Invoices, Recurring, Customers, Catalog and Accounting.
import * as React from 'react';
import { AllocationBar, Badge, Button, Callout, Card, DataTable, DescriptionList, Dialog, FileUpload, Grid, InvoicePreview, MaskedValue, MilestoneTrack, Select, Stack, Switch, type UploadFile } from '@pix-ui/react';
import { ACCOUNTS, BANK, CATEGORIES, COMPANY, TODAY, addDays, cents, day, daysBetween, invoiceTotal, sum, type Bill, type Customer, type Invoice, type Recipient } from './data';
import { useBank } from './store';
import { A, AdminButton, Confirm, ConfirmGroup, DOWNLOAD, Detail, FormDialog, LinkButton, Listing, Money, PLUS, Screen, Stats, Status, Two, Two2, When, Who, accountOptions, download, muted, rule, text, useMoney, useSay, Toggle, type Group } from './ui';

const nameOf = (id: string) => ACCOUNTS.find((a) => a.id === id)?.name ?? id;
const dueText = (iso: string) => { const n = daysBetween(TODAY, iso); return n < 0 ? `${-n} ${n === -1 ? 'day' : 'days'} late` : n === 0 ? 'Today' : `In ${n} ${n === 1 ? 'day' : 'days'}`; };

export function Bills() {
  const { state, payBill, patch, add, update, can } = useBank(), money = useMoney(), say = useSay();
  const [tab, setTab] = React.useState('all'), [open, setOpen] = React.useState<string | null>(null), [form, setForm] = React.useState(false), [ask, setAsk] = React.useState<Group | null>(null);
  const live = state.bills.filter((b) => b.status !== 'Paid'), late = live.filter((b) => b.due < TODAY), soon = live.filter((b) => b.due >= TODAY && b.due <= addDays(TODAY, 7));
  const rows = state.bills.filter((b) => tab === 'all' ? b.status !== 'Paid' : b.status === tab), b = state.bills.find((x) => x.id === open);
  const count = (s: Bill['status']) => state.bills.filter((x) => x.status === s).length;
  const some = (n: number) => `${n} ${n === 1 ? 'bill' : 'bills'}`;
  const pay = (x: Bill, on?: string) => { payBill(x.id, on); say(on ? 'Bill scheduled' : 'Bill paid', on ? `It pays on ${day(on)} from Operating.` : `${money(x.amount, { cents: true })} left Operating.`); setOpen(null); };
  return (
    <Screen sub={<>Send bills to <span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>bills@cobaltkiln.example</span> and they land here.</>} actions={<Button iconPath={PLUS} disabled={!can.manage} onClick={() => setForm(true)}>Add a bill</Button>}
      tabs={[{ value: 'all', label: 'To pay', count: live.length }, { value: 'Inbox', label: 'New', count: count('Inbox') }, { value: 'Needs approval', label: 'Needs approval', count: count('Needs approval') }, { value: 'Scheduled', label: 'Scheduled', count: count('Scheduled') }, { value: 'Paid', label: 'Paid' }]} tab={tab} onTab={setTab}>
      <Stats items={[{ label: 'To pay', value: <Money value={sum(live.map((x) => x.amount))} /> }, { label: 'Past due', value: <Money value={sum(late.map((x) => x.amount))} />, note: late.length ? late.map((x) => x.vendor).join(', ') : 'None' }, { label: 'Due in 7 days', value: <Money value={sum(soon.map((x) => x.amount))} />, note: `${soon.length} bills` }]} />
      <Listing key={tab} rows={rows} noun="bill" searchKeys={['vendor', 'number', 'category']} onOpen={(x) => setOpen(x.id)} openId={open} sort={{ key: 'due', dir: 'asc' }} rowLabel={(x) => `${x.vendor} ${x.number}`} empty={{ title: 'Nothing here', body: 'Bills move through these tabs as people approve and pay them.' }}
        filters={[{ key: 'vendor', label: 'Vendor', options: [...new Set(state.bills.map((x) => x.vendor))] }, { key: 'due', label: 'Due', type: 'date' }]}
        bulk={can.move && tab !== 'Paid' ? (l, clear) => [{ label: 'Pay on the due date', onSelect: () => { l.forEach((x) => payBill(x.id, x.due < TODAY ? TODAY : x.due)); say(`${some(l.length)} scheduled`, 'You can stop each one until it pays.'); clear(); } },
          { label: 'Pay now', variant: 'primary', onSelect: () => setAsk({ verb: 'Pay', noun: 'bill', rows: l.map((x) => ({ key: x.id, name: x.vendor, amount: x.amount })), body: 'The money leaves Operating right away, and you can’t take it back.', yes: 'Pay now', onYes: () => { l.forEach((x) => payBill(x.id)); say(`${some(l.length)} paid`, `${money(sum(l.map((x) => x.amount)), { cents: true })} left Operating.`); clear(); } }) }] : undefined} bulkDetail={(l) => <Money value={sum(l.map((x) => x.amount))} />}
        columns={[{ key: 'vendor', label: 'Vendor', sortable: true, render: (x) => <Who name={x.vendor} sub={x.number} /> }, { key: 'due', label: 'Due', sortable: true, render: (x) => <span style={{ whiteSpace: 'nowrap' }}><Two a={day(x.due)} b={x.status === 'Paid' ? `Paid ${day(x.pays)}` : dueText(x.due)} /></span> }, { key: 'category', label: 'Category', hideBelow: 760 }, { key: 'status', label: 'Status', hideBelow: 520, render: (x) => <Status s={x.status === 'Inbox' ? 'New' : x.status} /> }, { key: 'amount', label: 'Amount', align: 'right', numeric: true, sortable: true, render: (x) => <Money value={x.amount} /> }]} />
      {b ? <Detail open onClose={() => setOpen(null)} title={b.vendor} sub={`Bill ${b.number}`} amount={-b.amount} status={b.status === 'Inbox' ? 'New' : b.status}
        items={[{ label: 'Issued', value: day(b.issued) }, { label: 'Due', value: `${day(b.due)}, ${dueText(b.due).toLowerCase()}` }, { label: 'Pays from', value: 'Operating' }, { label: 'Category', value: <Select aria-label="Category" value={b.category} options={CATEGORIES.slice(4).map((c) => ({ value: c, label: c }))} onChange={(category) => patch('bills', b.id, { category })} style={{ width: 210 }} /> }, b.by ? { label: 'Added by', value: b.by } : null, b.pays ? { label: b.status === 'Paid' ? 'Paid on' : 'Pays on', value: day(b.pays) } : null]}
        actions={b.status === 'Paid' ? undefined : b.status === 'Scheduled' ? <><AdminButton size="sm" variant="outline" onClick={() => { patch('bills', b.id, { status: 'Inbox', pays: undefined }); say('Payment stopped', 'The bill is back in New.'); }}>Stop the payment</AdminButton><AdminButton size="sm" onClick={() => pay(b)}>Pay now</AdminButton></> : <><AdminButton size="sm" variant="outline" onClick={() => pay(b, b.due < TODAY ? TODAY : b.due)}>Pay on the due date</AdminButton><AdminButton size="sm" onClick={() => pay(b)}>Pay {money(b.amount, { cents: true })}</AdminButton></>}>
        <MilestoneTrack label="Where the bill is" steps={(['Added', 'Approved', 'Paid'] as const).map((label, i) => { const at = b.status === 'Paid' ? 3 : b.status === 'Scheduled' ? 2 : 1; return { label, status: i < at ? 'done' : i === at ? 'current' : 'upcoming', date: i === 0 ? day(b.issued) : i === 2 && b.pays ? day(b.pays) : undefined }; })} />
      </Detail> : null}
      {ask ? <ConfirmGroup ask={ask} onClose={() => setAsk(null)} /> : null}
      {form ? <FormDialog title="Add a bill" sub="Use made-up details. Nothing is sent." submit="Add bill" onClose={() => setForm(false)} fields={[{ key: 'vendor', label: 'Vendor', kind: 'select', options: state.recipients.map((r) => r.name) }, { key: 'number', label: 'Bill number' }, { key: 'amount', label: 'Amount', kind: 'amount' }, { key: 'due', label: 'Due', kind: 'date', value: addDays(TODAY, 14) }]} onSubmit={(v) => { const id = `bx${Date.now()}`; add('bills', { id, vendor: String(v.vendor), number: String(v.number), amount: Number(v.amount), issued: TODAY, due: String(v.due), status: 'Needs approval', category: state.recipients.find((r) => r.name === v.vendor)?.category ?? 'Uncategorized', by: 'Ada Moreno' }); update((s) => ({ tasks: [{ id: `t${id}`, title: `Approve a bill from ${v.vendor}`, detail: 'You added it just now. It pays from Operating.', kind: 'Bill' as const, due: String(v.due), amount: Number(v.amount), who: 'Ada Moreno', go: 'payments/bills', ref: id }, ...s.tasks] })); say('Bill added', 'It waits for approval.'); setTab('Needs approval'); }} /> : null}
    </Screen>
  );
}

export function Recipients() {
  const { state, patch, add, remove, can } = useBank(), say = useSay(), [tab, setTab] = React.useState('all'), [open, setOpen] = React.useState<string | null>(null), [form, setForm] = React.useState(false), [gone, setGone] = React.useState<Recipient | null>(null);
  const rows = state.recipients.filter((r) => tab === 'all' || (tab === 'need' ? r.tax === 'W-9 needed' : r.tax === 'W-9 on file')), r = state.recipients.find((x) => x.id === open);
  const history = r ? state.txns.filter((t) => t.who === r.name).slice(0, 6) : [];
  return (
    <Screen sub="People and companies you pay." actions={<Button iconPath={PLUS} disabled={!can.manage} onClick={() => setForm(true)}>Add a recipient</Button>} tabs={[{ value: 'all', label: 'All' }, { value: 'need', label: 'Needs a tax form', count: state.recipients.filter((x) => x.tax === 'W-9 needed').length }, { value: 'have', label: 'Tax form on file' }]} tab={tab} onTab={setTab}>
      <Listing key={tab} rows={rows} noun="recipient" searchKeys={['name', 'email', 'category']} onOpen={(x) => setOpen(x.id)} openId={open} filters={[{ key: 'kind', label: 'Kind', options: ['Business', 'Person'] }, { key: 'method', label: 'Paid by', options: ['ACH', 'Wire', 'Check'] }]} sort={{ key: 'paid', dir: 'desc' }} extra={<Button size="sm" variant="ghost" iconPath={DOWNLOAD} onClick={() => download('recipients', rows.map(({ name, email, method, paid, tax }) => ({ name, email, method, paid, tax })))}>Export</Button>}
        columns={[{ key: 'name', label: 'Recipient', sortable: true, render: (x) => <Who name={x.name} sub={x.email} /> }, { key: 'method', label: 'Paid by', hideBelow: 640 }, { key: 'last', label: 'Last paid', hideBelow: 560, sortable: true, render: (x) => <When d={x.last} /> }, { key: 'tax', label: 'Tax form', hideBelow: 760, render: (x) => <Status s={x.tax} /> }, { key: 'paid', label: 'Paid this year', align: 'right', numeric: true, sortable: true, render: (x) => <Money value={x.paid} cents={false} /> }]} />
      {r ? <Detail open onClose={() => setOpen(null)} title={r.name} sub={r.email} status={r.status} items={[{ label: 'Paid by', value: r.method }, r.last4 ? { label: 'Account', value: <MaskedValue value={`00000000${r.last4}`} label="account number" />, hint: 'A sample number' } : { label: 'Mailed to', value: 'A sample address' }, { label: 'Category', value: r.category }, { label: 'Paid this year', value: <Money value={r.paid} /> }, { label: 'Tax form', value: <Status s={r.tax} />, action: r.tax === 'W-9 needed' ? <Button size="sm" variant="ghost" onClick={() => { patch('recipients', r.id, { tax: 'W-9 on file' }); say('Request sent', 'For the demo, the form comes back right away.'); }}>Ask for it</Button> : undefined }]}
        actions={<><Button size="sm" variant="ghost" disabled={!can.manage} onClick={() => setGone(r)}>Remove</Button>{can.move ? <LinkButton size="sm" variant="primary" to="move/send">Pay {r.name.split(' ')[0]}</LinkButton> : null}</>}>
        <div><p style={{ ...text(13, 500), marginBottom: 4 }}>Payments</p>{history.length ? history.map((t) => <div key={t.id} style={{ display: 'flex', gap: 12, padding: '7px 0' }}><span style={{ flex: 1, ...text(13) }}>{day(t.date)}</span>{t.status === 'Failed' ? <Status s="Failed" /> : null}<Money value={t.amount} struck={t.status === 'Failed'} /></div>) : <p style={text(13, 400, muted)}>No payments yet.</p>}</div>
      </Detail> : null}
      {gone ? <Confirm title={`Remove ${gone.name}?`} body="Past payments stay. To pay them again you would add them again." yes="Remove" onYes={() => { remove('recipients', gone.id); setOpen(null); say(`${gone.name} removed`); }} onClose={() => setGone(null)} /> : null}
      {form ? <RecipientForm onClose={() => setForm(false)} onAdd={(x) => { add('recipients', x); say(`${x.name} added`); }} /> : null}
    </Screen>
  );
}
export function RecipientForm({ onClose, onAdd }: { onClose: () => void; onAdd: (r: Recipient) => void }) {
  return <FormDialog title="Add a recipient" sub="Use a made-up name. The demo fills in a sample account, so there is nothing real to enter." submit="Add recipient" onClose={onClose} fields={[{ key: 'name', label: 'Name' }, { key: 'kind', label: 'Kind', kind: 'select', options: ['Business', 'Person'], value: 'Business' }, { key: 'method', label: 'Pay them by', kind: 'select', options: [{ value: 'ACH', label: 'ACH', description: 'Free, 1 to 3 business days' }, { value: 'Wire', label: 'Wire', description: 'Same day' }, { value: 'Check', label: 'Check', description: 'By mail, about a week' }], value: 'ACH' }, { key: 'category', label: 'Category', kind: 'select', options: CATEGORIES.slice(4, -2) }]}
    onSubmit={(v) => onAdd({ id: `rec${Date.now()}`, name: String(v.name), email: 'sample@recipient.example', kind: v.kind as Recipient['kind'], method: v.method as Recipient['method'], last4: v.method === 'Check' ? '' : '0000', paid: 0, tax: 'W-9 needed', status: 'Ready', category: String(v.category) })} />;
}

export function Taxes() {
  const { state, patch, flag } = useBank(), say = useSay(), [send, setSend] = React.useState(false), [year, setYear] = React.useState('2026');
  const list = state.recipients.filter((r) => r.paid >= 600 && r.tax !== 'Not needed').map((r) => ({ ...r, form: r.kind === 'Person' ? '1099-NEC' : '1099-MISC' })), missing = list.filter((r) => r.tax === 'W-9 needed'), filed = state.flags.filed1099;
  return (
    <Screen sub="Forms for contractors and vendors you paid $600 or more." actions={<><Select aria-label="Year" value={year} onChange={setYear} searchable={false} options={['2026', '2025'].map((y) => ({ value: y, label: y }))} style={{ width: 110 }} />{year === '2026' && !filed ? <AdminButton onClick={() => setSend(true)}>Prepare the forms</AdminButton> : null}</>}>
      {year === '2025' ? <Card title="2025 is done"><p style={text(13, 400, muted)}>Four forms went out on Jan 22, 2026. Nothing is left to do.</p></Card> : <>
        <Card title="Where you are"><MilestoneTrack label="Tax forms for 2026" steps={[{ label: 'Collect W-9 forms', date: missing.length ? `${missing.length} to go` : 'All in', status: missing.length ? 'current' : 'done' }, { label: 'Check the amounts', date: 'After Jan 1', status: missing.length ? 'upcoming' : filed ? 'done' : 'current' }, { label: 'Send to people', date: 'By Jan 31, 2027', status: filed ? 'done' : 'upcoming' }, { label: 'File', date: 'By Jan 31, 2027', note: 'Your accountant does this part' }]} /></Card>
        <DataTable caption="People and companies" rows={list} searchPlaceholder="Search" columns={[{ key: 'name', label: 'Name', render: (r) => <Who name={r.name} sub={r.kind} /> }, { key: 'form', label: 'Form', hideBelow: 560 }, { key: 'paid', label: 'Paid in 2026', align: 'right', numeric: true, sortable: true, render: (r) => <Money value={r.paid} /> }, { key: 'tax', label: 'W-9', render: (r) => <Status s={r.tax} /> }, { key: 'act', label: '', align: 'right', render: (r) => (r.tax === 'W-9 needed' ? <Button size="sm" variant="outline" onClick={() => { patch('recipients', r.id, { tax: 'W-9 on file' }); say(`Asked ${r.name}`, 'For the demo, the form comes back right away.'); }}>Ask for it</Button> : null) }]} />
      </>}
      {send ? (missing.length ? <Dialog open onOpenChange={() => setSend(false)} size="sm" title="Some W-9 forms are missing" footer={<Button onClick={() => setSend(false)}>Got it</Button>}><p style={text(13, 400, muted)}>Ask {missing.map((m) => m.name).join(' and ')} for theirs first. Then the forms can be prepared.</p></Dialog>
        : <Confirm danger={false} title={`Prepare ${list.length} forms?`} body="The demo marks them as ready. Nothing is filed with anyone." yes="Prepare" onYes={() => { flag('filed1099', true); say(`${list.length} forms are ready`); }} onClose={() => setSend(false)} />) : null}
    </Screen>
  );
}

export function Drawdowns() {
  const { state, add, patch, can } = useBank(), say = useSay(), [form, setForm] = React.useState(false);
  return (
    <Screen sub="Companies you let pull money by wire, up to a limit you set." actions={<AdminButton iconPath={PLUS} onClick={() => setForm(true)}>Allow a company</AdminButton>}>
      <Listing rows={state.drawdowns} noun="drawdown" searchKeys={['who']} columns={[{ key: 'who', label: 'Company', render: (d) => <Who name={d.who} sub={`From ${nameOf(d.from)}`} /> }, { key: 'last', label: 'Last pulled', hideBelow: 600, render: (d) => <When d={d.last} /> }, { key: 'used', label: 'Pulled last time', align: 'right', hideBelow: 720, render: (d) => <Money value={d.used} /> }, { key: 'limit', label: 'Limit each time', align: 'right', render: (d) => <Money value={d.limit} cents={false} /> }, { key: 'status', label: 'Status', align: 'right', render: (d) => <Status s={d.status} /> }, { key: 'act', label: '', align: 'right', render: (d) => (d.status === 'Active' ? <Button size="sm" variant="ghost" disabled={!can.move} onClick={() => { patch('drawdowns', d.id, { status: 'Ended' }); say(`${d.who} can’t pull money any more`); }}>End</Button> : null) }]} />
      {form ? <FormDialog title="Allow a company to pull money" submit="Allow" onClose={() => setForm(false)} fields={[{ key: 'who', label: 'Company' }, { key: 'from', label: 'From', kind: 'select', options: accountOptions(), value: 'operating' }, { key: 'limit', label: 'Highest amount each time', kind: 'amount' }]} onSubmit={(v) => { add('drawdowns', { id: `dx${Date.now()}`, who: String(v.who), from: String(v.from), limit: Number(v.limit), last: '', used: 0, status: 'Active' }); say(`${v.who} may pull money now`); }} /> : null}
    </Screen>
  );
}

export function Debits() {
  const { state, patch, flag, update, can } = useBank(), say = useSay(), [block, setBlock] = React.useState<(typeof state.debits)[number] | null>(null);
  const flagged = state.debits.filter((d) => d.status === 'Flagged'), rest = state.debits.filter((d) => d.status !== 'Flagged');
  const set = (id: string, status: 'Allowed' | 'Blocked', limit?: number) => { patch('debits', id, { status, ...(limit ? { limit } : null) }); update((s) => ({ tasks: s.tasks.map((t) => (t.ref === id && !t.done ? { ...t, done: true, outcome: status } : t)) })); say(status === 'Allowed' ? 'Allowed from now on' : 'Blocked. The money stays with you.'); };
  return (
    <Screen sub="Who may take money from your accounts by ACH. Anyone new is held until you say yes.">
      <Card><Toggle label="Hold debits from anyone new" description="The bank keeps them for one business day while you decide." checked={state.flags['debit-approval']} disabled={!can.move} onChange={(v) => { flag('debit-approval', v); say(v ? 'New debits are held' : 'New debits go straight through'); }} /></Card>
      {flagged.map((d) => (
        <Callout key={d.id} tone="warn" title={`${d.who} asks for a debit`} action={<span style={{ display: 'flex', gap: 6 }}><Button size="sm" variant="outline" disabled={!can.move} onClick={() => setBlock(d)}>Block</Button><AdminButton size="sm" onClick={() => set(d.id, 'Allowed', Math.max(d.limit, 1000))}>Allow</AdminButton></span>}>
          <Money value={d.amount} strong /> on {day(d.last)}, as <span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>{d.company}</span>. {d.limit ? <>That is above its limit of <Money value={d.limit} cents={false} />.</> : 'You have never paid this sender.'}
        </Callout>))}
      <DataTable caption="Decided" searchable={false} rows={rest} columns={[{ key: 'who', label: 'Company', render: (d) => <Who name={d.who} sub={<span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>{d.company}</span>} /> }, { key: 'last', label: 'Last debit', hideBelow: 600, render: (d) => <Two a={<Money value={d.amount} />} b={day(d.last)} /> }, { key: 'limit', label: 'Limit', align: 'right', hideBelow: 480, render: (d) => (d.status === 'Blocked' ? '–' : <Money value={d.limit} cents={false} />) }, { key: 'status', label: 'Status', align: 'right', render: (d) => <Status s={d.status} /> }, { key: 'act', label: '', align: 'right', render: (d) => <Button size="sm" variant="ghost" disabled={!can.move} onClick={() => (d.status === 'Blocked' ? set(d.id, 'Allowed', 1000) : setBlock(d))}>{d.status === 'Blocked' ? 'Allow' : 'Block'}</Button> }]} />
      {block ? <Confirm title={`Block ${block.who}?`} body="Their debits bounce from now on, and the money stays with you." yes="Block" onYes={() => set(block.id, 'Blocked')} onClose={() => setBlock(null)} /> : null}
    </Screen>
  );
}

export function Checks() {
  const { state, patch, flag, can } = useBank(), say = useSay(), [tab, setTab] = React.useState('checks');
  const wait = state.checks.filter((c) => c.status === 'Review');
  return (
    <Screen sub="Checks people deposited, and the checkbooks you hold." tabs={[{ value: 'checks', label: 'Checks', count: wait.length || undefined }, { value: 'books', label: 'Checkbooks' }]} tab={tab} onTab={setTab} actions={tab === 'books' && !state.flags.checkbook ? <AdminButton onClick={() => { flag('checkbook', true); say('Checkbook ordered', 'In a real bank it would arrive in about a week.'); }}>Order a checkbook</AdminButton> : undefined}>
      {tab === 'checks' ? <>
        {wait.map((c) => <Callout key={c.id} tone="warn" title={`Is check ${c.id} yours?`} action={<span style={{ display: 'flex', gap: 6 }}><Button size="sm" variant="outline" disabled={!can.move} onClick={() => { patch('checks', c.id, { status: 'Returned' }); say('Check returned', 'No money left your account.'); }}>Return it</Button><AdminButton size="sm" onClick={() => { patch('checks', c.id, { status: 'Cleared' }); say('Check approved'); }}>It is mine</AdminButton></span>}><Money value={c.amount} strong /> to {c.to}, signed by {c.by}. It clears by itself today at 5 PM unless you return it.</Callout>)}
        <DataTable searchable={false} rows={state.checks} columns={[{ key: 'id', label: 'Check', render: (c) => <span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>{c.id}</span> }, { key: 'to', label: 'To', render: (c) => <Two a={c.to} b={c.by} /> }, { key: 'date', label: 'Date', hideBelow: 520, render: (c) => <When d={c.date} /> }, { key: 'amount', label: 'Amount', align: 'right', render: (c) => <Money value={c.amount} /> }, { key: 'status', label: 'Status', align: 'right', render: (c) => <Status s={c.status} /> }]} />
      </> : <DataTable searchable={false} rows={[...(state.flags.checkbook ? [{ id: 'k3', range: '1101 to 1150', account: 'Operating', left: 50, status: 'On its way' }] : []), { id: 'k2', range: '1026 to 1075', account: 'Operating', left: 32, status: 'Active' }, { id: 'k1', range: '1001 to 1025', account: 'Operating', left: 0, status: 'Ended' }]} columns={[{ key: 'range', label: 'Numbers', render: (k) => <span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>{k.range}</span> }, { key: 'account', label: 'Account' }, { key: 'left', label: 'Left', align: 'right', numeric: true }, { key: 'status', label: 'Status', align: 'right', render: (k) => <Status s={k.status} /> }]} />}
    </Screen>
  );
}

// --- invoicing --------------------------------------------------------------
const customerOf = (list: Customer[], name: string) => { const c = list.find((x) => x.name === name); return { name, email: c?.email, address: c?.address }; };
export const seller = { name: `${COMPANY}, Inc.`, email: 'hello@cobaltkiln.example', address: '18 Slip Lane\nPortland, OR 97200' };
const leftOn = (i: Invoice) => cents(invoiceTotal(i) - i.paid);
export function Invoices() {
  const { state, markPaid, patch, can } = useBank(), say = useSay(), [open, setOpen] = React.useState<string | null>(null), [tab, setTab] = React.useState('all'), [end, setEnd] = React.useState<Invoice | null>(null);
  const i = state.invoices.find((x) => x.id === open), rows = state.invoices.filter((x) => tab === 'all' || x.status === tab);
  const total = (s: Invoice['status'][]) => sum(state.invoices.filter((x) => s.includes(x.status)).map(leftOn));
  return (
    <Screen sub="What you asked customers to pay." actions={<LinkButton to="move/request" variant="primary">New invoice</LinkButton>} tabs={[{ value: 'all', label: 'All' }, ...(['Draft', 'Open', 'Overdue', 'Paid'] as const).map((s) => ({ value: s, label: s, count: state.invoices.filter((x) => x.status === s).length }))]} tab={tab} onTab={setTab}>
      <Stats items={[{ label: 'Waiting for', value: <Money value={total(['Open', 'Overdue'])} /> }, { label: 'Overdue', value: <Money value={total(['Overdue'])} /> }, { label: 'Paid in December', value: <Money value={sum(state.invoices.filter((x) => x.paidOn?.startsWith('2026-12')).map(invoiceTotal))} /> }]} />
      <Listing key={tab} rows={rows} noun="invoice" searchKeys={['number', 'customer']} onOpen={(x) => setOpen(x.id)} openId={open} rowLabel={(x) => x.number} filters={[{ key: 'customer', label: 'Customer', options: state.customers.map((c) => c.name) }, { key: 'kind', label: 'Kind', options: ['One time', 'Recurring', 'Payment link'] }]} extra={<Button size="sm" variant="ghost" iconPath={DOWNLOAD} onClick={() => download('invoices', rows.map((x) => ({ number: x.number, customer: x.customer, issued: x.issued, due: x.due, status: x.status, total: invoiceTotal(x), left: leftOn(x) })))}>Export</Button>}
        columns={[{ key: 'number', label: 'Invoice', sortable: true, render: (x) => <Two a={x.customer} b={<span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>{x.number}</span>} /> }, { key: 'due', label: 'Due', sortable: true, hideBelow: 520, render: (x) => <Two a={day(x.due)} b={x.status === 'Open' || x.status === 'Overdue' ? dueText(x.due) : undefined} /> }, { key: 'kind', label: 'Kind', hideBelow: 700 }, { key: 'total', label: 'Total', align: 'right', numeric: true, sortable: true, sortValue: invoiceTotal, render: (x) => <Two a={<Money value={invoiceTotal(x)} />} b={x.paid && x.status !== 'Paid' ? <>{<Money value={leftOn(x)} />} left</> : undefined} /> }, { key: 'status', label: 'Status', align: 'right', render: (x) => <Status s={x.status} /> }]} />
      {i ? <Detail open onClose={() => setOpen(null)} title={i.customer} sub={i.number} actions={i.status === 'Paid' || i.status === 'Canceled' ? undefined : i.status === 'Draft' ? <Button size="sm" disabled={!can.manage} onClick={() => { patch('invoices', i.id, { status: 'Open' }); say('Invoice sent', 'In the demo it only changes to Open.'); }}>Send it</Button> : <><Button size="sm" variant="ghost" onClick={() => setEnd(i)}>Cancel invoice</Button><Button size="sm" variant="outline" onClick={() => say('Reminder sent', `${i.customer} gets a friendly note.`)}>Remind</Button><Button size="sm" disabled={!can.manage} onClick={() => { markPaid(i.id); say('Marked as paid', 'The money shows in Operating.'); }}>Mark as paid</Button></>}>
        <InvoicePreview number={i.number} status={<Status s={i.status} />} from={seller} to={customerOf(state.customers, i.customer)} issued={day(i.issued)} due={day(i.due)} items={i.items} paid={i.paid && i.status !== 'Paid' ? i.paid : 0} note={i.note} />
      </Detail> : null}
      {end ? <Confirm title={`Cancel ${end.number}?`} body={`${end.customer} can’t pay it any more. You can always send a new one.`} yes="Cancel the invoice" onYes={() => { patch('invoices', end.id, { status: 'Canceled' }); say('Invoice canceled'); }} onClose={() => setEnd(null)} /> : null}
    </Screen>
  );
}
export function Recurring() {
  const { state, patch } = useBank(), say = useSay(), live = state.series.filter((s) => s.status === 'Active');
  return (
    <Screen crumb={[{ label: 'Invoices', to: 'invoices' }, { label: 'Recurring invoices' }]} sub="Invoices that send themselves." actions={<LinkButton to="move/request" variant="primary">New recurring invoice</LinkButton>}>
      <DataTable searchable={false} rows={state.series} columns={[{ key: 'name', label: 'Invoice', render: (s) => <Two a={s.name} b={s.customer} /> }, { key: 'every', label: 'When', hideBelow: 640 }, { key: 'next', label: 'Next', hideBelow: 520, render: (s) => (s.status === 'Active' ? <When d={s.next} /> : '–') }, { key: 'sent', label: 'Sent', align: 'right', numeric: true, hideBelow: 760 }, { key: 'amount', label: 'Amount', align: 'right', render: (s) => <Money value={s.amount} /> }, { key: 'status', label: 'On', align: 'right', render: (s) => <Toggle aria-label={s.name} checked={s.status === 'Active'} onChange={(on) => { patch('series', s.id, { status: on ? 'Active' : 'Paused', next: s.next || '2027-02-05' }); say(on ? 'It sends again' : 'Paused'); }} /> }]} />
      <p style={text(13, 400, muted)}>{live.length} active, next on {day(live.map((s) => s.next).sort()[0])}.</p>
    </Screen>
  );
}
export function Customers() {
  const { state, add } = useBank(), say = useSay(), [open, setOpen] = React.useState<string | null>(null), [form, setForm] = React.useState(false);
  const rows = state.customers.map((c) => { const l = state.invoices.filter((i) => i.customer === c.name); return { ...c, open: sum(l.filter((i) => i.status === 'Open' || i.status === 'Overdue').map(leftOn)), paid: -sum(state.txns.filter((t) => t.who === c.name).map((t) => -t.amount)), count: l.length }; }), c = rows.find((x) => x.id === open);
  return (
    <Screen crumb={[{ label: 'Invoices', to: 'invoices' }, { label: 'Customers' }]} actions={<Button iconPath={PLUS} onClick={() => setForm(true)}>Add a customer</Button>}>
      <Listing rows={rows} noun="customer" searchKeys={['name', 'email']} onOpen={(x) => setOpen(x.id)} openId={open} columns={[{ key: 'name', label: 'Customer', sortable: true, render: (x) => <Who name={x.name} sub={x.email} /> }, { key: 'terms', label: 'Terms', hideBelow: 640 }, { key: 'paid', label: 'Paid this year', align: 'right', numeric: true, sortable: true, hideBelow: 520, render: (x) => <Money value={x.paid} cents={false} /> }, { key: 'open', label: 'Still owes', align: 'right', numeric: true, sortable: true, render: (x) => <Money value={x.open} /> }]} />
      {c ? <Detail open onClose={() => setOpen(null)} title={c.name} sub={c.email} items={[{ label: 'Address', value: <span style={{ whiteSpace: 'pre-line' }}>{c.address}</span> }, { label: 'Terms', value: c.terms }, { label: 'Customer since', value: day(c.since) }, { label: 'Still owes', value: <Money value={c.open} /> }]} actions={<LinkButton size="sm" variant="primary" to="move/request">New invoice</LinkButton>}>
        <div>{state.invoices.filter((i) => i.customer === c.name).map((i) => <div key={i.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderTop: rule }}><span style={{ flex: 1 }}><Two a={i.number} b={`Due ${day(i.due)}`} /></span><Status s={i.status} /><Money value={invoiceTotal(i)} /></div>)}</div>
      </Detail> : null}
      {form ? <FormDialog title="Add a customer" sub="Use a made-up name." submit="Add customer" onClose={() => setForm(false)} fields={[{ key: 'name', label: 'Name' }, { key: 'terms', label: 'Terms', kind: 'select', options: ['Net 15', 'Net 30', 'Net 45'], value: 'Net 30' }]} onSubmit={(v) => { add('customers', { id: `cx${Date.now()}`, name: String(v.name), email: 'sample@customer.example', address: 'A sample address', terms: String(v.terms), since: TODAY }); say(`${v.name} added`); }} /> : null}
    </Screen>
  );
}
export function Catalog() {
  const { state, add, patch, remove } = useBank(), say = useSay(), [form, setForm] = React.useState(false), [edit, setEdit] = React.useState<(typeof state.catalog)[number] | null>(null);
  return (
    <Screen crumb={[{ label: 'Invoices', to: 'invoices' }, { label: 'Catalog' }]} sub="Things you sell often, ready to drop into an invoice." actions={<Button iconPath={PLUS} onClick={() => setForm(true)}>Add an item</Button>}>
      <Listing rows={state.catalog} noun="item" searchKeys={['name']} onOpen={setEdit} columns={[{ key: 'name', label: 'Item', sortable: true, strong: true }, { key: 'unit', label: 'Per', hideBelow: 520 }, { key: 'sold', label: 'Sold this year', align: 'right', numeric: true, sortable: true, hideBelow: 520, render: (x) => x.sold.toLocaleString('en-US') }, { key: 'price', label: 'Price', align: 'right', numeric: true, sortable: true, render: (x) => <Money value={x.price} /> }]} bulk={(l, clear) => [{ label: 'Remove', tone: 'danger', onSelect: () => { l.forEach((x) => remove('catalog', x.id)); say(`${l.length} removed`); clear(); } }]} />
      {form || edit ? <FormDialog title={edit ? edit.name : 'Add an item'} submit="Save" onClose={() => { setForm(false); setEdit(null); }} fields={[{ key: 'name', label: 'Name', value: edit?.name }, { key: 'price', label: 'Price', kind: 'amount', value: edit?.price ?? null }, { key: 'unit', label: 'Per', kind: 'select', options: ['each', 'set', 'crate', 'design', 'hour'], value: edit?.unit ?? 'each' }]} onSubmit={(v) => { const row = { name: String(v.name), price: Number(v.price), unit: String(v.unit) }; if (edit) patch('catalog', edit.id, row); else add('catalog', { id: `ix${Date.now()}`, sold: 0, ...row }); say('Saved'); }} /> : null}
    </Screen>
  );
}

export function Accounting() {
  const { state, flag } = useBank(), say = useSay(), [files, setFiles] = React.useState<UploadFile[]>([]);
  const waiting = state.txns.filter((t) => !t.reviewed), on = state.flags.ledgerly;
  return (
    <Screen sub="Keep the books here, or send everything to the software you use.">
      <Two2>
        <Card title={`${BANK} Books`} description="Built in, and already up to date" action={<Badge tone="success">On</Badge>}><DescriptionList layout="between" size="sm" items={[{ label: 'Payments to check', value: waiting.length, action: <A to="books/transactions">Check them</A> }, { label: 'Closed through', value: 'Nov 30' }, { label: 'Last report', value: <A to="books/profit-and-loss">Profit and loss</A> }]} /></Card>
        <Card title="Other software" description="Sends each payment with its category and receipt">
          {['Ledgerly', 'Tallybook'].map((n, i) => <Switch key={n} divider={i > 0} label={n} description={i ? 'Every night' : 'As it happens'} checked={!!state.flags[n.toLowerCase()]} onChange={(v) => { flag(n.toLowerCase(), v); say(v ? `${n} is connected` : `${n} is off`, v ? 'In the demo nothing is sent.' : undefined); }} />)}
        </Card>
      </Two2>
      <Card title="What is ready to send"><AllocationBar label="Payments by state" items={[{ label: 'Checked, with a receipt', value: state.txns.filter((t) => t.reviewed && t.receipt).length }, { label: 'No receipt yet', value: state.txns.filter((t) => !t.receipt).length }, { label: 'Not checked yet', value: waiting.filter((t) => t.receipt).length }]} formatValue={(v) => String(v)} />{on ? <p style={{ ...text(13, 400, muted), marginTop: 12 }}>Ledgerly has everything up to today.</p> : null}</Card>
      <Card title="Files"><Grid min={300} gap={20}><Stack gap={10}><p style={text(13, 400, muted)}>Take every payment of the year as one spreadsheet file.</p><span><Button variant="outline" iconPath={DOWNLOAD} onClick={() => { download('cobalt-kiln-2026', state.txns.map((t) => ({ date: t.date, name: t.who, amount: t.amount, category: t.category }))); say('Saved as a spreadsheet file'); }}>Export 2026</Button></span></Stack><FileUpload compact title="Bring in categories" hint="A .csv file. It stays in this tab." accept=".csv" files={files} onAdd={(f) => setFiles(f.map((x, i) => ({ id: String(i), name: x.name, size: x.size })))} onRemove={(f) => setFiles((l) => l.filter((x) => x.id !== f.id))} /></Grid></Card>
    </Screen>
  );
}
