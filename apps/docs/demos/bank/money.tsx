'use client';
// Home, To do, Ask, Accounts, Treasury, Financing, Transactions and Insights.
import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  AllocationBar, Amount, Badge, BarChart, Button, ButtonGroup, Callout, Card, Conversation, DataTable, DescriptionList, Dialog, EmptyState, FileUpload, Grid, LineChart, MaskedValue, MilestoneTrack, PaymentCard, Progress, PromptInput, SankeyChart, Select, SortableList, Stack, Switch, TimeBrush, UsageMeter,
  type ConversationMessage, type DataTableColumn, type UploadFile,
} from '@pix-ui/react';
import { ACCOUNTS, CATEGORIES, COMPANY, ME, MONTHS, MONTH_NAMES, TODAY, addDays, cents, day, fullDay, isTransfer, monthOf, moves, sum, type Account, type Task, type Txn } from './data';
import { balanceOn, useBank } from './store';
import { href } from './routes';
import { A, AdminButton, Confirm, DOWNLOAD, Detail, FormDialog, LinkButton, Listing, Money, PLUS, Screen, Stats, Status, Two, Two2, When, Who, accountOptions, download, muted, rule, text, useMoney, useSay, type Kids } from './ui';

const nameOf = (id: string) => ACCOUNTS.find((a) => a.id === id)?.name ?? id;
export const IN = 'var(--chart-3, #0d9488)';
export const OUT = 'var(--chart-2, #ea580c)';

/** Money in and out for each month, without moves between your own accounts. */
export function monthly(txns: Txn[], account?: string) {
  return MONTHS.map((_, m) => {
    const t = txns.filter((x) => monthOf(x.date) === m && moves(x) && (account ? x.account === account : !isTransfer(x)));
    return { in: sum(t.filter((x) => x.amount > 0).map((x) => x.amount)), out: -sum(t.filter((x) => x.amount < 0).map((x) => x.amount)) };
  });
}
/** Totals by a property, largest first. */
export function totals(txns: Txn[], by: (t: Txn) => string) {
  const m = new Map<string, number>();
  for (const t of txns) m.set(by(t), cents((m.get(by(t)) ?? 0) + Math.abs(t.amount)));
  return [...m].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}
export const topOf = (list: { label: string; value: number }[], n: number, rest = 'Everything else') => (list.length > n ? [...list.slice(0, n), { label: rest, value: sum(list.slice(n).map((x) => x.value)) }] : list);

// --- home -------------------------------------------------------------------
const MODULES: Record<string, string> = { balance: 'Balance', accounts: 'Accounts', todo: 'To do', cards: 'Credit card', bills: 'Bills and invoices', flow: 'Money in and out', recent: 'Latest payments' };

