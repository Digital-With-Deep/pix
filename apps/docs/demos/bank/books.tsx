'use client';
// The Books area: records, reports and setup.
import * as React from 'react';
import { ActivityFeed, AllocationBar, Badge, BarChart, Button, ButtonGroup, Callout, Card, DataTable, DescriptionList, LineChart, Select, SortableList, Stack, StatementTable, Switch, TimeBrush, type StatementRow } from '@pix-ui/react';
import { ACCOUNTS, CATEGORIES, COMPANY, LEDGER, LINKED, ME, MONTHS, MONTH_NAMES, TODAY, cashLedger, cents, day, invoiceTotal, ledgerFor, monthOf, moves, sum, type Ledger, type Rule, type Txn } from './data';
import { balanceOn, useBank } from './store';
import { AGES, START, accountFor, aging, entries, holdings, monthEnd, monthStart, moved, netIncome, type Basis, type Entry } from './ledger';
import { A, AdminButton, Confirm, DOWNLOAD, Detail, FormDialog, LinkButton, Listing, Money, PLUS, Screen, Stats, Status, Two, Two2, When, Who, download, mono, muted, rule, text, useMoney, useSay } from './ui';
import { TxnDetail, topOf } from './money';

const PNL = LEDGER.filter((l) => l.type === 'Revenue' || l.type === 'Expenses');
const code = (l: Ledger) => <span style={{ fontFamily: mono }}>{l.code}</span>;

