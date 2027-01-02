'use client';
// Cards, Subscriptions, Credit card, Team spending, Budgets, Reimbursements and Policies.
import * as React from 'react';
import { AllocationBar, Amount, AvatarGroup, Badge, BarChart, Button, ButtonGroup, Card, DataTable, DescriptionList, Dialog, Grid, MaskedValue, PaymentCard, Progress, AmountField, type FilterBarFilter } from '@pix-ui/react';
import { CATEGORIES, ME, MONTHS, SUBSCRIPTIONS, TODAY, addDays, cents, day, monthOf, sum, type BankCard, type Budget, type Reimbursement } from './data';
import { useBank } from './store';
import { A, AdminButton, Confirm, ConfirmGroup, DOWNLOAD, Detail, FormDialog, LinkButton, Listing, Money, PLUS, Screen, Stats, Status, Two, Two2, When, Who, download, muted, rule, text, useMoney, useSay, Toggle, type Group } from './ui';
import { totals, txnColumns, useCredit } from './money';

const CARD_STATUS = { active: 'Active', frozen: 'Frozen', canceled: 'Canceled' };
const PER = { month: 'a month', day: 'a day', use: 'once' };
export function Cards() {
  const { state, patch, can } = useBank(), say = useSay(), money = useMoney();
  const mine = !can.seeAll, rows = state.cards.filter((c) => !mine || c.holder === ME);
  const [open, setOpen] = React.useState<string | null>(null), [end, setEnd] = React.useState<BankCard | null>(null), [limit, setLimit] = React.useState<BankCard | null>(null);
  const c = state.cards.find((x) => x.id === open), pay = c ? state.txns.filter((t) => t.card === c.last4).slice(0, 5) : [];
  const freeze = (x: BankCard) => { const on = x.status === 'frozen'; patch('cards', x.id, { status: on ? 'active' : 'frozen' }); say(on ? 'Card works again' : 'Card frozen', on ? undefined : 'New payments are declined until you turn it back on.'); };
  return (
    <Screen sub={mine ? 'Your cards' : 'Every card the company gave out, and what it can spend.'} actions={<><LinkButton to="cards/subscriptions">Subscriptions</LinkButton>{can.move ? <LinkButton to="move/card" variant="primary">Create a card</LinkButton> : null}</>}>
      <Listing rows={rows} noun="card" searchKeys={['label', 'holder', 'last4']} onOpen={(x) => setOpen(x.id)} openId={open} groupBy={mine ? undefined : 'holder'} rowLabel={(x) => x.label}
        filters={[{ key: 'status', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'frozen', label: 'Frozen' }, { value: 'canceled', label: 'Canceled' }] }, { key: 'form', label: 'Form', options: ['Virtual', 'Physical'] }, { key: 'kind', label: 'Kind', options: ['Debit', 'Credit'] }] as FilterBarFilter<BankCard>[]}
        columns={[
          { key: 'label', label: 'Card', render: (x) => <Two a={<>{x.label}{x.agent ? <span>{'\u2002'}<Badge tone="info">Agent</Badge></span> : null}{x.single ? <span>{'\u2002'}<Badge>One use</Badge></span> : null}</>} b={<span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>•••• {x.last4}</span>} /> },
          { key: 'form', label: 'Kind', hideBelow: 700, render: (x) => `${x.form}, ${x.kind.toLowerCase()}` },
          { key: 'spent', label: 'Spent of its limit', render: (x) => <span style={{ display: 'block', minWidth: 120 }}><span style={text(12, 400, muted)}><Money value={x.spent} cents={false} /> of {money(x.limit)}</span><Progress size="sm" value={x.spent} max={x.limit} showValue={false} tone={x.spent / x.limit > 0.9 ? 'warning' : 'neutral'} /></span> },
          { key: 'status', label: 'Status', align: 'right', render: (x) => <Status s={CARD_STATUS[x.status]} /> },
        ]} />
      {c ? (
        <Detail open onClose={() => setOpen(null)} title={c.label} sub={c.holder} actions={c.status === 'canceled' ? <Button size="sm" onClick={() => setOpen(null)}>Close</Button> : <><Button size="sm" variant="ghost" disabled={!can.move} onClick={() => setEnd(c)}>Cancel card</Button><AdminButton size="sm" variant="outline" onClick={() => setLimit(c)}>Change limit</AdminButton><Button size="sm" onClick={() => freeze(c)}>{c.status === 'frozen' ? 'Unfreeze' : 'Freeze'}</Button></>}>
          <PaymentCard label={c.label} name={c.holder} last4={c.last4} expiry={c.expiry} status={c.status} network="Larkwell" look={c.agent ? 'accent' : c.form === 'Virtual' ? 'light' : 'dark'} spent={state.hidden ? undefined : c.spent} limit={state.hidden ? undefined : c.limit} />
          <DescriptionList labelWidth={120} items={[
            { label: 'Number', value: <MaskedValue value={`0000 0000 0000 ${c.last4}`} label="card number" />, hint: 'A sample number. It pays for nothing.' }, { label: 'Expires', value: c.expiry, mono: true }, { label: 'Limit', value: `${money(c.limit)} ${PER[c.per]}` },
            { label: 'Budget', value: c.budget ? state.budgets.find((b) => b.id === c.budget)?.name : null, empty: 'None' }, { label: 'Pays from', value: c.kind === 'Credit' ? 'Credit card balance' : 'Operating' }, c.agent ? { label: 'Used by', value: 'Restock agent', hint: 'Buys studio supplies on its own, up to this limit.' } : null,
          ]} />
          <div><p style={{ ...text(13, 500), marginBottom: 4 }}>Latest payments</p>{pay.length ? pay.map((t, i) => <div key={t.id} style={{ display: 'flex', gap: 12, padding: '8px 0', borderTop: i ? rule : 0 }}><span style={{ flex: 1 }}><Two a={t.who} b={day(t.date)} /></span><Money value={t.amount} /></div>) : <p style={text(13, 400, muted)}>Nothing on this card yet.</p>}</div>
        </Detail>
      ) : null}
      {end ? <Confirm title={`Cancel ${end.label}?`} body="The card stops at once and can’t be turned back on. Payments that already went through stay." yes="Cancel the card" onYes={() => { patch('cards', end.id, { status: 'canceled' }); say('Card canceled'); }} onClose={() => setEnd(null)} /> : null}
      {limit ? <FormDialog title={`Limit for ${limit.label}`} submit="Save limit" fields={[{ key: 'limit', label: 'Highest amount', kind: 'amount', value: limit.limit, hint: `${money(limit.spent)} is spent already.` }]} onClose={() => setLimit(null)} onSubmit={(v) => { patch('cards', limit.id, { limit: Number(v.limit) }); say('Limit saved'); }} /> : null}
    </Screen>
  );
}