function BalanceCard() {
  const { state, total } = useBank(), money = useMoney();
  const [span, setSpan] = React.useState('90');
  const n = Number(span), step = n > 120 ? 14 : n > 40 ? 5 : 2;
  const points = Array.from({ length: Math.floor(n / step) + 1 }, (_, i) => addDays(TODAY, -(Math.floor(n / step) - i) * step)).map((d) => ({ label: day(d), values: [balanceOn(state.txns, null, d)] }));
  const from = addDays(TODAY, -n), t = state.txns.filter((x) => x.date > from && moves(x) && !isTransfer(x));
  return (
    <Card title="Balance across accounts" action={<ButtonGroup size="sm" label="Period" value={span} onChange={setSpan} items={[{ value: '30', label: '30 days' }, { value: '90', label: '90 days' }, { value: '365', label: 'Year' }]} />}>
      <Amount value={total} size="xl" />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 20px', margin: '6px 0 14px', ...text(13, 400, muted) }}>
        <span><Money value={sum(t.filter((x) => x.amount > 0).map((x) => x.amount))} cents={false} tone="auto" /> in</span>
        <span><Money value={sum(t.filter((x) => x.amount < 0).map((x) => x.amount))} cents={false} /> out</span>
      </div>
      <LineChart bare area height={190} label="Balance over time" series={[{ label: 'Balance', color: 'var(--accent-solid, #047857)' }]} data={points} min={Math.min(...points.map((p) => p.values[0])) * 0.94} formatValue={(v) => money(v, { compact: true })} />
    </Card>
  );
}
function AccountsCard() {
  const { balance } = useBank();
  return (
    <Card title="Accounts" action={<LinkButton size="sm" variant="ghost" to="accounts">All accounts</LinkButton>} padding="none">
      {ACCOUNTS.map((a, i) => (
        <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderTop: i ? rule : 0 }}>
          <span style={{ flex: 1, minWidth: 0 }}><Two a={<A to={a.id === 'treasury' ? 'treasury' : `accounts/${a.id}`}>{a.name}</A>} b={`${a.kind} ending ${a.number.slice(-4)}`} /></span>
          <Money value={balance(a.id)} strong />
        </div>
      ))}
    </Card>
  );
}
function TodoCard() {
  const { state } = useBank(), open = state.tasks.filter((t) => !t.done);
  return (
    <Card title="To do" description={open.length ? `${open.length} ${open.length === 1 ? 'thing waits' : 'things wait'} for you` : undefined} action={<LinkButton size="sm" variant="ghost" to="tasks">Open</LinkButton>} padding="none">
      {open.length ? open.slice(0, 4).map((t, i) => (
        <div key={t.id} style={{ display: 'flex', alignItems: 'baseline', gap: 12, padding: '10px 18px', borderTop: i ? rule : 0 }}>
          <span style={{ flex: 1, minWidth: 0 }}><Two a={<A to="tasks">{t.title}</A>} b={`By ${day(t.due)}`} /></span>{t.amount ? <Money value={t.amount} /> : null}
        </div>
      )) : <EmptyState compact bordered={false} icon="check" title="All caught up" body="New approvals land here." />}
    </Card>
  );
}
export function useCredit() {
  const { state } = useBank();
  const spent = sum(state.cards.filter((c) => c.kind === 'Credit').map((c) => c.spent));
  return { limit: 90000, balance: cents(spent + 6210.4 - state.cardPaid), pending: 1335.8, due: '2027-01-08', back: cents(spent * 0.015) };
}
function CreditCard() {
  const c = useCredit(), { state } = useBank(), money = useMoney();
  return (
    <Card title="Credit card" action={<LinkButton size="sm" variant="ghost" to="cards/credit">Open</LinkButton>}>
      <Amount value={c.balance} size="lg" />
      <Progress value={c.balance} max={c.limit} size="sm" label="Used of the limit" formatValue={() => `${money(c.limit - c.balance)} left`} style={{ margin: '12px 0' }} />
      <p style={text(12, 400, muted)}>{state.flags['autopay-card'] ? `Pays itself from Operating on ${day(c.due)}.` : `Due ${day(c.due)}.`}</p>
    </Card>
  );
}
function BillsCard() {
  const { state } = useBank();
  const owe = state.bills.filter((b) => b.status !== 'Paid'), late = owe.filter((b) => b.due < TODAY), open = state.invoices.filter((i) => i.status === 'Open' || i.status === 'Overdue');
  const left = (i: (typeof open)[number]) => i.items.reduce((n, l) => n + l.quantity * l.unitPrice, 0) - i.paid;
  return (
    <Card title="Bills and invoices">
      <DescriptionList layout="between" divider={false} size="sm" items={[
        { label: <A to="payments/bills">{`${owe.length} bills to pay`}</A>, value: <Money value={sum(owe.map((b) => b.amount))} /> },
        { label: 'Past due', value: <Money value={sum(late.map((b) => b.amount))} /> },
        { label: <A to="invoices">{`${open.length} invoices to collect`}</A>, value: <Money value={sum(open.map(left))} /> },
        { label: 'Past due', key: 'late-in', value: <Money value={sum(open.filter((i) => i.status === 'Overdue').map(left))} /> },
      ]} />
    </Card>
  );
}
function FlowCard() {
  const { state } = useBank(), money = useMoney();
  const [m, setM] = React.useState(11), rows = monthly(state.txns), t = state.txns.filter((x) => monthOf(x.date) === m && moves(x) && !isTransfer(x));
  const net = rows[m].in - rows[m].out, last3 = rows.slice(Math.max(0, m - 3), m), usual = last3.length ? last3.reduce((n, r) => n + r.out, 0) / last3.length : rows[m].out;
  return (
    <Card title="Money in and out" action={<Select aria-label="Month" value={String(m)} onChange={(v) => setM(Number(v))} options={MONTH_NAMES.map((x, i) => ({ value: String(i), label: x }))} searchable={false} style={{ width: 140 }} />}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 28 }}>
        {([['In', rows[m].in, t.filter((x) => x.amount > 0)], ['Out', rows[m].out, t.filter((x) => x.amount < 0)]] as const).map(([name, value, list]) => (
          <div key={name} style={{ minWidth: 0 }}>
            <p style={text(12, 400, muted)}>{name}</p>
            <Amount value={value} size="lg" cents={false} />
            <AllocationBar label={name === 'In' ? 'Where it came from' : 'Where it went'} height={10} items={topOf(totals(list, (x) => (name === 'In' ? x.who : x.category)), 4)} formatValue={(v) => money(v)} style={{ marginTop: 12 }} />
          </div>
        ))}
      </div>
      <p style={{ ...text(13, 400, muted), marginTop: 14 }}>You {net >= 0 ? 'kept' : 'spent'} <Money value={Math.abs(net)} cents={false} strong /> {net >= 0 ? 'this month' : 'more than came in'}. Spending was {rows[m].out > usual * 1.03 ? 'above' : rows[m].out < usual * 0.97 ? 'below' : 'about the same as'} the three months before.</p>
    </Card>
  );
}
function RecentCard() {
  const { state } = useBank(), [open, setOpen] = React.useState<string | null>(null);
  return (
    <Card title="Latest payments" action={<LinkButton size="sm" variant="ghost" to="transactions">All transactions</LinkButton>} padding="none">
      <DataTable bare searchable={false} rows={state.txns.filter((t) => !isTransfer(t)).slice(0, 7)} columns={txnColumns().filter((c) => ['date', 'who', 'account', 'amount'].includes(c.key))} onRowClick={(t) => setOpen(t.id)} />
      <TxnDetail id={open} onClose={() => setOpen(null)} />
    </Card>
  );
}
export function Home() {
  const { state, update, can } = useBank(), [edit, setEdit] = React.useState(false);
  if (state.role === 'Employee') return <EmployeeHome />;
  const cards: Record<string, Kids> = { balance: <BalanceCard />, accounts: <AccountsCard />, todo: <TodoCard />, cards: <CreditCard />, bills: <BillsCard />, flow: <FlowCard />, recent: <RecentCard /> };
  const wide = new Set(['flow', 'recent']);
  const on = state.home.filter((k) => !state.homeOff.includes(k));
  const rows: string[][] = [];
  for (const k of on) { const last = rows[rows.length - 1]; if (wide.has(k) || !last || last.length === 2 || wide.has(last[0])) rows.push([k]); else last.push(k); }
  return (
    <Screen title={`Good morning, ${ME.split(' ')[0]}`} sub={fullDay(TODAY)} actions={<><Button variant="outline" onClick={() => setEdit(true)}>Arrange</Button>{can.move ? <LinkButton variant="primary" to="move/send">Send money</LinkButton> : null}</>}>
      {rows.map((r) => (r.length === 1 && wide.has(r[0]) ? <React.Fragment key={r[0]}>{cards[r[0]]}</React.Fragment> : <Grid key={r.join()} min={330} gap={20} align="stretch">{r.map((k) => <div key={k} style={{ minWidth: 0, display: 'grid' }}>{cards[k]}</div>)}</Grid>))}
      <Dialog open={edit} onOpenChange={setEdit} title="Arrange your home page" description="Drag to change the order. Switch off what you don’t need." size="sm" footer={<Button onClick={() => setEdit(false)}>Done</Button>}>
        <SortableList label="Parts of the home page" items={state.home.map((k) => ({ id: k, label: MODULES[k] }))} onChange={(l) => update(() => ({ home: l.map((x) => x.id) }))}
          renderItem={(it) => <span style={{ display: 'flex', alignItems: 'center' }}><span style={{ flex: 1 }}>{it.label}</span><Switch aria-label={`Show ${it.label}`} checked={!state.homeOff.includes(it.id)} onChange={(v) => update((s) => ({ homeOff: v ? s.homeOff.filter((x) => x !== it.id) : [...s.homeOff, it.id] }))} /></span>} />
      </Dialog>
    </Screen>
  );
}
function EmployeeHome() {
  const { state } = useBank(), money = useMoney(), mine = state.cards.filter((c) => c.holder === ME && c.status === 'active');
  return (
    <Screen title={`Good morning, ${ME.split(' ')[0]}`} sub="What an employee sees: their cards, their expenses and their pay." actions={<LinkButton variant="primary" to="spend/reimbursements">Submit an expense</LinkButton>}>
      <Grid min={330} gap={20}>{mine.map((c) => <Card key={c.id} title={c.label}><PaymentCard label={c.label} name={c.holder} last4={c.last4} expiry={c.expiry} spent={state.hidden ? undefined : c.spent} limit={state.hidden ? undefined : c.limit} /><p style={{ ...text(13, 400, muted), marginTop: 12 }}>{money(c.limit - c.spent)} left this month</p></Card>)}</Grid>
      <Card title="Your expenses" padding="none">{state.reimbursements.filter((r) => r.who === ME).map((r) => <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px' }}><span style={{ flex: 1 }}><Two a={r.what} b={day(r.date)} /></span><Status s={r.status} /><Money value={r.amount} /></div>)}</Card>
    </Screen>
  );
}

// --- to do ------------------------------------------------------------------
const when = (t: Task) => (t.due <= TODAY ? 'Today' : t.due <= addDays(TODAY, 7) ? 'This week' : 'Later');
export function Tasks() {
  const { state, payBill, patch, finishTask, can } = useBank(), say = useSay(), router = useRouter();
  const [tab, setTab] = React.useState('open'), [kind, setKind] = React.useState('all'), [group, setGroup] = React.useState('when');
  const [no, setNo] = React.useState<Task | null>(null);
  const list = state.tasks.filter((t) => (tab === 'open' ? !t.done : t.done) && (kind === 'all' || t.kind === kind)).sort((a, b) => a.due.localeCompare(b.due));
  const heads = [...new Set(list.map((t) => (group === 'when' ? when(t) : group === 'kind' ? t.kind : t.who)))];
  const yes = (t: Task) => {
    if (t.kind === 'Bill') { payBill(t.ref!, state.bills.find((b) => b.id === t.ref)?.due); say('Bill approved', `It pays on ${day(state.bills.find((b) => b.id === t.ref)?.due)}.`); }
    else if (t.kind === 'Expense') { patch('reimbursements', t.ref!, { status: 'Approved' }); finishTask(t.id, 'Approved'); say('Expense approved', `${t.who} is paid with the next payroll.`); }
    else if (t.kind === 'Card') { patch('cards', t.ref!, { limit: t.amount! }); finishTask(t.id, 'Limit raised'); say('Limit raised', 'It counts from the next payment.'); }
    else if (t.kind === 'Payment') { patch('debits', t.ref!, { status: 'Allowed', limit: 1000 }); finishTask(t.id, 'Allowed'); say('Debit allowed'); }
    else router.push(href(t.go));
  };
  const decline = (t: Task) => {
    if (t.kind === 'Bill') patch('bills', t.ref!, { status: 'Inbox' });
    if (t.kind === 'Expense') patch('reimbursements', t.ref!, { status: 'Declined' });
    if (t.kind === 'Payment') patch('debits', t.ref!, { status: 'Blocked' });
    finishTask(t.id, t.kind === 'Payment' ? 'Blocked' : 'Declined'); say(t.kind === 'Payment' ? 'Debit blocked' : 'Declined', `${t.who} is told.`);
  };
  const act = (t: Task) => ({ Bill: 'Approve', Expense: 'Approve', Card: 'Raise the limit', Payment: 'Allow it', Receipt: 'Find it', Payroll: 'Check it', Team: 'Open' })[t.kind];
  return (
    <Screen sub="Everything that waits for your yes, in one place." tabs={[{ value: 'open', label: 'Open', count: state.tasks.filter((t) => !t.done).length }, { value: 'done', label: 'Done' }]} tab={tab} onTab={setTab}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <Select aria-label="Kind" value={kind} onChange={setKind} searchable={false} style={{ width: 170 }} options={[{ value: 'all', label: 'Every kind' }, ...[...new Set(state.tasks.map((t) => t.kind))].map((k) => ({ value: k, label: k }))]} />
        <Select aria-label="Group by" value={group} onChange={setGroup} searchable={false} style={{ width: 170 }} options={[{ value: 'when', label: 'By when' }, { value: 'kind', label: 'By kind' }, { value: 'who', label: 'By person' }]} />
      </div>
      {heads.map((h) => (
        <Card key={h} title={h} padding="none">
          {list.filter((t) => (group === 'when' ? when(t) : group === 'kind' ? t.kind : t.who) === h).map((t, i) => (
            <div key={t.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 16px', padding: '14px 18px', borderTop: i ? rule : 0 }}>
              <span style={{ flex: '1 1 300px', minWidth: 0 }}><Two a={t.title} b={t.detail} /></span>
              {t.amount ? <Money value={t.amount} strong /> : null}
              {t.done ? <Badge>{t.outcome}</Badge> : <span style={{ display: 'flex', gap: 6 }}>{['Bill', 'Expense', 'Card', 'Payment'].includes(t.kind) ? <Button size="sm" variant="ghost" disabled={!can.manage} onClick={() => setNo(t)}>{t.kind === 'Payment' ? 'Block' : 'Decline'}</Button> : null}<AdminButton size="sm" variant="outline" onClick={() => yes(t)}>{act(t)}</AdminButton></span>}
            </div>
          ))}
        </Card>
      ))}
      {!list.length ? <EmptyState icon="check" title={tab === 'open' ? 'All caught up' : 'Nothing decided yet'} body={tab === 'open' ? 'New approvals land here, and in the bell at the top.' : 'What you approve or decline shows here.'} /> : null}
      {no ? <Confirm title={no.kind === 'Payment' ? 'Block this debit?' : 'Decline this?'} body={`${no.title}. ${no.kind === 'Payment' ? 'The money stays with you, and this sender can’t try again.' : `${no.who} gets a message and can send it again.`}`} yes={no.kind === 'Payment' ? 'Block it' : 'Decline'} onYes={() => decline(no)} onClose={() => setNo(null)} /> : null}
    </Screen>
  );
}

// --- ask --------------------------------------------------------------------
const QUESTIONS = { banking: ['How much did we spend on shipping this year?', 'Which invoices are overdue?', 'What changed in December?', 'How long would our cash last?'], books: ['What was our net income this year?', 'Which costs grew the most?', 'What still needs a category?', 'How much do customers owe us?'] };
function answer(q: string, s: ReturnType<typeof useBank>['state'], total: number, money: ReturnType<typeof useMoney>): string {
  const w = q.toLowerCase(), t = s.txns.filter((x) => moves(x) && !isTransfer(x)), m = monthly(s.txns);
  if (/net income|profit/.test(w)) { const i = sum(m.map((x) => x.in)), o = sum(m.map((x) => x.out)); return `**${money(i - o)}** so far this year.\n\n- Revenue and interest: ${money(i)}\n- Costs: ${money(o)}\n\nThis counts money when it moved. The profit and loss report has every line.`; }
  if (/grew|cost/.test(w)) { const half = (a: number, b: number) => totals(t.filter((x) => x.amount < 0 && monthOf(x.date) >= a && monthOf(x.date) <= b), (x) => x.category); const a = half(0, 5), b = half(6, 11); const up = b.map((x) => ({ ...x, was: a.find((y) => y.label === x.label)?.value ?? 0 })).sort((x, y) => y.value - y.was - (x.value - x.was)).slice(0, 3); return `Comparing July to December with January to June, these grew the most:\n\n${up.map((x) => `- **${x.label}:** up ${money(x.value - x.was)}, to ${money(x.value)}`).join('\n')}`; }
  if (/categor/.test(w)) { const u = t.filter((x) => !x.reviewed); return `**${u.length} payments** are waiting for a check, ${u.filter((x) => x.category === 'Uncategorized').length} of them with no category.\n\n${u.slice(0, 4).map((x) => `- ${x.who}, ${money(Math.abs(x.amount), { cents: true })}`).join('\n')}`; }
  if (/overdue|owe|invoice/.test(w)) { const o = s.invoices.filter((i) => (/overdue/.test(w) ? i.status === 'Overdue' : i.status === 'Open' || i.status === 'Overdue')); const left = (i: (typeof o)[number]) => i.items.reduce((n, l) => n + l.quantity * l.unitPrice, 0) - i.paid; return o.length ? `**${o.length} invoices**, worth ${money(sum(o.map(left)), { cents: true })}:\n\n${o.map((i) => `- ${i.number}, ${i.customer}: ${money(left(i), { cents: true })}, due ${day(i.due)}`).join('\n')}` : 'None. Every invoice is paid or not due yet.'; }
  if (/last|runway|long/.test(w)) { const net = m.slice(6).map((x) => x.in - x.out), avg = sum(net) / 6, cost = sum(m.slice(6).map((x) => x.out)) / 6; return avg >= 0 ? `You bring in more than you spend: about ${money(avg)} a month since July.\n\nIf sales stopped, ${money(total)} would cover **${Math.floor(total / cost)} months** at today’s costs.` : `About **${Math.floor(total / -avg)} months**, at the pace since July.`; }
  if (/december|changed/.test(w)) return `December against November:\n\n- **Money in:** ${money(m[11].in)}, was ${money(m[10].in)}\n- **Money out:** ${money(m[11].out)}, was ${money(m[10].out)}\n\nThe largest payment out was ${(() => { const x = t.filter((y) => monthOf(y.date) === 11 && y.amount < 0).sort((a, b) => a.amount - b.amount)[0]; return `${x.who}, ${money(-x.amount)}`; })()}.`;
  const cat = CATEGORIES.find((c) => w.includes(c.toLowerCase().split(' ')[0]));
  if (cat) { const x = t.filter((y) => y.category === cat); return `**${money(sum(x.map((y) => Math.abs(y.amount))))}** on ${cat.toLowerCase()} this year, across ${x.length} payments.\n\n${topOf(totals(x, (y) => y.who), 3).map((y) => `- ${y.label}: ${money(y.value)}`).join('\n')}`; }
  return `This demo answers from its sample data, and only knows a few kinds of question. Try one of the suggestions, or a category such as rent or software.\n\nYour accounts hold **${money(total)}** right now.`;
}
export function Ask({ books = false }: { books?: boolean }) {
  const { state, total } = useBank(), money = useMoney();
  const [log, setLog] = React.useState<ConversationMessage[]>([]), [busy, setBusy] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const ask = (q: string) => {
    if (!q.trim() || busy) return;
    setLog((l) => [...l, { id: `q${l.length}`, role: 'user', content: q }]); setBusy(true);
    timer.current = setTimeout(() => { setLog((l) => [...l, { id: `a${l.length}`, role: 'assistant', author: 'Larkwell assistant', content: answer(q, state, total, money) }]); setBusy(false); }, 700);
  };
  const ideas = QUESTIONS[books ? 'books' : 'banking'];
  return (
    <Screen title={books ? 'Ask the books' : 'Ask'} sub={`Answers come from ${COMPANY}’s sample data on this page. No model is called.`}>
      <div style={{ maxWidth: 720, width: '100%', margin: '0 auto' }}>
        <Stack gap={20}>
          {log.length ? <Conversation messages={log} /> : <div style={{ paddingTop: 24 }}><h2 style={{ ...text(24, 600), margin: 0, letterSpacing: '-0.02em' }}>{books ? 'What do you want to know about the books?' : 'What do you want to know about your money?'}</h2></div>}
          {busy ? <p role="status" style={text(13, 400, muted)}>Looking through the payments</p> : null}
          <PromptInput showPlusMenu={false} showModelSelector={false} placeholder="Ask about spending, invoices or cash" onSubmit={(p) => ask(p.text)} label="Your question" />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{ideas.map((q) => <Button key={q} size="sm" variant="outline" disabled={busy} onClick={() => ask(q)}>{q}</Button>)}</div>
        </Stack>
      </div>
    </Screen>
  );
}

// --- accounts ---------------------------------------------------------------
export function Accounts() {
  const { state, balance, total, add, patch, remove } = useBank(), say = useSay(), router = useRouter();
  const [tab, setTab] = React.useState('own'), [form, setForm] = React.useState<'rule' | 'account' | null>(null);
  return (
    <Screen sub={<>Together they hold <Money value={total} strong /></>} actions={tab === 'rules' ? <AdminButton iconPath={PLUS} onClick={() => setForm('rule')}>New rule</AdminButton> : <AdminButton iconPath={PLUS} variant={tab === 'own' ? 'primary' : 'outline'} onClick={() => setForm('account')}>{tab === 'own' ? 'Open an account' : 'Link an account'}</AdminButton>}
      tabs={[{ value: 'own', label: 'Your accounts' }, { value: 'linked', label: 'Linked', count: state.linked.length }, { value: 'rules', label: 'Automatic transfers', count: state.autoRules.filter((r) => r.on).length }]} tab={tab} onTab={setTab}>
      {tab === 'own' ? (
        <DataTable searchable={false} rows={ACCOUNTS} onRowClick={(a) => router.push(href(a.id === 'treasury' ? 'treasury' : `accounts/${a.id}`))} columns={[
          { key: 'name', label: 'Account', render: (a) => <Who name={a.name} sub={`${a.kind} ending ${a.number.slice(-4)}`} /> },
          { key: 'purpose', label: 'What it is for', hideBelow: 860 },
          { key: 'rule', label: 'Automatic transfer', hideBelow: 640, render: (a) => state.autoRules.find((r) => r.on && (r.to === a.id || (r.from === a.id && a.id === 'operating')))?.name ?? 'None' },
          { key: 'balance', label: 'Available', align: 'right', render: (a) => <Money value={balance(a.id)} strong /> },
        ]} footer={(c, rows) => (c.key === 'name' ? 'Total' : c.key === 'balance' ? <Money value={sum(rows.map((a) => balance(a.id)))} /> : null)} />
      ) : tab === 'linked' ? (
        <DataTable searchable={false} rows={state.linked} columns={[
          { key: 'name', label: 'Account', render: (a) => <Who name={a.name} sub={`${a.at} ending ${a.last4}`} /> }, { key: 'kind', label: 'Kind', hideBelow: 560 }, { key: 'status', label: 'Status', render: (a) => <Status s={a.status} /> },
          { key: 'balance', label: 'Balance', align: 'right', render: (a) => (a.status === 'Linked' ? <Money value={a.balance} /> : '–') },
          { key: 'act', label: '', align: 'right', render: (a) => (a.status === 'Linked' ? <Button size="sm" variant="ghost" onClick={() => { remove('linked', a.id); say(`${a.name} unlinked`); }}>Unlink</Button> : <Button size="sm" variant="outline" onClick={() => { patch('linked', a.id, { status: 'Linked', balance: 12400 }); say(`${a.name} is linked again`); }}>Reconnect</Button>) },
        ]} />
      ) : (
        <Card padding="none">{state.autoRules.map((r, i) => (
          <div key={r.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 20px', padding: '14px 18px', borderTop: i ? rule : 0 }}>
            <span style={{ flex: '1 1 260px' }}><Two a={r.name} b={`${r.when}, from ${nameOf(r.from)} to ${nameOf(r.to)}`} /></span><Money value={r.amount} cents={false} /><Switch aria-label={r.name} checked={r.on} onChange={(on) => { patch('autoRules', r.id, { on }); say(on ? 'Rule is on' : 'Rule is off'); }} />
          </div>))}
        </Card>
      )}
      {form === 'rule' ? <FormDialog title="New automatic transfer" submit="Save rule" onClose={() => setForm(null)} fields={[{ key: 'name', label: 'Name', value: 'Top up payroll' }, { key: 'from', label: 'From', kind: 'select', options: accountOptions(), value: 'operating' }, { key: 'to', label: 'To', kind: 'select', options: accountOptions(), value: 'payroll' }, { key: 'amount', label: 'Amount', kind: 'amount' }, { key: 'when', label: 'When', kind: 'select', options: ['Every Friday', 'On the 1st of each month', 'On the 27th of each month', 'When Operating is above $1,000,000'], value: 'Every Friday' }]}
        onSubmit={(v) => { add('autoRules', { id: `x${Date.now()}`, name: String(v.name), from: String(v.from), to: String(v.to), amount: Number(v.amount), when: String(v.when), on: true }); say('Rule saved', `${v.when}, the money moves by itself.`); }} /> : null}
      {form === 'account' ? <Dialog open onOpenChange={() => setForm(null)} size="sm" title={tab === 'own' ? 'Open an account' : 'Link an account'} footer={<Button onClick={() => setForm(null)}>Close</Button>}><p style={text(13, 400, muted)}>{tab === 'own' ? 'A real bank would ask who you are here.' : 'A real bank would send you to your other bank to sign in here.'} This is a demo, so it stops at this step and never asks for real details.</p></Dialog> : null}
    </Screen>
  );
}

const papers = (a: Account) => [11, 10, 9].map((m) => ({ id: `${a.id}-${m}`, name: `${MONTH_NAMES[m]} statement`, m }));
export function AccountPage({ id }: { id: string }) {
  const a = ACCOUNTS.find((x) => x.id === id)!, { state, balance } = useBank(), say = useSay();
  const mine = state.txns.filter((t) => t.account === id), pending = sum(mine.filter((t) => t.status === 'Pending').map((t) => t.amount));
  const [open, setOpen] = React.useState<string | null>(null), money = useMoney();
  const points = Array.from({ length: 13 }, (_, i) => addDays(TODAY, (i - 12) * 7)).map((d) => ({ label: day(d), values: [balanceOn(state.txns, id, d)] }));
  return (
    <Screen title={a.name} sub={a.purpose} crumb={[{ label: 'Accounts', to: 'accounts' }, { label: a.name }]} actions={<><LinkButton to="move/deposit">Add money</LinkButton><LinkButton to="move/transfer" variant="primary">Transfer</LinkButton></>}>
      <Two2>
        <Card title="Available"><Amount value={balance(id)} size="xl" /><p style={{ ...text(13, 400, muted), margin: '6px 0 14px' }}>{pending ? <>Includes <Money value={pending} /> still on its way</> : 'Nothing is pending'}</p><LineChart bare area height={150} label={`${a.name} over 12 weeks`} series={[{ label: 'Balance', color: 'var(--accent-solid, #047857)' }]} data={points} formatValue={(v) => money(v, { compact: true })} /></Card>
        <Card title="Account details" description="Sample numbers. They don’t belong to a real bank.">
          <DescriptionList labelWidth={120} items={[
            { label: 'Account number', value: <MaskedValue value={a.number} label="account number" /> }, { label: 'Routing number', value: a.routing, mono: true, copy: true }, { label: 'Kind', value: a.kind }, { label: 'Opened', value: day(a.opened) }, { label: 'Name on it', value: `${COMPANY}, Inc.` },
          ]} />
          <div style={{ marginTop: 14 }}><p style={{ ...text(13, 500), marginBottom: 6 }}>Statements</p>{papers(a).map((p) => <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ flex: 1, ...text(13) }}>{p.name}</span><Button size="sm" variant="ghost" iconPath={DOWNLOAD} onClick={() => { download(`${a.id}-${MONTHS[p.m].toLowerCase()}-2026`, mine.filter((t) => monthOf(t.date) === p.m).map((t) => ({ date: t.date, name: t.who, amount: t.amount, category: t.category }))); say('Statement saved', 'A spreadsheet file with the sample payments.'); }}>Save</Button></div>)}</div>
        </Card>
      </Two2>
      <Card title="Latest on this account" padding="none"><DataTable bare searchable={false} rows={mine} pageSize={12} columns={txnColumns().filter((c) => ['date', 'who', 'category', 'amount'].includes(c.key))} onRowClick={(t) => setOpen(t.id)} /></Card>
      <TxnDetail id={open} onClose={() => setOpen(null)} />
    </Screen>
  );
}

const FUNDS = [{ id: 'f1', name: 'Short government notes', share: 0.62, rate: 4.12, note: 'Ready in a day' }, { id: 'f2', name: 'Money market fund', share: 0.28, rate: 3.96, note: 'Ready the same day' }, { id: 'f3', name: 'Six-month notes', share: 0.1, rate: 4.31, note: 'Best left until June' }];
export function Treasury() {
  const { state, balance } = useBank(), money = useMoney(), [tab, setTab] = React.useState('holdings');
  const total = balance('treasury'), earned = state.txns.filter((t) => t.account === 'treasury' && t.method === 'Interest'), cost = sum(monthly(state.txns).slice(6).map((m) => m.out)) / 6;
  const points = MONTHS.map((m, i) => ({ label: m, values: [balanceOn(state.txns, 'treasury', `2026-${String(i + 1).padStart(2, '0')}-31`)] }));
  return (
    <Screen sub="Cash you won’t need for a while, earning more than it would in checking." actions={<LinkButton to="move/transfer" variant="primary">Move money in or out</LinkButton>}>
      <Stats items={[{ label: 'Value', value: <Money value={total} cents={false} /> }, { label: 'Yearly rate after fees', value: '4.09%' }, { label: 'Earned this year', value: <Money value={sum(earned.map((t) => t.amount))} cents={false} /> }, { label: 'Would cover', value: `${(total / cost).toFixed(1)} months`, note: 'of costs, at the pace since July' }]} />
      <Two2>
        <Card title="Value this year"><LineChart bare area height={200} label="Treasury value" series={[{ label: 'Value', color: 'var(--accent-solid, #047857)' }]} data={points} min={1400000} formatValue={(v) => money(v, { compact: true })} /></Card>
        <Card title="How it is split" description="Your target: most of it ready within a day."><AllocationBar label="Holdings" formatValue={(v) => money(v)} items={FUNDS.map((f) => ({ label: f.name, value: cents(total * f.share), hint: f.note }))} /></Card>
      </Two2>
      <Card title="Behind the number" action={<ButtonGroup size="sm" label="Show" value={tab} onChange={setTab} items={[{ value: 'holdings', label: 'Holdings' }, { value: 'activity', label: 'Activity' }]} />} padding="none">
        {tab === 'holdings' ? <DataTable bare searchable={false} rows={FUNDS} columns={[{ key: 'name', label: 'Holding', strong: true }, { key: 'rate', label: 'Yearly rate', align: 'right', render: (f) => `${f.rate.toFixed(2)}%` }, { key: 'share', label: 'Share', align: 'right', render: (f) => `${Math.round(f.share * 100)}%` }, { key: 'value', label: 'Value', align: 'right', render: (f) => <Money value={cents(total * f.share)} /> }]} />
          : <DataTable bare searchable={false} pageSize={8} rows={state.txns.filter((t) => t.account === 'treasury')} columns={txnColumns().filter((c) => ['date', 'who', 'amount'].includes(c.key))} />}
      </Card>
      <p style={text(12, 400, muted)}>Sample funds and rates. Nothing here is an offer or advice.</p>
    </Screen>
  );
}

export function Financing() {
  const { state, flag, addRow } = useBank(), money = useMoney(), say = useSay(), [tab, setTab] = React.useState('loan'), [form, setForm] = React.useState<'note' | 'draw' | null>(null);
  const paid = 11250 * 12 + 54000, size = 420000, left = size - paid;
  const notes = [{ id: 'n1', who: 'Harbor Angels', amount: 150000, cap: 9000000, date: '2024-02-12', status: 'Signed' }, { id: 'n2', who: 'Imani Brooks', amount: 50000, cap: 9000000, date: '2024-02-20', status: 'Signed' }, ...((state.lists.notes ?? []) as { id: string; who: string; amount: number; cap: number; date: string; status: string }[])];
  const round = [{ label: 'Signed', value: 1400000 }, { label: 'Agreed in words', value: 600000 }], goal = 3000000;
  return (
    <Screen sub="What the company borrowed and raised." tabs={[{ value: 'loan', label: 'Growth loan' }, { value: 'line', label: 'Working capital' }, { value: 'notes', label: 'Investor notes', count: notes.length }, { value: 'round', label: 'Round tracker' }]} tab={tab} onTab={setTab} actions={tab === 'notes' ? <AdminButton iconPath={PLUS} onClick={() => setForm('note')}>New note</AdminButton> : tab === 'line' ? <AdminButton onClick={() => setForm('draw')}>Draw from the line</AdminButton> : undefined}>
      {tab === 'loan' ? <>
        <Two2>
          <Card title="Left to repay"><Amount value={left} size="xl" /><Progress label="Repaid" value={paid} max={size} formatValue={() => `${money(paid)} of ${money(size)}`} style={{ marginTop: 14 }} /></Card>
          <Card title="Terms"><DescriptionList layout="between" size="sm" items={[{ label: 'Monthly payment', value: <Money value={11250} /> }, { label: 'Yearly rate', value: '7.9%' }, { label: 'Ends', value: 'Oct 20, 2028' }, { label: 'Pays from', value: 'Operating' }]} /></Card>
        </Two2>
        <Card title="Next payments"><MilestoneTrack label="Loan payments" steps={[{ label: 'December paid', date: 'Dec 20', status: 'done' }, { label: 'January', date: 'Jan 20, 2027', note: money(11250), status: 'current' }, { label: 'February', date: 'Feb 20, 2027', note: money(11250) }, { label: 'March', date: 'Mar 20, 2027', note: money(11250) }]} /></Card>
        <Card title="Paid so far" padding="none"><DataTable bare searchable={false} pageSize={6} rows={state.txns.filter((t) => t.category === 'Loan payments')} columns={txnColumns().filter((c) => ['date', 'who', 'amount'].includes(c.key))} /></Card>
      </> : tab === 'line' ? <>
        <Two2><Card title="Ready to use"><Amount value={120000 - (state.flags.drawn ? 25000 : 0)} size="xl" /><p style={{ ...text(13, 400, muted), marginTop: 6 }}>Repay a draw over 12 weeks, for a flat 3% of it.</p></Card><Card title="Drawn now"><UsageMeter label="Of the line" used={state.flags.drawn ? 25000 : 0} limit={120000} note={state.flags.drawn ? `First payment of ${money(2145.83)} on Jan 7` : 'Nothing drawn. You owe nothing.'} /></Card></Two2>
      </> : tab === 'notes' ? <DataTable searchable={false} rows={notes} columns={[{ key: 'who', label: 'Investor', render: (n) => <Who name={n.who} sub={`${n.status} ${day(n.date)}`} /> }, { key: 'cap', label: 'Valuation cap', align: 'right', hideBelow: 520, render: (n) => <Money value={n.cap} cents={false} /> }, { key: 'amount', label: 'Amount', align: 'right', render: (n) => <Money value={n.amount} cents={false} /> }]} footer={(c, r) => (c.key === 'who' ? 'Total' : c.key === 'amount' ? <Money value={sum(r.map((n) => n.amount))} cents={false} /> : null)} />
        : <Card title="Seed round" description="Closes Mar 31, 2027"><AllocationBar label="Round so far" items={round} total={goal} restLabel="Still to find" formatValue={(v) => money(v, { compact: true })} height={18} /></Card>}
      {form === 'note' ? <FormDialog title="New investor note" sub="Saved as a draft. Nothing is sent or signed." submit="Save draft" onClose={() => setForm(null)} fields={[{ key: 'who', label: 'Investor' }, { key: 'amount', label: 'Amount', kind: 'amount' }, { key: 'cap', label: 'Valuation cap', kind: 'amount', value: 9000000 }]} onSubmit={(v) => { addRow('notes', { id: `n${Date.now()}`, who: v.who, amount: v.amount, cap: v.cap, date: TODAY, status: 'Draft' }); say('Draft saved'); }} /> : null}
      {form === 'draw' ? <FormDialog title="Draw from the line" sub="The demo draws a fixed sample amount." submit="Draw $25,000" onClose={() => setForm(null)} fields={[]} onSubmit={() => { flag('drawn', true); say('$25,000 is on its way', 'It lands in Operating tomorrow.'); }} /> : null}
    </Screen>
  );
}

// --- transactions -----------------------------------------------------------
export const txnColumns = (): DataTableColumn<Txn>[] => [
  { key: 'date', label: 'Date', sortable: true, render: (t) => <When d={t.date} /> },
  { key: 'who', label: 'To or from', sortable: true, render: (t) => <Two a={<>{t.who}{t.status !== 'Settled' ? <span style={{ marginLeft: 8 }}><Status s={t.status} /></span> : null}</>} b={t.by && t.by !== ME ? t.by : undefined} /> },
  { key: 'amount', label: 'Amount', align: 'right', numeric: true, sortable: true, render: (t) => <Money value={t.amount} tone="auto" struck={t.status === 'Failed'} /> },
  { key: 'account', label: 'Account', hideBelow: 820, render: (t) => nameOf(t.account) },
  { key: 'method', label: 'How', hideBelow: 980, render: (t) => (t.card ? <>Card <span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)' }}>{t.card}</span></> : t.method) },
  { key: 'category', label: 'Category', hideBelow: 640 },
  { key: 'receipt', label: 'Receipt', hideBelow: 760, render: (t) => (t.receipt ? 'Attached' : <Badge tone="warning">Missing</Badge>) },
];
const TRACK: Record<Txn['method'], string[]> = { Card: ['Approved', 'Cleared', 'Settled'], ACH: ['Sent', 'With the other bank', 'Arrived'], Wire: ['Sent', 'Checked', 'Arrived'], Check: ['Mailed', 'Deposited', 'Cleared'], Transfer: ['Sent', 'Arrived'], Interest: ['Added up', 'Paid in'] };
export function TxnDetail({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { state, patch, can } = useBank(), say = useSay();
  const t = state.txns.find((x) => x.id === id), [files, setFiles] = React.useState<UploadFile[]>([]);
  if (!t) return null;
  const steps = TRACK[t.method], at = t.status === 'Settled' ? steps.length : 1;
  return (
    <Detail open onClose={onClose} title={t.who} sub={fullDay(t.date)} amount={t.amount} status={t.status}
      actions={<><LinkButton to="payments/debits" size="sm" variant="ghost">Something wrong?</LinkButton><Button size="sm" onClick={onClose}>Done</Button></>}
      items={[
        { label: 'Account', value: <A to={t.account === 'treasury' ? 'treasury' : `accounts/${t.account}`}>{nameOf(t.account)}</A> }, { label: 'How', value: t.card ? `Card ending ${t.card}` : t.method }, t.by ? { label: 'Made by', value: t.by } : null,
        { label: 'Category', value: <Select aria-label="Category" disabled={!can.manage} value={t.category} options={CATEGORIES.map((c) => ({ value: c, label: c }))} onChange={(category) => { patch('txns', t.id, { category, how: 'By hand', reviewed: true }); say('Category changed', 'The books follow it.'); }} style={{ width: 210 }} /> },
        { label: 'Categorized', value: t.how }, { label: 'Note', value: t.note, empty: 'No note' }, { label: 'Reference', value: t.id, mono: true, copy: true },
      ]}>
      {t.status === 'Failed' ? <Callout tone="claim" title="This payment came back">{t.note}</Callout> : <MilestoneTrack label="Where it is" steps={steps.map((label, i) => ({ label, status: i < at ? 'done' : i === at ? 'current' : 'upcoming', date: i === 0 ? day(t.date) : i === steps.length - 1 && t.status === 'Pending' ? `Expected ${day(addDays(t.date, t.method === 'Card' ? 2 : 3))}` : undefined }))} />}
      <div><p style={{ ...text(13, 500), marginBottom: 8 }}>Receipt</p>
        {t.receipt ? <p style={text(13, 400, muted)}>One receipt is attached.</p> : <FileUpload compact multiple={false} title="Add the receipt" hint="Nothing leaves this tab" files={files} onAdd={(f) => { setFiles([{ id: '1', name: f[0].name, size: f[0].size }]); patch('txns', t.id, { receipt: true }); const task = state.tasks.find((x) => x.kind === 'Receipt' && !x.done && x.title.includes(t.who)); if (task) patch('tasks', task.id, { done: true, outcome: 'Receipt added' }); say('Receipt attached'); }} />}
      </div>
    </Detail>
  );
}
const VIEWS = [{ value: 'all', label: 'All' }, { value: 'in', label: 'Money in' }, { value: 'out', label: 'Money out' }, { value: 'cards', label: 'On cards' }, { value: 'receipts', label: 'Missing receipts' }, { value: 'pending', label: 'On the way' }];
export function Transactions() {
  const { state, update, can } = useBank(), say = useSay(), [view, setView] = React.useState('all'), [open, setOpen] = React.useState<string | null>(null), [group, setGroup] = React.useState('none'), [cat, setCat] = React.useState<{ ids: string[]; clear: () => void } | null>(null);
  const rows = state.txns.filter((t) => ({ all: true, in: t.amount > 0 && !isTransfer(t), out: t.amount < 0 && !isTransfer(t), cards: !!t.card, receipts: !t.receipt, pending: t.status === 'Pending' })[view]);
  const by: Record<string, ((t: Txn) => string) | undefined> = { month: (t) => MONTH_NAMES[monthOf(t.date)], category: (t) => t.category, who: (t) => t.who };
  return (
    <Screen actions={<Button variant="outline" iconPath={DOWNLOAD} onClick={() => { download('transactions', rows.map((t) => ({ date: t.date, name: t.who, amount: t.amount, account: nameOf(t.account), category: t.category, status: t.status }))); say('Saved as a spreadsheet file'); }}>Export</Button>} tabs={VIEWS.map((v) => (v.value === 'receipts' ? { ...v, count: state.txns.filter((t) => !t.receipt).length } : v))} tab={view} onTab={setView}>
      <Listing key={view} rows={rows} noun="payment" columns={txnColumns()} searchKeys={['who', 'category', 'note', 'by', 'card', 'amount', 'id']} onOpen={(t) => setOpen(t.id)} openId={open} rowLabel={(t) => `${t.who}, ${day(t.date)}`} groupBy={by[group]}
        renderGroup={(g, list) => <span style={{ display: 'flex', gap: 10 }}><span style={{ flex: 1 }}>{g} <span style={{ fontWeight: 400, color: muted }}>{list.length}</span></span><Money value={sum(list.filter(moves).map((t) => t.amount))} /></span>}
        filters={[{ key: 'date', label: 'Date', type: 'date' }, { key: 'category', label: 'Category', options: CATEGORIES }, { key: 'account', label: 'Account', options: ACCOUNTS.map((a) => ({ value: a.id, label: a.name })) }, { key: 'size', label: 'Amount', type: 'number', get: (t) => Math.abs(t.amount), format: (v) => `$${Number(v).toLocaleString('en-US')}` }]}
        extra={<Select aria-label="Group by" value={group} onChange={setGroup} searchable={false} style={{ width: 150 }} options={[{ value: 'none', label: 'Not grouped' }, { value: 'month', label: 'By month' }, { value: 'category', label: 'By category' }, { value: 'who', label: 'By name' }]} />}
        above={(shown) => { const real = shown.filter((t) => moves(t) && !isTransfer(t)), i = sum(real.filter((t) => t.amount > 0).map((t) => t.amount)), o = sum(real.filter((t) => t.amount < 0).map((t) => t.amount)); return <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 24px', ...text(13, 400, muted) }}><span>In <Money value={i} cents={false} tone="auto" strong /></span><span>Out <Money value={o} cents={false} strong /></span><span>Net <Money value={cents(i + o)} cents={false} sign="always" strong /></span></div>; }}
        bulkDetail={(l) => <Money value={sum(l.map((t) => t.amount))} />}
        bulk={can.manage ? (list, clear) => [{ label: 'Ask for receipts', disabled: list.every((t) => t.receipt), onSelect: () => { say(`${list.filter((t) => !t.receipt).length} people asked for a receipt`); clear(); } }, { label: 'Change category', variant: 'primary', onSelect: () => setCat({ ids: list.map((t) => t.id), clear }) }] : undefined} />
      <TxnDetail key={open} id={open} onClose={() => setOpen(null)} />
      {cat ? <FormDialog title={`Change the category of ${cat.ids.length}`} submit="Change" onClose={() => setCat(null)} fields={[{ key: 'to', label: 'Category', kind: 'select', options: CATEGORIES }]} onSubmit={(v) => { update((s) => ({ txns: s.txns.map((t) => (cat.ids.includes(t.id) ? { ...t, category: String(v.to), how: 'By hand' as const, reviewed: true } : t)) })); say(`${cat.ids.length} moved to ${v.to}`); cat.clear(); }} /> : null}
    </Screen>
  );
}

// --- insights ---------------------------------------------------------------
export function Insights() {
  const { state } = useBank(), money = useMoney(), [range, setRange] = React.useState<[number, number]>([6, 11]), [chart, setChart] = React.useState('flow');
  const all = monthly(state.txns), rows = all.slice(range[0], range[1] + 1), n = rows.length;
  const t = state.txns.filter((x) => monthOf(x.date) >= range[0] && monthOf(x.date) <= range[1] && moves(x) && !isTransfer(x));
  const i = sum(rows.map((r) => r.in)), o = sum(rows.map((r) => r.out)), before = all.slice(Math.max(0, range[0] - n), range[0]), was = before.length === n ? sum(before.map((r) => r.out)) : null;
  const sources = topOf(totals(t.filter((x) => x.amount > 0), (x) => x.category), 4, 'Other income'), uses = topOf(totals(t.filter((x) => x.amount < 0), (x) => x.category), 7, 'Other costs'), kept = cents(i - o);
  const nodes = [...sources.map((s) => ({ id: `s:${s.label}`, label: s.label })), ...(kept < 0 ? [{ id: 's:cash', label: 'From savings', color: 'var(--zinc-400, #9f9fa9)', column: 0 }] : []), { id: 'mid', label: 'Money in', color: 'var(--accent-solid, #047857)', column: 1 }, ...uses.map((u) => ({ id: `u:${u.label}`, label: u.label, color: 'var(--chart-2, #ea580c)', column: 2 })), ...(kept > 0 ? [{ id: 'kept', label: 'Kept', color: 'var(--accent-solid, #047857)', column: 2 }] : [])];
  const links = [...sources.map((s) => ({ source: `s:${s.label}`, target: 'mid', value: s.value })), ...(kept < 0 ? [{ source: 's:cash', target: 'mid', value: -kept }] : []), ...uses.map((u) => ({ source: 'mid', target: `u:${u.label}`, value: u.value, color: 'target' as const })), ...(kept > 0 ? [{ source: 'mid', target: 'kept', value: kept, color: 'target' as const }] : [])];
  const name = range[0] === range[1] ? MONTH_NAMES[range[0]] : `${MONTH_NAMES[range[0]]} to ${MONTH_NAMES[range[1]]}`;
  return (
    <Screen sub={name}>
      <Card title="Pick a period" description="Drag over the months. The bars show money out."><TimeBrush label="Months" value={range} onChange={setRange} data={all.map((r, m) => ({ label: MONTHS[m], name: `${MONTH_NAMES[m]} 2026`, value: r.out }))} formatValue={(v) => money(v)} /></Card>
      <Stats items={[{ label: 'Money in', value: <Money value={i} cents={false} /> }, { label: 'Money out', value: <Money value={o} cents={false} />, note: was ? `${o > was ? 'Up' : 'Down'} ${Math.abs(Math.round(((o - was) / was) * 100))}% on the ${n === 1 ? 'month' : `${n} months`} before` : undefined }, { label: 'Kept', value: <Money value={kept} cents={false} />, note: `${Math.round((kept / (i || 1)) * 100)}% of what came in` }, { label: 'Costs a month', value: <Money value={o / n} cents={false} /> }]} />
      <Card title={{ flow: 'Where the money went', months: 'Month by month', trend: 'Money in against money out' }[chart]} action={<ButtonGroup size="sm" label="Chart" value={chart} onChange={setChart} items={[{ value: 'flow', label: 'Flow' }, { value: 'months', label: 'Bars' }, { value: 'trend', label: 'Lines' }]} />}>
        {chart === 'flow' ? <SankeyChart bare label={`Money flow, ${name}`} nodes={nodes} links={links} height={400} formatValue={(v) => money(v, { compact: true })} />
          : chart === 'months' ? <BarChart bare height={240} series={[{ label: 'In', color: IN }, { label: 'Out', color: OUT }]} data={rows.map((r, k) => ({ label: MONTHS[range[0] + k], values: [r.in, r.out] }))} formatValue={(v) => money(v)} />
            : <LineChart bare height={260} label="In and out" series={[{ label: 'In', color: IN }, { label: 'Out', color: OUT }]} data={rows.map((r, k) => ({ label: MONTHS[range[0] + k], values: [r.in, r.out] }))} formatValue={(v) => money(v, { compact: true })} />}
      </Card>
      <Two2>
        <Card title="Top costs"><AllocationBar label="Top costs" items={uses} formatValue={(v) => money(v)} /></Card>
        <Card title="Top payers"><AllocationBar label="Top payers" items={topOf(totals(t.filter((x) => x.amount > 0), (x) => x.who), 5, 'Everyone else')} formatValue={(v) => money(v)} /></Card>
      </Two2>
    </Screen>
  );
}