export function BooksHome() {
  const { state } = useBank(), money = useMoney(), [range, setRange] = React.useState<[number, number]>([9, 11]);
  const months = MONTHS.map((_, m) => { const x = moved(state, m ? monthEnd(m - 1) : START, monthEnd(m)); const rev = cents(-sum(LEDGER.filter((l) => l.type === 'Revenue').map((l) => x[l.name] ?? 0))); return { rev, cost: cents(rev - netIncome(x)), cash: balanceOn(state.txns, null, monthEnd(m)), x }; });
  const cut = months.slice(range[0], range[1] + 1), rev = sum(cut.map((m) => m.rev)), cost = sum(cut.map((m) => m.cost)), cash = months[range[1]].cash;
  const goods = sum(cut.map((m) => (m.x['Clay and glaze'] ?? 0) + (m.x.Shipping ?? 0))), names = range[0] === range[1] ? MONTH_NAMES[range[0]] : `${MONTH_NAMES[range[0]]} to ${MONTH_NAMES[range[1]]}`;
  const costs = LEDGER.filter((l) => l.type === 'Expenses').map((l) => ({ label: l.name, value: sum(cut.map((m) => m.x[l.name] ?? 0)) })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
  const waiting = state.txns.filter((t) => !t.reviewed).length, labels = cut.map((_, i) => MONTHS[range[0] + i]);
  return (
    <Screen sub={`How ${COMPANY} is doing, ${names} 2026.`}>
      {waiting ? <Callout tone="note" title={`${waiting} payments need a look`} action={<LinkButton size="sm" to="books/transactions">Categorize them</LinkButton>}>They are in the numbers below with a suggested ledger account.</Callout> : null}
      <Card><TimeBrush label="Months" value={range} onChange={setRange} data={months.map((m, i) => ({ label: MONTHS[i], name: `${MONTH_NAMES[i]} 2026`, value: m.rev }))} formatValue={(v) => money(v)} /></Card>
      <Stats items={[{ label: 'Cash at the end', value: <Money value={cash} cents={false} /> }, { label: 'Revenue', value: <Money value={rev} cents={false} /> }, { label: 'Costs', value: <Money value={cost} cents={false} /> }, { label: 'Profit', value: <Money value={cents(rev - cost)} cents={false} tone="auto" />, note: `${Math.round(((rev - cost) / rev) * 100)}% of revenue` }]} />
      <Two2>
        <Card title="Where costs went"><AllocationBar label="Costs by ledger account" items={topOf(costs, 6)} formatValue={(v) => money(v)} /></Card>
        <Card title="Revenue and costs">{cut.length > 1 ? <LineChart bare height={230} label="Revenue and costs" series={[{ label: 'Revenue', color: 'var(--chart-3, #0d9488)' }, { label: 'Costs', color: 'var(--chart-2, #ea580c)' }]} data={cut.map((m, i) => ({ label: labels[i], values: [m.rev, m.cost] }))} formatValue={(v) => money(v, { compact: true })} /> : <BarChart bare height={230} series={[{ label: 'Revenue', color: 'var(--chart-3, #0d9488)' }, { label: 'Costs', color: 'var(--chart-2, #ea580c)' }]} data={cut.map((m, i) => ({ label: labels[i], values: [m.rev, m.cost] }))} formatValue={(v) => money(v)} />}</Card>
      </Two2>
      <Card title="Health checks"><DescriptionList columns={2} layout="between" items={[{ label: 'Kept after goods and shipping', value: `${Math.round(((rev - goods) / rev) * 100)}%` }, { label: 'Months of costs in the bank', value: (cash / (cost / cut.length)).toFixed(1) }, { label: 'People, as a share of revenue', value: `${Math.round((sum(cut.map((m) => (m.x.Payroll ?? 0) + (m.x['Payroll taxes'] ?? 0))) / rev) * 100)}%` }, { label: 'Closed through', value: 'Nov 30' }]} /></Card>
    </Screen>
  );
}

// --- records ----------------------------------------------------------------
export function Categorize() {
  const { state, update, patch, can } = useBank(), say = useSay(), [tab, setTab] = React.useState('look'), [open, setOpen] = React.useState<string | null>(null);
  const rows = state.txns.filter((t) => moves(t) && (tab === 'all' || !t.reviewed)), choices = CATEGORIES.filter((c) => c !== 'Transfers' && c !== 'Loan payments').map((c) => ({ value: c, label: c, meta: ledgerFor(c)?.code }));
  const ok = (ids: string[]) => update((s) => ({ txns: s.txns.map((t) => (ids.includes(t.id) ? { ...t, reviewed: true } : t)) }));
  return (
    <Screen sub="Every payment belongs to a ledger account. Check the ones that were guessed." tabs={[{ value: 'look', label: 'To check', count: state.txns.filter((t) => !t.reviewed && moves(t)).length }, { value: 'all', label: 'All' }]} tab={tab} onTab={setTab}>
      <Listing key={tab} rows={rows} noun="payment" searchKeys={['who', 'category', 'note']} rowLabel={(t) => `${t.who}, ${day(t.date)}`} empty={{ title: 'All checked', body: 'New payments show up here when they come in.' }}
        filters={[{ key: 'how', label: 'Set by', options: ['Rule', 'Suggested', 'By hand'] }, { key: 'category', label: 'Ledger account', options: CATEGORIES }, { key: 'date', label: 'Date', type: 'date' }]}
        bulk={can.manage ? (l, clear) => [{ label: 'Looks right', variant: 'primary', onSelect: () => { ok(l.map((t) => t.id)); say(`${l.length} checked`); clear(); } }] : undefined}
        columns={[
          { key: 'date', label: 'Date', hideBelow: 520, sortable: true, render: (t) => <When d={t.date} /> }, { key: 'who', label: 'Payment', sortable: true, render: (t) => <button type="button" onClick={() => setOpen(t.id)} className="pix-o-focus lw-link" style={{ border: 0, padding: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left', ...text(13, 500) }}>{t.who}</button> },
          { key: 'amount', label: 'Amount', align: 'right', numeric: true, sortable: true, render: (t) => <Money value={t.amount} tone="auto" /> },
          { key: 'category', label: 'Ledger account', render: (t) => (t.category === 'Transfers' || t.category === 'Loan payments' ? accountFor(t) : <Select aria-label={`Ledger account for ${t.who}`} disabled={!can.manage} value={t.category} options={choices} onChange={(category) => { patch('txns', t.id, { category, how: 'By hand', reviewed: true }); say(`Moved to ${category}`); }} style={{ width: 190 }} menuWidth={260} />) },
          { key: 'how', label: 'Set by', hideBelow: 820, render: (t) => <Badge tone={t.how === 'Suggested' ? 'info' : 'neutral'}>{t.how}</Badge> },
          { key: 'act', label: '', align: 'right', hideBelow: 640, render: (t) => (t.reviewed ? <span style={text(12, 400, muted)}>Checked</span> : <Button size="sm" variant="ghost" disabled={!can.manage} onClick={() => ok([t.id])}>Looks right</Button>) },
        ]} />
      <TxnDetail key={open} id={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}
const owed = (s: ReturnType<typeof useBank>['state']) => s.invoices.filter((i) => i.status === 'Open' || i.status === 'Overdue').map((i) => ({ id: i.id, who: i.customer, amount: cents(invoiceTotal(i) - i.paid), due: i.due, label: i.number }));
const owe = (s: ReturnType<typeof useBank>['state']) => s.bills.filter((b) => b.status !== 'Paid').map((b) => ({ id: b.id, who: b.vendor, amount: b.amount, due: b.due, label: b.number }));
function Open({ kind }: { kind: 'invoice' | 'bill' }) {
  const { state } = useBank(), rows = kind === 'invoice' ? owed(state) : owe(state), late = rows.filter((r) => r.due < TODAY);
  return (
    <Screen sub={kind === 'invoice' ? 'Invoices you sent that nobody has paid in full.' : 'Bills you have and still have to pay.'} actions={<LinkButton to={kind === 'invoice' ? 'invoices' : 'payments/bills'}>{kind === 'invoice' ? 'Open invoicing' : 'Pay bills'}</LinkButton>}>
      <Stats items={[{ label: kind === 'invoice' ? 'Accounts receivable' : 'Accounts payable', value: <Money value={sum(rows.map((r) => r.amount))} /> }, { label: 'Late', value: <Money value={sum(late.map((r) => r.amount))} />, note: `${late.length} of ${rows.length}` }]} />
      <Listing rows={rows} noun={kind} searchKeys={['who', 'label']} sort={{ key: 'due', dir: 'asc' }} columns={[{ key: 'who', label: kind === 'invoice' ? 'Customer' : 'Vendor', render: (r) => <Who name={r.who} sub={<span style={{ fontFamily: mono }}>{r.label}</span>} /> }, { key: 'due', label: 'Due', sortable: true, render: (r) => <span>{day(r.due)}{r.due < TODAY ? <span style={{ marginLeft: 8 }}><Badge tone="danger">Late</Badge></span> : null}</span> }, { key: 'amount', label: 'Left to pay', align: 'right', numeric: true, sortable: true, render: (r) => <Money value={r.amount} /> }]} footer={(c, l) => (c.key === 'who' ? 'Total' : c.key === 'amount' ? <Money value={sum(l.map((r) => r.amount))} /> : null)} />
    </Screen>
  );
}
export const ToCollect = () => <Open kind="invoice" />;
export const ToPay = () => <Open kind="bill" />;

function Balances({ kind }: { kind: 'customer' | 'vendor' }) {
  const { state } = useBank(), list = kind === 'customer' ? owed(state) : owe(state);
  const names = kind === 'customer' ? state.customers.map((c) => c.name) : state.recipients.map((r) => r.name);
  const rows = names.map((name) => { const l = list.filter((x) => x.who === name), t = state.txns.filter((x) => x.who === name && moves(x)); return { id: name, name, open: sum(l.map((x) => x.amount)), late: sum(l.filter((x) => x.due < TODAY).map((x) => x.amount)), year: Math.abs(sum(t.map((x) => x.amount))), last: t[0]?.date }; });
  return (
    <Screen sub={kind === 'customer' ? 'What each customer bought and still owes.' : 'What you bought from each vendor and still owe.'}>
      <Listing rows={rows} noun={kind} searchKeys={['name']} sort={{ key: 'open', dir: 'desc' }} columns={[{ key: 'name', label: kind === 'customer' ? 'Customer' : 'Vendor', sortable: true, render: (r) => <Who name={r.name} /> }, { key: 'last', label: 'Last payment', hideBelow: 640, render: (r) => <When d={r.last} /> }, { key: 'year', label: 'This year', align: 'right', numeric: true, sortable: true, hideBelow: 520, render: (r) => <Money value={r.year} cents={false} /> }, { key: 'late', label: 'Late', align: 'right', numeric: true, sortable: true, hideBelow: 640, render: (r) => <Money value={r.late} tone={r.late ? undefined : 'quiet'} /> }, { key: 'open', label: 'Owed now', align: 'right', numeric: true, sortable: true, render: (r) => <Money value={r.open} /> }]} footer={(c, l) => (c.key === 'name' ? 'Total' : c.key === 'open' ? <Money value={sum(l.map((r) => r.open))} /> : c.key === 'late' ? <Money value={sum(l.map((r) => r.late))} /> : null)} />
    </Screen>
  );
}
export const CustomerBalances = () => <Balances kind="customer" />;
export const VendorBalances = () => <Balances kind="vendor" />;

export function PayrollEntries() {
  const { state } = useBank(), pay = state.txns.filter((t) => t.account === 'payroll' && t.category === 'Payroll'), rows = pay.map((p) => { const tax = state.txns.find((t) => t.category === 'Payroll taxes' && t.date === p.date); return { id: p.id, date: p.date, net: -p.amount, tax: -(tax?.amount ?? 0), all: cents(-p.amount - (tax?.amount ?? 0)) }; });
  return (
    <Screen sub="Each payday goes into the books by itself, matched to the money that left the Payroll account.">
      <Listing rows={rows} noun="payday" filters={[{ key: 'date', label: 'Date', type: 'date' }]} columns={[{ key: 'date', label: 'Payday', sortable: true, render: (r) => <Two a={day(r.date)} b="Twice a month" /> }, { key: 'net', label: 'To people', align: 'right', hideBelow: 520, render: (r) => <Money value={r.net} /> }, { key: 'tax', label: 'Taxes', align: 'right', hideBelow: 520, render: (r) => <Money value={r.tax} /> }, { key: 'all', label: 'In the books', align: 'right', render: (r) => <Money value={r.all} strong /> }, { key: 'm', label: 'Bank', align: 'right', render: () => <Status s="Matched" /> }]} />
    </Screen>
  );
}

export function Journal() {
  const { state, add, remove, can } = useBank(), say = useSay(), [form, setForm] = React.useState(false), [open, setOpen] = React.useState<string | null>(null);
  const names = LEDGER.map((l) => ({ value: l.name, label: l.name, meta: l.code })), j = state.journal.find((x) => x.id === open);
  return (
    <Screen sub="Changes to the books that no payment explains, such as wear on the kilns." actions={<Button iconPath={PLUS} disabled={!can.manage} onClick={() => setForm(true)}>New entry</Button>}>
      <Listing rows={state.journal} noun="entry" searchKeys={['id', 'memo', 'debit', 'credit']} onOpen={(x) => setOpen(x.id)} openId={open} rowLabel={(x) => x.memo} filters={[{ key: 'date', label: 'Date', type: 'date' }, { key: 'by', label: 'By', options: [...new Set(state.journal.map((x) => x.by))] }]}
        columns={[{ key: 'memo', label: 'Entry', render: (x) => <Two a={x.memo} b={<span style={{ fontFamily: mono }}>{x.id}</span>} /> }, { key: 'date', label: 'Date', sortable: true, hideBelow: 520, render: (x) => <When d={x.date} /> }, { key: 'debit', label: 'Debit', hideBelow: 700 }, { key: 'credit', label: 'Credit', hideBelow: 700 }, { key: 'amount', label: 'Amount', align: 'right', numeric: true, sortable: true, render: (x) => <Money value={x.amount} /> }]} />
      {j ? <Detail open onClose={() => setOpen(null)} title={j.memo} sub={j.id} items={[{ label: 'Date', value: day(j.date) }, { label: 'By', value: j.by }]} actions={j.date > '2026-11-30' ? <Button size="sm" variant="outline" disabled={!can.manage} onClick={() => { remove('journal', j.id); setOpen(null); say('Entry deleted', 'The reports follow.'); }}>Delete</Button> : undefined}>
        <DataTable searchable={false} rows={[{ id: 'd', account: j.debit, debit: j.amount, credit: 0 }, { id: 'c', account: j.credit, debit: 0, credit: j.amount }]} columns={[{ key: 'account', label: 'Ledger account' }, { key: 'debit', label: 'Debit', align: 'right', render: (r) => (r.debit ? <Money value={r.debit} /> : null) }, { key: 'credit', label: 'Credit', align: 'right', render: (r) => (r.credit ? <Money value={r.credit} /> : null) }]} />
        {j.date <= '2026-11-30' ? <p style={text(13, 400, muted)}>November is closed, so this entry stays as it is.</p> : null}
      </Detail> : null}
      {form ? <FormDialog title="New journal entry" sub="One amount, from one ledger account to another." submit="Save entry" onClose={() => setForm(false)} fields={[{ key: 'memo', label: 'What it is for' }, { key: 'amount', label: 'Amount', kind: 'amount' }, { key: 'debit', label: 'Debit', kind: 'select', options: names }, { key: 'credit', label: 'Credit', kind: 'select', options: names }]} onSubmit={(v) => { add('journal', { id: `JE-${119 + state.journal.filter((x) => Number(x.id.slice(3)) > 118).length}`, date: TODAY, memo: String(v.memo), amount: Number(v.amount), debit: String(v.debit), credit: String(v.credit), by: ME }); say('Entry saved', 'The reports follow.'); }} /> : null}
    </Screen>
  );
}

// --- reports ----------------------------------------------------------------
type Period = { key: string; label: string; after: string; through: string };
const PERIODS: Record<string, { label: string; list: Period[]; total?: boolean }> = {
  recent: { label: 'Last 3 months', total: true, list: [9, 10, 11].map((m) => ({ key: `m${m}`, label: MONTHS[m], after: monthEnd(m - 1), through: monthEnd(m) })) },
  quarters: { label: 'Quarters', total: true, list: [0, 1, 2, 3].map((q) => ({ key: `q${q}`, label: `Q${q + 1}`, after: q ? monthEnd(q * 3 - 1) : START, through: monthEnd(q * 3 + 2) })) },
  months: { label: 'Every month', total: true, list: MONTHS.map((l, m) => ({ key: `m${m}`, label: l, after: m ? monthEnd(m - 1) : START, through: monthEnd(m) })) },
};
function useReport() {
  const [period, setPeriod] = React.useState('recent'), [basis, setBasis] = React.useState<Basis>('accrual');
  const controls = <><Select aria-label="Period" value={period} onChange={setPeriod} searchable={false} options={Object.entries(PERIODS).map(([value, p]) => ({ value, label: p.label }))} style={{ width: 150 }} /><ButtonGroup size="sm" label="Basis" value={basis} onChange={setBasis} items={[{ value: 'accrual', label: 'Accrual' }, { value: 'cash', label: 'Cash' }]} /></>;
  return { ...PERIODS[period], basis, controls };
}
/** Grouped ledger accounts as statement rows, with a total for each group. */
const grouped = (list: Ledger[], value: (l: Ledger) => number[], total?: (g: string) => string): StatementRow[] => [...new Set(list.map((l) => l.group))].map((g) => {
  const rows = list.filter((l) => l.group === g).map((l) => ({ id: l.name, label: l.name, values: value(l) })).filter((r) => r.values.some(Boolean));
  const all = rows.reduce<number[]>((a, r) => r.values.map((v, i) => cents(v + (a[i] ?? 0))), []);
  return { id: `g:${g}`, label: g, values: all, hideWhenOpen: true, children: [...rows, { id: `t:${g}`, label: total?.(g) ?? `Total ${g.toLowerCase()}`, values: all, total: true }] };
}).filter((g) => g.children!.length > 1);
const addUp = (...lists: number[][]) => lists[0].map((_, i) => cents(lists.reduce((n, l) => n + (l[i] ?? 0), 0)));
/** What is behind one line of a report. */
function Behind({ name, after, through, onClose }: { name: string | null; after: string; through: string; onClose: () => void }) {
  const { state } = useBank();
  if (!name) return null;
  const rows = entries(state).filter((e) => e.account === name && e.date > after && e.date <= through), l = LEDGER.find((x) => x.name === name);
  return <Detail open onClose={onClose} title={name} sub={l ? <>Ledger account {code(l)}</> : undefined}><DataTable searchable={false} pageSize={12} rows={rows} emptyMessage="No payments behind this line. It comes from open invoices or bills." columns={[{ key: 'date', label: 'Date', render: (e) => <When d={e.date} /> }, { key: 'who', label: 'What' }, { key: 'n', label: 'Amount', align: 'right', render: (e) => <Money value={e.debit || -e.credit} /> }]} /></Detail>;
}
const exportRows = (name: string, columns: { label: string }[], rows: StatementRow[]) => { const flat = (l: StatementRow[]): StatementRow[] => l.flatMap((r) => [r, ...flat(r.children ?? [])]); download(name, flat(rows).map((r) => ({ line: r.label, ...Object.fromEntries(columns.map((c, i) => [c.label, (r.values as number[])?.[i] ?? ''])) }))); };

export function ProfitAndLoss() {
  const { state } = useBank(), { list, basis, controls } = useReport(), [line, setLine] = React.useState<string | null>(null);
  const cols = [...list, { key: 'total', label: 'Total', after: list[0].after, through: list[list.length - 1].through }], m = cols.map((p) => moved(state, p.after, p.through, basis));
  const of = (type: Ledger['type'], group: (g: string) => boolean) => grouped(LEDGER.filter((l) => l.type === type && group(l.group)), (l) => m.map((x) => cents((type === 'Revenue' ? -1 : 1) * (x[l.name] ?? 0))));
  const rev = of('Revenue', (g) => g === 'Revenue'), goods = of('Expenses', (g) => g === 'Cost of goods'), costs = of('Expenses', (g) => g !== 'Cost of goods'), other = of('Revenue', (g) => g !== 'Revenue');
  const tot = (r: StatementRow[]) => (r.length ? addUp(...r.map((x) => x.values as number[])) : m.map(() => 0)), minus = (a: number[], b: number[]) => a.map((v, i) => cents(v - b[i]));
  const gross = minus(tot(rev), tot(goods)), run = minus(gross, tot(costs)), rows: StatementRow[] = [...rev, ...goods, { id: 'gross', label: 'Gross profit', values: gross, total: true }, ...costs, { id: 'run', label: 'Operating profit', values: run, total: true }, ...other, { id: 'net', label: 'Net profit', values: m.map(netIncome), total: true }];
  return (
    <Screen sub="What came in, what it cost, and what was left. Press a line to see what is behind it." actions={<Button variant="outline" iconPath={DOWNLOAD} onClick={() => exportRows('profit-and-loss', cols, rows)}>Export</Button>}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{controls}</div>
      <StatementTable caption="Profit and loss, 2026" columns={cols} rows={rows} onSelect={(r) => { if (PNL.some((l) => l.name === r.id)) setLine(r.id!); }} />
      <Behind name={line} after={cols[0].after} through={cols[cols.length - 1].through} onClose={() => setLine(null)} />
    </Screen>
  );
}
export function BalanceSheet() {
  const { state } = useBank(), { list, basis, controls } = useReport(), [line, setLine] = React.useState<string | null>(null);
  const cols = list.map((p) => ({ ...p, label: day(p.through) })), h = cols.map((p) => holdings(state, p.through, basis));
  const of = (type: Ledger['type'], sign: number) => grouped(LEDGER.filter((l) => l.type === type), (l) => h.map((x) => cents(sign * (x[l.name] ?? 0))));
  const assets = of('Assets', 1), debts = of('Liabilities', -1), eq = LEDGER.filter((l) => l.type === 'Equity').map((l) => ({ id: l.name, label: l.name, values: h.map((x) => -x[l.name]) })), profit = { id: 'profit', label: 'Profit this year', values: h.map((x) => x.profit) };
  const tot = (r: { values?: unknown }[]) => addUp(...r.map((x) => x.values as number[])), equity = tot([...eq, profit]), A1 = tot(assets), L1 = tot(debts);
  const rows: StatementRow[] = [...assets, { id: 'A', label: 'Total assets', values: A1, total: true }, ...debts, { id: 'L', label: 'Total liabilities', values: L1, total: true }, { id: 'E', label: 'Equity', hideWhenOpen: true, values: equity, children: [...eq, profit, { id: 'Et', label: 'Total equity', values: equity, total: true }] }, { id: 'LE', label: 'Liabilities and equity', values: addUp(L1, equity), total: true }];
  return (
    <Screen sub="What the company has, what it owes, and what belongs to its owners." actions={<Button variant="outline" iconPath={DOWNLOAD} onClick={() => exportRows('balance-sheet', cols, rows)}>Export</Button>}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{controls}</div>
      <StatementTable caption="Balance sheet, 2026" columns={cols} rows={rows} onSelect={(r) => { if (LEDGER.some((l) => l.name === r.id)) setLine(r.id!); }} />
      <Behind name={line} after={START} through={cols[cols.length - 1].through} onClose={() => setLine(null)} />
    </Screen>
  );
}
export function CashFlow() {
  const { state } = useBank(), { list, controls } = useReport(), cols = [...list, { key: 'total', label: 'Total', after: list[0].after, through: list[list.length - 1].through }], m = cols.map((p) => moved(state, p.after, p.through));
  const line = (id: string, label: string) => ({ id, label, values: m.map((x) => cents(-(x[id] ?? 0))) }), tot = (r: { values: number[] }[]) => addUp(...r.map((x) => x.values));
  const run = [{ id: 'net', label: 'Net profit', values: m.map(netIncome) }, line('Accounts receivable', 'Change in what customers owe'), line('Inventory', 'Change in stock'), line('Accounts payable', 'Change in what you owe'), line('Credit card', 'Change in the credit card'), line('Kilns and equipment', 'Wear on kilns, not paid in cash')], fund = [line('Growth loan', 'Loan repaid'), line('Owner contributions', 'Paid in by owners')], a = tot(run), b = tot(fund);
  const cash = ACCOUNTS.map((x) => cashLedger(x.id).name), change = m.map((x) => sum(cash.map((c) => x[c] ?? 0)));
  const rows: StatementRow[] = [{ id: 'run', label: 'From running the business', values: a, hideWhenOpen: true, children: [...run, { id: 'rt', label: 'Total from running it', values: a, total: true }] }, { id: 'fund', label: 'From lenders and owners', values: b, hideWhenOpen: true, children: [...fund.filter((f) => f.values.some(Boolean)), { id: 'ft', label: 'Total from lenders and owners', values: b, total: true }] }, { id: 'ch', label: 'Change in cash', values: change, total: true }, { id: 's', label: 'Cash at the start', values: cols.map((p) => balanceOn(state.txns, null, p.after)) }, { id: 'e', label: 'Cash at the end', values: cols.map((p) => balanceOn(state.txns, null, p.through)), total: true }];
  return <Screen sub="Why the bank balance moved by a different amount than the profit." actions={<Button variant="outline" iconPath={DOWNLOAD} onClick={() => exportRows('cash-flow', cols, rows)}>Export</Button>}><div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{controls}</div><StatementTable caption="Cash flow, 2026" labelHeading="Movement" columns={cols} rows={rows} /></Screen>;
}
export function GeneralLedger() {
  const { state } = useBank(), all = React.useMemo(() => entries(state), [state]), n = (l: Entry[], k: 'debit' | 'credit') => <Money value={sum(l.map((e) => e[k]))} />;
  return (
    <Screen sub="Every line in the books. Debits and credits always add up to the same." actions={<Button variant="outline" iconPath={DOWNLOAD} onClick={() => download('general-ledger', all.map(({ date, account, who, debit, credit }) => ({ date, account, who, debit, credit })))}>Export</Button>}>
      <Listing rows={all} noun="line" searchKeys={['who', 'account', 'memo']} groupBy="account" pageSize={40} start={{ date: [monthStart(11), monthEnd(11)] }}
        filters={[{ key: 'account', label: 'Ledger account', options: LEDGER.map((l) => ({ value: l.name, label: l.name, description: l.code })) }, { key: 'date', label: 'Date', type: 'date' }, { key: 'from', label: 'From', options: ['Payment', 'Journal entry'] }]}
        columns={[{ key: 'date', label: 'Date', sortable: true, render: (e) => <When d={e.date} /> }, { key: 'who', label: 'What', render: (e) => <Two a={e.who} b={e.from === 'Journal entry' ? e.memo : undefined} /> }, { key: 'debit', label: 'Debit', align: 'right', numeric: true, render: (e) => (e.debit ? <Money value={e.debit} /> : null) }, { key: 'credit', label: 'Credit', align: 'right', numeric: true, render: (e) => (e.credit ? <Money value={e.credit} /> : null) }]}
        footer={(c, l) => (c.key === 'who' ? 'Total' : c.key === 'debit' ? n(l, 'debit') : c.key === 'credit' ? n(l, 'credit') : null)} />
    </Screen>
  );
}
function Aging({ kind }: { kind: 'in' | 'out' }) {
  const { state } = useBank(), list = kind === 'in' ? owed(state) : owe(state), a = aging(list, TODAY), rows: StatementRow[] = [...a.rows, { id: 'total', label: 'Total', values: a.total, total: true }], money = useMoney();
  return (
    <Screen sub={kind === 'in' ? 'Unpaid invoices, by how late they are.' : 'Unpaid bills, by how late they are.'} actions={<Button variant="outline" iconPath={DOWNLOAD} onClick={() => exportRows(kind === 'in' ? 'owed-to-you' : 'you-owe', AGES, rows)}>Export</Button>}>
      <Card><AllocationBar label="By age" items={AGES.slice(0, 5).map((x, i) => ({ label: x.label, value: a.total[i], color: ['var(--chart-3, #0d9488)', 'var(--chart-5, #ca8a04)', 'var(--chart-2, #ea580c)', 'var(--claim, #b91c1c)', 'var(--claim, #b91c1c)'][i] })).filter((x) => x.value)} formatValue={(v) => money(v)} /></Card>
      <StatementTable caption={kind === 'in' ? 'Owed to you' : 'What you owe'} labelHeading={kind === 'in' ? 'Customer' : 'Vendor'} columns={AGES} rows={rows} defaultCollapsed={a.rows.map((r) => r.id)} />
    </Screen>
  );
}
export const OwedToYou = () => <Aging kind="in" />;
export const YouOwe = () => <Aging kind="out" />;

// --- set up -----------------------------------------------------------------
export function Reconcile() {
  const { state, flag, can } = useBank(), say = useSay(), [account, setAccount] = React.useState('operating'), [month, setMonth] = React.useState(11), key = (m: number) => `rec-${account}-${m}`;
  const done = (m: number) => m < 11 || !!state.flags[key(m)], a = ACCOUNTS.find((x) => x.id === account)!;
  return (
    <Screen sub="Check the books against the bank’s own statement, a month at a time." actions={<Select aria-label="Account" value={account} onChange={(v) => { setAccount(v); setMonth(11); }} searchable={false} options={ACCOUNTS.map((x) => ({ value: x.id, label: x.name }))} style={{ width: 180 }} />}>
      <div role="group" aria-label="Month" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))', gap: 8 }}>
        {MONTHS.map((l, m) => <button key={l} type="button" aria-pressed={m === month} onClick={() => setMonth(m)} className="pix-o-focus lw-row" style={{ padding: '10px 12px', textAlign: 'left', cursor: 'pointer', background: 'var(--surface, #fff)', border: `1px solid ${m === month ? 'var(--accent-solid, #047857)' : 'var(--border, #e4e4e7)'}`, borderRadius: 'var(--radius-md, 4px)' }}><Two a={l} b={done(m) ? 'Matched' : 'To do'} /></button>)}
      </div>
      <Match key={key(month)} account={account} month={month} done={done(month)} onDone={() => { flag(key(month), true); say(`${MONTH_NAMES[month]} matches`, `${a.name} agrees with the statement.`); }} disabled={!can.manage} />
    </Screen>
  );
}
function Match({ account, month, done, onDone, disabled }: { account: string; month: number; done: boolean; onDone: () => void; disabled: boolean }) {
  const { state } = useBank(), rows = state.txns.filter((t) => t.account === account && monthOf(t.date) === month && moves(t)), settled = (t: Txn) => t.status === 'Settled';
  // The statement leaves out what had not arrived by the end of the month. One settled row starts unticked, so there is something to find.
  const [picked, setPicked] = React.useState(() => rows.filter(settled).slice(done ? 0 : 1).map((t) => t.id));
  const start = balanceOn(state.txns, account, month ? monthEnd(month - 1) : START), statement = cents(start + sum(rows.filter(settled).map((t) => t.amount))), books = cents(start + sum(rows.filter((t) => picked.includes(t.id)).map((t) => t.amount))), off = cents(statement - books);
  return (
    <Stack gap={16}>
      <Stats items={[{ label: 'Statement says', value: <Money value={statement} /> }, { label: 'What you matched', value: <Money value={books} /> }, { label: 'Difference', value: <Money value={off} tone={off ? undefined : 'in'} />, note: off ? 'Look for a payment of this size' : 'They agree' }]} />
      {done ? <p style={text(13, 400, muted)}>{MONTH_NAMES[month]} is matched. Nothing is left to do.</p> : <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Button disabled={off !== 0 || disabled} onClick={onDone}>Finish {MONTH_NAMES[month]}</Button>{off ? <span style={text(13, 400, muted)}>You can finish once the difference is zero.</span> : null}</div>}
      <DataTable rows={rows} searchPlaceholder="Search this month" selectable={!done} selected={picked} onSelectedChange={setPicked} rowLabel={(t) => t.who} pageSize={50} columns={[{ key: 'date', label: 'Date', render: (t) => <When d={t.date} /> }, { key: 'who', label: 'Payment', render: (t) => <Two a={t.who} b={settled(t) ? undefined : 'Not on the statement yet'} /> }, { key: 'amount', label: 'Amount', align: 'right', numeric: true, sortable: true, render: (t) => <Money value={t.amount} tone="auto" /> }]} />
    </Stack>
  );
}
export function Chart() {
  const { state, addRow } = useBank(), say = useSay(), [tab, setTab] = React.useState('all'), [form, setForm] = React.useState(false), h = holdings(state, TODAY), m = moved(state, START, TODAY);
  const extra = (state.lists.ledger ?? []) as unknown as Ledger[], list = [...LEDGER, ...extra].filter((l) => tab === 'all' || l.type === tab);
  const rows = list.map((l) => ({ id: l.code, ...l, value: cents((l.type === 'Assets' || l.type === 'Expenses' ? 1 : -1) * ((l.type === 'Revenue' || l.type === 'Expenses' ? m[l.name] : h[l.name]) ?? 0)) }));
  return (
    <Screen sub="The ledger accounts every payment is sorted into. Yearly totals for revenue and costs, balances for the rest." actions={<Button iconPath={PLUS} onClick={() => setForm(true)}>Add an account</Button>} tabs={['all', 'Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'].map((t) => ({ value: t, label: t === 'all' ? 'All' : t }))} tab={tab} onTab={setTab}>
      <Listing key={tab} rows={rows} noun="account" searchKeys={['name', 'code', 'group']} groupBy="type" pageSize={50} columns={[{ key: 'code', label: 'Code', render: code }, { key: 'name', label: 'Name', strong: true }, { key: 'group', label: 'Group', hideBelow: 640 }, { key: 'value', label: 'Amount', align: 'right', numeric: true, render: (l) => <Money value={l.value} /> }]} />
      {form ? <FormDialog title="Add a ledger account" submit="Add" onClose={() => setForm(false)} fields={[{ key: 'name', label: 'Name' }, { key: 'code', label: 'Code', value: '64100' }, { key: 'type', label: 'Type', kind: 'select', options: ['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'], value: 'Expenses' }]} onSubmit={(v) => { addRow('ledger', { id: String(v.code), code: v.code, name: v.name, type: v.type, group: 'Added by you' }); say(`${v.name} added`); }} /> : null}
    </Screen>
  );
}
export function Rules() {
  const { state, update, add, remove, can } = useBank(), say = useSay(), [form, setForm] = React.useState(false), [gone, setGone] = React.useState<Rule | null>(null);
  return (
    <Screen sub="The first rule that fits a payment sets its ledger account. Drag to change which one is tried first." actions={<Button iconPath={PLUS} disabled={!can.manage} onClick={() => setForm(true)}>New rule</Button>}>
      <Card padding="none"><SortableList<Rule> label="Rules" numbered disabled={!can.manage} items={state.rules} onChange={(rules) => { update(() => ({ rules })); say('Order saved'); }} renderItem={(r) => (
        <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 16px', width: '100%' }}><span style={{ flex: '1 1 220px', minWidth: 0 }}><Two a={r.label} b={r.when.join(', and ')} /></span><span style={{ flex: '0 1 200px' }}><Two a={r.then} b={r.last ? `Last used ${day(r.last)}` : 'Not used yet'} /></span><Button size="sm" variant="ghost" onClick={() => setGone(r)}>Delete</Button></span>)} /></Card>
      {gone ? <Confirm title={`Delete the rule ${gone.label}?`} body="Payments it already sorted stay where they are." yes="Delete" onYes={() => { remove('rules', gone.id); say('Rule deleted'); }} onClose={() => setGone(null)} /> : null}
      {form ? <FormDialog title="New rule" sub="It goes first. Drag it lower if another rule should win." submit="Save rule" onClose={() => setForm(false)} fields={[{ key: 'label', label: 'Name of the rule' }, { key: 'has', label: 'The payment’s name contains' }, { key: 'way', label: 'Kind of payment', kind: 'select', options: ['Any', 'Money in', 'Money out', 'Paid by card'], value: 'Any' }, { key: 'then', label: 'Ledger account', kind: 'select', options: CATEGORIES.slice(0, -3) }]}
        onSubmit={(v) => { const hits = state.txns.filter((t) => !t.reviewed && t.who.toLowerCase().includes(String(v.has).toLowerCase()) && (v.way === 'Any' || (v.way === 'Money in' ? t.amount > 0 : v.way === 'Money out' ? t.amount < 0 : !!t.card))).map((t) => t.id); add('rules', { id: `u${Date.now()}`, label: String(v.label), when: [`Name contains ${v.has}`, ...(v.way === 'Any' ? [] : [String(v.way)])], then: String(v.then), last: hits.length ? TODAY : '' }); update((s) => ({ txns: s.txns.map((t) => (hits.includes(t.id) ? { ...t, category: String(v.then), how: 'Rule' as const, reviewed: true } : t)) })); say('Rule saved', hits.length ? `It sorted ${hits.length} waiting ${hits.length === 1 ? 'payment' : 'payments'}.` : 'It works from the next payment on.'); }} /> : null}
    </Screen>
  );
}
export function BookAccounts() {
  const { state, patch } = useBank(), say = useSay();
  return (
    <Screen sub="Where the books get their numbers from.">
      <DataTable searchable={false} rows={[...ACCOUNTS.map((a) => ({ id: a.id, name: a.name, kind: a.kind, ledger: cashLedger(a.id), status: 'Linked', linked: false })), ...state.linked.map((l) => ({ id: l.id, name: l.name, kind: l.kind, ledger: null, status: l.status, linked: true }))]} columns={[{ key: 'name', label: 'Account', render: (r) => <Who name={r.name} sub={r.kind} /> }, { key: 'ledger', label: 'Ledger account', hideBelow: 640, render: (r) => (r.ledger ? <>{r.ledger.name} <span style={{ color: muted }}>{code(r.ledger)}</span></> : 'Not in the books') }, { key: 'status', label: 'Status', align: 'right', render: (r) => (r.status === 'Linked' ? <Status s="Linked" /> : <Button size="sm" variant="outline" onClick={() => { patch('linked', r.id, { status: 'Linked' }); say(`${r.name} is linked again`, 'The demo skips the sign-in.'); }}>Link again</Button>) }]} />
      <p style={text(13, 400, muted)}>{LINKED.length} accounts at other banks are linked to see them, and stay out of the reports.</p>
    </Screen>
  );
}
export function BookDetails() {
  const { state, flag } = useBank(), say = useSay(), [close, setClose] = React.useState(false), closed = state.flags.closedDec;
  return (
    <Screen actions={!closed ? <AdminButton onClick={() => setClose(true)}>Close December</AdminButton> : undefined}>
      <Two2>
        <Card title="Basics"><DescriptionList layout="between" items={[{ label: 'Company', value: `${COMPANY}, Inc.` }, { label: 'Year starts', value: 'January 1' }, { label: 'Usual basis', value: 'Accrual' }, { label: 'Currency', value: 'US dollars' }, { label: 'Closed through', value: closed ? 'Dec 31' : 'Nov 30' }]} /></Card>
        <Card title="Automation"><Switch label="Suggest a ledger account" description="For payments no rule fits. You check them on Categorize." checked={state.flags['suggest-ledger'] !== false} onChange={(v) => flag('suggest-ledger', v)} /><Switch divider label="Match paydays by themselves" description="Payroll entries appear with no work." checked={state.flags['match-payroll'] !== false} onChange={(v) => flag('match-payroll', v)} /></Card>
      </Two2>
      <Card title="Latest changes"><ActivityFeed items={[{ id: '1', actor: 'Priya Nair', action: 'added', target: 'December depreciation, kilns', time: 'Today' }, { id: '2', actor: 'Tandem Accounting', action: 'closed', target: 'November', time: 'Dec 9' }, { id: '3', actor: 'Books assistant', agent: true, action: 'sorted', target: '112 payments in November', time: 'Dec 2' }]} /></Card>
      {close ? <Confirm danger={false} title="Close December?" body="Payments and entries in December can’t be changed after this, unless an admin opens the month again." yes="Close December" onYes={() => { flag('closedDec', true); say('December is closed'); }} onClose={() => setClose(false)} /> : null}
    </Screen>
  );
}
export function Tags({ groups = false }: { groups?: boolean }) {
  const { state, patch, add, remove } = useBank(), say = useSay(), [form, setForm] = React.useState(false);
  const used = (t: string) => state.txns.filter((x) => x.tag === t).length, tags = state.tags.flatMap((g) => g.tags.map((t) => ({ id: `${g.id}-${t}`, name: t, group: g.name, gid: g.id })));
  return (
    <Screen sub={groups ? 'Tags that answer the same question belong together.' : 'Labels of your own, for questions the ledger accounts don’t answer.'} actions={<Button iconPath={PLUS} onClick={() => setForm(true)}>{groups ? 'New group' : 'New tag'}</Button>}>
      {groups ? <Listing rows={state.tags} noun="group" columns={[{ key: 'name', label: 'Group', strong: true }, { key: 'tags', label: 'Tags', render: (g) => <span style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{g.tags.length ? g.tags.map((t) => <Badge key={t}>{t}</Badge>) : <span style={{ color: muted }}>None yet</span>}</span> }, { key: 'created', label: 'Made', hideBelow: 560, render: (g) => <When d={g.created} /> }, { key: 'x', label: '', align: 'right', render: (g) => <Button size="sm" variant="ghost" onClick={() => { remove('tags', g.id); say(`${g.name} deleted`); }}>Delete</Button> }]} />
        : <Listing rows={tags} noun="tag" searchKeys={['name', 'group']} filters={[{ key: 'group', label: 'Group', options: state.tags.map((g) => g.name) }]} columns={[{ key: 'name', label: 'Tag', render: (t) => <Badge>{t.name}</Badge> }, { key: 'group', label: 'Group' }, { key: 'used', label: 'Payments', align: 'right', numeric: true, hideBelow: 520, render: (t) => used(t.name) }, { key: 'x', label: '', align: 'right', render: (t) => <Button size="sm" variant="ghost" onClick={() => { patch('tags', t.gid, { tags: state.tags.find((g) => g.id === t.gid)!.tags.filter((x) => x !== t.name) }); say(`${t.name} deleted`); }}>Delete</Button> }]} />}
      {form ? <FormDialog title={groups ? 'New group' : 'New tag'} submit="Create" onClose={() => setForm(false)} fields={groups ? [{ key: 'name', label: 'Name' }] : [{ key: 'name', label: 'Name' }, { key: 'group', label: 'Group', kind: 'select', options: state.tags.map((g) => ({ value: g.id, label: g.name })) }]} onSubmit={(v) => { if (groups) add('tags', { id: `g${Date.now()}`, name: String(v.name), tags: [], created: TODAY }); else patch('tags', String(v.group), { tags: [...state.tags.find((g) => g.id === v.group)!.tags, String(v.name)] }); say(`${v.name} created`); }} /> : null}
    </Screen>
  );
}