export function Subscriptions() {
  const { state, addRow } = useBank(), say = useSay(), blocked = new Set((state.lists.blocked ?? []).map((x) => x.id)), [stop, setStop] = React.useState<(typeof SUBSCRIPTIONS)[number] | null>(null);
  const live = SUBSCRIPTIONS.filter((s) => !blocked.has(s.id)), month = sum(live.map((s) => (s.every === 'Yearly' ? s.amount / 12 : s.amount)));
  return (
    <Screen crumb={[{ label: 'Cards', to: 'cards' }, { label: 'Subscriptions' }]} sub="Payments that come back by themselves, found on your cards.">
      <Stats items={[{ label: 'A month, on average', value: <Money value={month} cents={false} /> }, { label: 'A year', value: <Money value={month * 12} cents={false} /> }, { label: 'Next one', value: day(live[0]?.next), note: live[0]?.who }]} />
      <DataTable searchable={false} rows={SUBSCRIPTIONS} columns={[
        { key: 'who', label: 'Subscription', render: (s) => <Who name={s.who} sub={`${s.holder}, card ${s.card}`} /> }, { key: 'next', label: 'Next payment', hideBelow: 520, sortable: true, render: (s) => (blocked.has(s.id) ? '–' : <When d={s.next} />) },
        { key: 'change', label: 'Since last year', hideBelow: 680, align: 'right', render: (s) => (s.change ? `Up ${s.change}%` : 'Same') }, { key: 'amount', label: 'Amount', align: 'right', render: (s) => <Two a={<Money value={s.amount} />} b={s.every} /> },
        { key: 'act', label: '', align: 'right', render: (s) => (blocked.has(s.id) ? <Badge>Blocked</Badge> : <Button size="sm" variant="ghost" onClick={() => setStop(s)}>Block</Button>) },
      ]} />
      {stop ? <Confirm title={`Block ${stop.who}?`} body={`The card declines their next payment on ${day(stop.next)}. It doesn’t cancel your plan with them, so tell them too.`} yes="Block it" onYes={() => { addRow('blocked', { id: stop.id }); say(`${stop.who} is blocked`); }} onClose={() => setStop(null)} /> : null}
    </Screen>
  );
}

export function CreditCard() {
  const { state, update, flag, balance, can } = useBank(), c = useCredit(), money = useMoney(), say = useSay(), [pay, setPay] = React.useState(false), [amount, setAmount] = React.useState<number | null>(null);
  const rows = state.txns.filter((t) => t.card && t.card !== '9035' && t.card !== '7741'), months = MONTHS.map((m, i) => ({ label: m, values: [-sum(rows.filter((t) => monthOf(t.date) === i).map((t) => t.amount))] }));
  const bad = amount == null || amount <= 0 ? 'Enter an amount above zero.' : amount > c.balance ? 'That is more than you owe.' : amount > balance('operating') ? 'Operating doesn’t hold that much.' : null;
  return (
    <Screen crumb={[{ label: 'Cards', to: 'cards' }, { label: 'Credit card' }]} sub="One balance for every credit card you gave out." actions={<AdminButton onClick={() => { setAmount(c.balance); setPay(true); }}>Pay the balance</AdminButton>}>
      <Two2>
        <Card title="Balance"><Amount value={c.balance} size="xl" /><AllocationBar style={{ marginTop: 14 }} label="Limit" total={c.limit} restLabel="Left to spend" formatValue={(v) => money(v)} items={[{ label: 'Settled', value: cents(c.balance - c.pending) }, { label: 'On the way', value: c.pending }]} /></Card>
        <Card title="Payment"><DescriptionList layout="between" size="sm" items={[{ label: 'Due', value: day(c.due) }, { label: 'Pays from', value: 'Operating' }, { label: 'Cash back this month', value: <Money value={c.back} tone="in" /> }]} /><Toggle label="Pay it in full by itself" description={state.flags['autopay-card'] ? `Takes the whole balance on ${day(c.due)}.` : 'Off. Pay it yourself before the due date.'} checked={state.flags['autopay-card']} disabled={!can.move} onChange={(v) => flag('autopay-card', v)} /></Card>
      </Two2>
      <Card title="Spent on credit each month"><BarChart bare height={170} series={[{ label: 'Spent', color: 'var(--accent-solid, #047857)' }]} data={months} formatValue={(v) => money(v)} /></Card>
      <Listing rows={rows} noun="purchase" searchKeys={['who', 'by']} pageSize={15} filters={[{ key: 'by', label: 'Person', options: ['Marcus Boyd', 'Ines Carvalho', 'Jonah Reyes'] }, { key: 'date', label: 'Date', type: 'date' }]} columns={[...txnColumns().filter((x) => ['date', 'who', 'category', 'amount'].includes(x.key)), { key: 'back', label: 'Cash back', align: 'right', hideBelow: 640, render: (t) => <Money value={cents(-t.amount * 0.015)} tone="quiet" /> }]} />
      <Dialog open={pay} onOpenChange={setPay} title="Pay the credit card" size="sm" description={`Operating holds ${money(balance('operating'))}.`} footer={<><Button variant="outline" onClick={() => setPay(false)}>Not now</Button><Button disabled={!!bad} onClick={() => { const n = amount!; update((s) => ({ cardPaid: cents(s.cardPaid + n), next: s.next + 1, txns: [{ id: `txn-n${s.next}`, date: TODAY, who: 'Credit card payment', amount: -n, account: 'operating', method: 'Transfer' as const, category: 'Transfers', status: 'Settled' as const, receipt: true, how: 'By hand' as const, reviewed: true, by: ME }, ...s.txns] })); setPay(false); say(`${money(n, { cents: true })} paid`, 'Your limit is free again right away.'); }}>Pay {amount && !bad ? money(amount, { cents: true }) : ''}</Button></>}>
        <AmountField label="Amount" size="lg" value={amount} onChange={setAmount} error={amount != null && bad ? bad : undefined} presets={[{ label: 'Whole balance', value: c.balance }, { label: 'Settled only', value: cents(c.balance - c.pending) }, 5000]} />
      </Dialog>
    </Screen>
  );
}

export function TeamSpend() {
  const { state } = useBank(), money = useMoney(), [span, setSpan] = React.useState('30');
  const t = state.txns.filter((x) => x.card && x.date > addDays(TODAY, -Number(span))), all = -sum(t.map((x) => x.amount)), missing = t.filter((x) => !x.receipt);
  const people = state.people.map((p) => ({ ...p, spent: -sum(t.filter((x) => x.by === p.name).map((x) => x.amount)), cards: state.cards.filter((c) => c.holder === p.name && c.status !== 'canceled').length, missing: t.filter((x) => x.by === p.name && !x.receipt).length }));
  return (
    <Screen sub="Who spends what, on cards and in expenses." actions={<ButtonGroup label="Period" value={span} onChange={setSpan} items={[{ value: '30', label: '30 days' }, { value: '90', label: '90 days' }]} />}>
      <Stats items={[{ label: 'Spent on cards', value: <Money value={all} cents={false} /> }, { label: 'Expenses to review', value: state.reimbursements.filter((r) => r.status === 'Needs review').length, note: <A to="spend/reimbursements">Review them</A> }, { label: 'Receipts missing', value: missing.length, note: <A to="transactions">See the payments</A> }, { label: 'Budgets close to full', value: state.budgets.filter((b) => b.status === 'Active' && b.spent / b.limit > 0.85).length, note: <A to="spend/budgets">Open budgets</A> }]} />
      <Card title="By category"><AllocationBar label="Spending by category" columns={2} items={totals(t, (x) => x.category).slice(0, 6)} formatValue={(v) => money(v)} /></Card>
      <Listing rows={people} noun="person" searchKeys={['name', 'department']} filters={[{ key: 'department', label: 'Department', options: [...new Set(people.map((p) => p.department))] }]} sort={{ key: 'spent', dir: 'desc' }} columns={[
        { key: 'name', label: 'Person', render: (p) => <Who name={p.name} sub={p.title} /> }, { key: 'department', label: 'Department', hideBelow: 640 }, { key: 'cards', label: 'Cards', align: 'right', numeric: true, hideBelow: 520 },
        { key: 'missing', label: 'Receipts missing', align: 'right', numeric: true, hideBelow: 700 }, { key: 'spent', label: 'Spent', align: 'right', numeric: true, sortable: true, render: (p) => <Money value={p.spent} /> },
      ]} />
    </Screen>
  );
}

export function Budgets() {
  const { state, add, patch } = useBank(), money = useMoney(), say = useSay(), [tab, setTab] = React.useState('Active'), [open, setOpen] = React.useState<string | null>(null), [form, setForm] = React.useState(false);
  const b = state.budgets.find((x) => x.id === open);
  const card = (x: Budget) => { const used = x.spent / x.limit; return (
    <button key={x.id} type="button" onClick={() => setOpen(x.id)} className="pix-o-focus lw-row" style={{ textAlign: 'left', padding: 18, background: 'var(--surface, #fff)', border: '1px solid var(--border, #e4e4e7)', borderRadius: 'var(--radius-card, var(--radius-md, 4px))', cursor: 'pointer' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Progress variant="ring" size={64} value={x.spent} max={x.limit} tone={used >= 1 ? 'danger' : used > 0.85 ? 'warning' : 'accent'} /><span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', ...text(14, 600) }}>{x.name}</span><span style={{ display: 'block', ...text(13, 400, muted) }}>{x.spent > x.limit ? `${money(x.spent - x.limit)} over` : `${money(x.limit - x.spent)} left`} of {money(x.limit)} a {x.per}</span></span></span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}><AvatarGroup avatars={x.people} size={24} max={4} /><span style={text(12, 400, muted)}>{x.owner} looks after it</span></span>
    </button>); };
  return (
    <Screen sub="A pot of money for a purpose, with people and cards that share it." actions={<AdminButton iconPath={PLUS} onClick={() => setForm(true)}>New budget</AdminButton>} tabs={['Active', 'Ended'].map((s) => ({ value: s, label: s, count: state.budgets.filter((x) => x.status === s).length }))} tab={tab} onTab={setTab}>
      <Grid min={320} gap={16}>{state.budgets.filter((x) => x.status === tab).map(card)}</Grid>
      {b ? <Detail open onClose={() => setOpen(null)} title={b.name} sub={`${b.owner} looks after it`} status={b.status} items={[{ label: 'Limit', value: `${money(b.limit)} a ${b.per}` }, { label: 'Spent', value: <Money value={b.spent} /> }, { label: 'Ends', value: b.until ? day(b.until) : null, empty: 'No end date' }, { label: 'People', value: b.people.join(', ') }]} actions={b.status === 'Active' ? <AdminButton size="sm" variant="outline" onClick={() => { patch('budgets', b.id, { status: 'Ended', until: TODAY }); say(`${b.name} ended`, 'Its cards stop until you give them another budget.'); setOpen(null); }}>End this budget</AdminButton> : undefined}>
        <div><p style={{ ...text(13, 500), marginBottom: 4 }}>Cards on it</p>{state.cards.filter((c) => c.budget === b.id && c.status !== 'canceled').map((c) => <div key={c.id} style={{ display: 'flex', gap: 12, padding: '8px 0' }}><span style={{ flex: 1 }}><Two a={c.label} b={`${c.holder}, ${c.last4}`} /></span><Money value={c.spent} /></div>)}{state.cards.every((c) => c.budget !== b.id) ? <p style={text(13, 400, muted)}>No cards yet. Choose this budget when you create one.</p> : null}</div>
      </Detail> : null}
      {form ? <FormDialog title="New budget" submit="Create budget" onClose={() => setForm(false)} fields={[{ key: 'name', label: 'Name' }, { key: 'limit', label: 'Limit', kind: 'amount' }, { key: 'per', label: 'Starts over every', kind: 'select', options: [{ value: 'month', label: 'Month' }, { value: 'quarter', label: 'Quarter' }], value: 'month' }, { key: 'owner', label: 'Who looks after it', kind: 'select', options: state.people.map((p) => p.name) }]} onSubmit={(v) => { add('budgets', { id: `bud${Date.now()}`, name: String(v.name), limit: Number(v.limit), per: v.per as Budget['per'], owner: String(v.owner), spent: 0, people: [String(v.owner)], status: 'Active' }); say('Budget created'); setTab('Active'); }} /> : null}
    </Screen>
  );
}

export function Reimbursements() {
  const { state, update, add, can } = useBank(), money = useMoney(), say = useSay(), [tab, setTab] = React.useState(can.seeAll ? 'review' : 'mine'), [open, setOpen] = React.useState<string | null>(null), [form, setForm] = React.useState(false), [ask, setAsk] = React.useState<Group | null>(null);
  const rows = state.reimbursements.filter((r) => ({ review: r.status === 'Needs review', all: true, mine: r.who === ME })[tab]), r = state.reimbursements.find((x) => x.id === open);
  const decide = (ids: string[], status: Reimbursement['status']) => update((s) => ({ reimbursements: s.reimbursements.map((x) => (ids.includes(x.id) ? { ...x, status } : x)), tasks: s.tasks.map((t) => (t.ref && ids.includes(t.ref) && !t.done ? { ...t, done: true, outcome: status } : t)) }));
  const askFor = (l: Reimbursement[], status: 'Approved' | 'Declined', clear: () => void) => {
    const yes = status === 'Approved';
    setAsk({ verb: yes ? 'Approve' : 'Decline', noun: 'expense', danger: !yes, yes: yes ? 'Approve' : 'Decline', rows: l.map((x) => ({ key: x.id, name: x.what, note: x.receipt ? undefined : 'no receipt', amount: x.amount })),
      body: yes ? 'People get it back with payroll on Jan 15. You can’t change your answer later.' : 'People are told, and nothing is paid back. You can’t change your answer later.',
      onYes: () => { decide(l.map((x) => x.id), status); clear(); say(`${l.length} ${status.toLowerCase()}`, yes ? 'They are paid with the next payroll.' : undefined); } });
  };
  return (
    <Screen sub={can.seeAll ? 'What people paid for themselves, and get back with their pay.' : 'What you paid for yourself, and get back with your pay.'} actions={<Button iconPath={PLUS} onClick={() => setForm(true)}>Submit an expense</Button>} tabs={can.seeAll ? [{ value: 'review', label: 'To review', count: state.reimbursements.filter((x) => x.status === 'Needs review').length }, { value: 'all', label: 'All' }, { value: 'mine', label: 'Yours' }] : undefined} tab={tab} onTab={setTab}>
      <Listing key={tab} rows={rows} noun="expense" searchKeys={['who', 'what']} onOpen={(x) => setOpen(x.id)} openId={open} rowLabel={(x) => x.what} empty={{ title: tab === 'review' ? 'Nothing to review' : 'No expenses yet', body: tab === 'review' ? 'New expenses from your team land here.' : 'Submit one, and it is paid with your next payroll.' }}
        filters={[{ key: 'category', label: 'Category', options: ['Equipment', 'Meals', 'Office', 'Travel'] }, { key: 'status', label: 'Status', options: ['Needs review', 'Approved', 'Paid', 'Declined'] }]}
        extra={<Button size="sm" variant="ghost" iconPath={DOWNLOAD} onClick={() => download('expenses', rows)}>Export</Button>}
        bulk={can.move && tab === 'review' ? (l, clear) => [{ label: 'Decline', onSelect: () => askFor(l, 'Declined', clear) }, { label: 'Approve', variant: 'primary', onSelect: () => askFor(l, 'Approved', clear) }] : undefined} bulkDetail={(l) => <Money value={sum(l.map((x) => x.amount))} />}
        columns={[{ key: 'what', label: 'Expense', render: (x) => <Two a={x.what} b={x.who} /> }, { key: 'date', label: 'Date', hideBelow: 520, sortable: true, render: (x) => <When d={x.date} /> }, { key: 'category', label: 'Category', hideBelow: 680 }, { key: 'receipt', label: 'Receipt', hideBelow: 680, render: (x) => (x.receipt ? 'Attached' : 'None') }, { key: 'amount', label: 'Amount', align: 'right', numeric: true, sortable: true, render: (x) => <Money value={x.amount} /> }, { key: 'status', label: 'Status', align: 'right', render: (x) => <Status s={x.status} /> }]} />
      {r ? <Detail open onClose={() => setOpen(null)} title={r.what} sub={r.who} amount={-r.amount} status={r.status} items={[{ label: 'Date', value: day(r.date) }, { label: 'Category', value: r.category }, { label: 'Receipt', value: r.receipt ? 'Attached' : null, empty: 'None' }, { label: 'Note', value: r.note, empty: 'No note' }, { label: 'Paid back', value: r.status === 'Paid' ? 'With payroll on Dec 15' : r.status === 'Declined' ? 'No' : 'With payroll on Jan 15' }]}
        actions={r.status === 'Needs review' && can.seeAll ? <><Button size="sm" variant="outline" disabled={!can.move} onClick={() => { decide([r.id], 'Declined'); say('Declined', `${r.who} is told.`); }}>Decline</Button><AdminButton size="sm" onClick={() => { decide([r.id], 'Approved'); say('Expense approved'); }}>Approve {money(r.amount, { cents: true })}</AdminButton></> : undefined} /> : null}
      {ask ? <ConfirmGroup ask={ask} onClose={() => setAsk(null)} /> : null}
      {form ? <FormDialog title="Submit an expense" sub="Use made-up details. Nothing is sent." submit="Submit" onClose={() => setForm(false)} fields={[{ key: 'what', label: 'What was it' }, { key: 'amount', label: 'Amount', kind: 'amount' }, { key: 'date', label: 'Date', kind: 'date', value: TODAY }, { key: 'category', label: 'Category', kind: 'select', options: CATEGORIES.slice(4, -2) }, { key: 'receipt', label: 'I have the receipt', kind: 'switch', value: true }, { key: 'note', label: 'Note', optional: true }]} onSubmit={(v) => { add('reimbursements', { id: `rx${Date.now()}`, who: ME, what: String(v.what), amount: Number(v.amount), date: String(v.date), category: String(v.category), status: 'Needs review', receipt: !!v.receipt, note: String(v.note) || undefined }); say('Expense sent for review'); }} /> : null}
    </Screen>
  );
}

export function Policies() {
  const { state, patch, can } = useBank(), money = useMoney(), say = useSay(), [edit, setEdit] = React.useState<(typeof state.policies)[number] | null>(null);
  return (
    <Screen sub="Rules that check spending, so people don’t have to ask.">
      {(['Receipts', 'Card spending', 'Reimbursements'] as const).map((g) => (
        <Card key={g} title={g} padding="none">{state.policies.filter((p) => p.group === g).map((p, i) => (
          <div key={p.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px', padding: '14px 18px', borderTop: i ? rule : 0 }}>
            <span style={{ flex: '1 1 280px' }}><Two a={p.name} b={p.rule} /></span>{p.amount != null ? <Button size="sm" variant="ghost" disabled={!can.move} onClick={() => setEdit(p)}>Above {money(p.amount)}</Button> : null}
            <Toggle aria-label={p.name} checked={p.on} disabled={!can.move} onChange={(on) => { patch('policies', p.id, { on }); say(on ? 'Rule is on' : 'Rule is off', p.name); }} />
          </div>))}</Card>
      ))}
      {edit ? <FormDialog title={edit.name} sub={edit.rule} submit="Save" onClose={() => setEdit(null)} fields={[{ key: 'amount', label: 'Above', kind: 'amount', value: edit.amount }]} onSubmit={(v) => { patch('policies', edit.id, { amount: Number(v.amount) }); say('Rule saved'); }} /> : null}
    </Screen>
  );
}
