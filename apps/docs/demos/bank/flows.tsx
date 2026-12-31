'use client';
// The forms that fill the screen: send, transfer, add and request money, create a card, and a one-time payroll.
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Amount, AmountField, Button, Callout, Card, DataTable, DateField, DescriptionList, FileUpload, IconButton, InvoicePreview, MaskedValue, MilestoneTrack, PaymentCard, RadioGroup, SearchField, Select, Stack, Stepper, Switch, TextField, Textarea, invoiceTotals, type UploadFile } from '@pix-ui/react';
import { ACCOUNTS, BANK, COMPANY, ME, TODAY, addDays, cents, day, sum, type InvoiceLine, type Method } from './data';
import { arrives, useBank } from './store';
import { href } from './routes';
import { Logo } from './shell-logo';
import { LinkButton, Money, PLUS, Two, Who, accountOptions, muted, text, useMoney, useSay, type Kids } from './ui';
import { RecipientForm, seller } from './payments';

const X = 'M6 6l12 12M18 6L6 18';
/** A form on its own page: one question at a time, with a way out at the top. */
function Flow({ title, sub, steps, step, onStep, aside, children, actions }: { title: string; sub?: Kids; steps?: string[]; step?: number; onStep?: (i: number) => void; aside?: Kids; children: Kids; actions?: Kids }) {
  const router = useRouter();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100dvh - 41px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', background: 'var(--surface, #fff)', borderBottom: '1px solid var(--border, #e4e4e7)' }}>
        <Link href={href('')} aria-label={`${BANK} home`}><Logo /></Link><span style={{ ...text(13, 500), flex: 1 }}>{COMPANY}</span><IconButton label="Close" iconPath={X} onClick={() => (history.length > 1 ? router.back() : router.push(href('')))} />
      </div>
      <main style={{ flex: 1, width: '100%', maxWidth: aside ? 1080 : 600, margin: '0 auto', padding: '32px 20px', boxSizing: 'border-box' }}>
        {steps && step != null && step < steps.length ? <Stepper steps={steps} current={step} onStepClick={onStep} style={{ marginBottom: 28 }} /> : null}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 48px', alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 380px', minWidth: 0, maxWidth: 600 }}>
            <h1 style={{ ...text(24, 600), margin: 0, letterSpacing: '-0.02em' }}>{title}</h1>{sub ? <p style={{ ...text(14, 400, muted), marginTop: 6 }}>{sub}</p> : null}
            <div style={{ marginTop: 24 }}><Stack gap={20}>{children}</Stack></div>
            {actions ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 28 }}>{actions}</div> : null}
          </div>
          {aside ? <aside style={{ flex: '1 1 340px', minWidth: 0, maxWidth: 480 }}>{aside}</aside> : null}
        </div>
      </main>
    </div>
  );
}
function Done({ title, body, amount, steps, links }: { title: string; body: Kids; amount?: number; steps?: { label: string; date?: string; status: 'done' | 'current' | 'upcoming' }[]; links: [string, string][] }) {
  return <Flow title={title} sub={body} actions={links.map(([to, label], i) => <LinkButton key={to} to={to} variant={i ? 'outline' : 'primary'}>{label}</LinkButton>)}>{amount != null ? <Amount value={amount} size="xl" /> : null}{steps ? <Card><MilestoneTrack label="What happens next" steps={steps} /></Card> : null}</Flow>;
}

const FEE: Partial<Record<Method, string>> = { ACH: 'Free', Wire: 'Free inside the US', Check: '$2.00 for the stamp' };
export function Send() {
  const { state, balance, send, add, can } = useBank(), money = useMoney(), [step, setStep] = React.useState(0), [who, setWho] = React.useState(''), [find, setFind] = React.useState(''), [form, setForm] = React.useState(false);
  const [amount, setAmount] = React.useState<number | null>(null), [from, setFrom] = React.useState('operating'), [method, setMethod] = React.useState<Method>('ACH'), [note, setNote] = React.useState(''), [tried, setTried] = React.useState(false);
  const r = state.recipients.find((x) => x.id === who), left = balance(from), over = amount != null && amount > left, second = state.flags['dual-admin'] && (amount ?? 0) >= 25000;
  if (!can.move) return <Flow title="Only admins can send money" sub="Switch to the admin view in the bar at the top to try it." actions={<LinkButton to="">Back to home</LinkButton>}>{null}</Flow>;
  if (step === 3 && r) return <Done title={second ? 'Waiting for a second yes' : `On its way to ${r.name}`} amount={amount!} body={second ? 'Payments of $25,000 or more need another admin. Theo Lindqvist has it now.' : `It arrives by ${day(arrives(method))}.`} links={[['transactions', 'See it in transactions'], ['move/send', 'Send another'], ['', 'Home']]} steps={[{ label: 'Sent by you', date: day(TODAY), status: 'done' }, ...(second ? [{ label: 'Theo approves', status: 'current' as const }] : []), { label: 'With the other bank', status: second ? 'upcoming' : 'current' }, { label: 'Arrives', date: day(arrives(method)), status: 'upcoming' }]} />;
  const list = state.recipients.filter((x) => x.name.toLowerCase().includes(find.toLowerCase()));
  return (
    <Flow title={['Who are you paying?', 'How much?', 'Check it before it goes'][step]} steps={['Who', 'Amount', 'Check']} step={step} onStep={setStep}
      actions={step === 1 ? <><Button onClick={() => { setTried(true); if (amount && !over) setStep(2); }}>Next</Button><Button variant="outline" onClick={() => setStep(0)}>Back</Button></> : step === 2 ? <><Button onClick={() => { if (!second) send({ to: r!.name, amount: amount!, from, method, category: r!.category, note: note || undefined }); setStep(3); }}>Send {money(amount ?? 0, { cents: true })}</Button><Button variant="outline" onClick={() => setStep(1)}>Back</Button></> : undefined}>
      {step === 0 ? <>
        <div style={{ display: 'flex', gap: 8 }}><SearchField value={find} onChange={setFind} placeholder="Search recipients" shortcut={null} width="100%" style={{ flex: 1 }} /><Button variant="outline" iconPath={PLUS} onClick={() => setForm(true)}>New</Button></div>
        <Card padding="none">{list.map((x) => <button key={x.id} type="button" className="lw-row pix-o-focus" onClick={() => { setWho(x.id); setMethod(x.method); setStep(1); }} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '11px 16px', border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left' }}><span style={{ flex: 1, minWidth: 0 }}><Who name={x.name} sub={x.last ? `Last paid ${day(x.last)}` : 'Not paid yet'} /></span><span style={text(12, 400, muted)}>{x.method}</span></button>)}{!list.length ? <p style={{ ...text(13, 400, muted), padding: 16 }}>Nobody by that name. Add them with New.</p> : null}</Card>
      </> : step === 1 && r ? <>
        <Who name={r.name} sub={r.last4 ? `${r.kind}, account ending ${r.last4}` : r.kind} />
        <AmountField label="Amount" size="lg" value={amount} onChange={setAmount} hint={`${ACCOUNTS.find((a) => a.id === from)!.name} holds ${money(left, { cents: true })}.`} error={over ? `That is ${money(amount! - left, { cents: true })} more than the account holds.` : tried && !amount ? 'Enter an amount above zero.' : undefined} />
        <Select label="From" options={accountOptions(state.hidden ? undefined : balance)} value={from} onChange={setFrom} searchable={false} />
        <RadioGroup label="How" variant="cards" value={method} onChange={(v) => setMethod(v as Method)} options={(['ACH', 'Wire', 'Check'] as Method[]).map((m) => ({ value: m, label: { ACH: 'ACH transfer', Wire: 'Wire', Check: 'Mailed check' }[m as string]!, description: `Arrives by ${day(arrives(m))}`, meta: FEE[m] }))} />
        <TextField label="Note for them" value={note} onChange={setNote} maxLength={80} placeholder="Invoice number, or what it is for" />
      </> : r ? <>
        <Amount value={amount} size="xl" />
        <Card><DescriptionList items={[{ label: 'To', value: r.name }, { label: 'Account', value: r.last4 ? `Ending ${r.last4}` : 'Mailed to a sample address' }, { label: 'From', value: ACCOUNTS.find((a) => a.id === from)!.name }, { label: 'How', value: method }, { label: 'Arrives by', value: day(arrives(method)) }, { label: 'Fee', value: FEE[method] }, { label: 'Note', value: note, empty: 'No note' }]} /></Card>
        {second ? <Callout tone="note" title="Another admin has to agree">Payments of $25,000 or more need two people. Theo Lindqvist gets it next.</Callout> : null}
      </> : null}
      {form ? <RecipientForm onClose={() => setForm(false)} onAdd={(x) => { add('recipients', x); setWho(x.id); setMethod(x.method); setStep(1); }} /> : null}
    </Flow>
  );
}

export function Transfer() {
  const { balance, transfer, state, can } = useBank(), money = useMoney(), [from, setFrom] = React.useState('operating'), [to, setTo] = React.useState('reserve'), [amount, setAmount] = React.useState<number | null>(null), [note, setNote] = React.useState(''), [done, setDone] = React.useState(false), [tried, setTried] = React.useState(false);
  const left = balance(from), bad = !amount || amount <= 0 ? 'Enter an amount above zero.' : amount > left ? 'The account doesn’t hold that much.' : null, name = (id: string) => ACCOUNTS.find((a) => a.id === id)!.name;
  if (!can.move) return <Flow title="Only admins can move money" sub="Switch to the admin view in the bar at the top to try it." actions={<LinkButton to="">Back to home</LinkButton>}>{null}</Flow>;
  if (done) return <Done title="Moved" amount={amount!} body={`From ${name(from)} to ${name(to)}. Both balances are up to date.`} links={[['accounts', 'See your accounts'], ['', 'Home']]} />;
  return (
    <Flow title="Transfer between accounts" sub="It arrives right away." actions={<><Button onClick={() => { setTried(true); if (!bad && from !== to) { transfer({ from, to, amount: amount!, note: note || undefined }); setDone(true); } }}>Transfer{amount && !bad ? ` ${money(amount, { cents: true })}` : ''}</Button></>}>
      <AmountField label="Amount" size="lg" value={amount} onChange={setAmount} error={(amount != null && amount > left) || tried ? bad ?? undefined : undefined} presets={[10000, 25000, 50000]} />
      <Select label="From" options={accountOptions(state.hidden ? undefined : balance)} value={from} onChange={setFrom} searchable={false} />
      <Select label="To" options={accountOptions(state.hidden ? undefined : balance)} value={to} onChange={setTo} searchable={false} error={from === to ? 'Pick a different account.' : undefined} />
      <TextField label="Note" value={note} onChange={setNote} placeholder="Only your team sees it" />
    </Flow>
  );
}

const WAYS = [{ value: 'wire', label: 'By wire or bank transfer', description: 'Share your account details with whoever pays you' }, { value: 'linked', label: 'From a linked account', description: 'Pull money from another bank of yours' }, { value: 'check', label: 'With a photo of a check', description: 'Front and back, then it clears in a few days' }];
export function Deposit() {
  const { deposit, state } = useBank(), money = useMoney(), [way, setWay] = React.useState('wire'), [to, setTo] = React.useState('operating'), [amount, setAmount] = React.useState<number | null>(null), [files, setFiles] = React.useState<UploadFile[]>([]), [done, setDone] = React.useState(false), [tried, setTried] = React.useState(false);
  const a = ACCOUNTS.find((x) => x.id === to)!;
  if (done) return <Done title="On its way in" amount={amount!} body={`It lands in ${a.name} by ${day(addDays(TODAY, 4))}.`} links={[['transactions', 'See it in transactions'], ['', 'Home']]} />;
  const missing = way === 'check' && !files.length, bad = !amount || amount <= 0;
  return (
    <Flow title="Add money" actions={way === 'wire' ? <LinkButton to="" variant="primary">Done</LinkButton> : <Button onClick={() => { setTried(true); if (!bad && !missing) { deposit({ account: to, amount: amount!, who: way === 'check' ? 'Check deposit' : 'Driftmoor Checking', method: way === 'check' ? 'Check' : 'ACH' }); setDone(true); } }}>Add {amount ? money(amount, { cents: true }) : 'money'}</Button>}>
      <RadioGroup variant="cards" label="How" value={way} onChange={setWay} options={WAYS} />
      <Select label="Into" options={accountOptions()} value={to} onChange={setTo} searchable={false} />
      {way === 'wire' ? <Card title="Details to share" description="Sample numbers. Don’t send real money to them."><DescriptionList items={[{ label: 'Name', value: `${COMPANY}, Inc.`, copy: true }, { label: 'Account number', value: <MaskedValue value={a.number} label="account number" /> }, { label: 'Routing number', value: a.routing, mono: true, copy: true }, { label: 'Bank', value: `${BANK} (a made-up bank)` }]} /></Card> : <>
        <AmountField label="Amount" value={amount} onChange={setAmount} error={tried && bad ? 'Enter an amount above zero.' : undefined} />
        {way === 'linked' ? <Select label="From" value="harborview" onChange={() => {}} searchable={false} options={state.linked.filter((l) => l.kind === 'Checking' && l.status === 'Linked').map((l) => ({ value: l.id, label: l.name, description: `Ending ${l.last4}` }))} /> : <div><FileUpload label="Photos of the check" title="Drop the front and back" hint="Any two pictures will do. They stay in this tab." accept="image/*" files={files} onAdd={(f) => setFiles((l) => [...l, ...f.map((x, i) => ({ id: `${l.length + i}`, name: x.name, size: x.size }))])} onRemove={(f) => setFiles((l) => l.filter((x) => x.id !== f.id))} />{tried && missing ? <p style={{ ...text(12, 500, 'var(--claim, #b91c1c)'), marginTop: 6 }}>Add a picture first.</p> : null}</div>}
      </>}
    </Flow>
  );
}

export function RequestMoney() {
  const { state, add, update } = useBank(), money = useMoney(), [kind, setKind] = React.useState<'One time' | 'Recurring' | 'Payment link'>('One time'), [customer, setCustomer] = React.useState(''), [due, setDue] = React.useState(addDays(TODAY, 30)), [items, setItems] = React.useState<InvoiceLine[]>([{ description: '', quantity: 1, unitPrice: 0 }]), [note, setNote] = React.useState('Thank you for ordering from us.'), [every, setEvery] = React.useState('Every month on the 1st'), [tried, setTried] = React.useState(false), [sent, setSent] = React.useState<'Open' | 'Draft' | null>(null);
  const number = `LK-${1053 + state.invoices.filter((i) => i.id.startsWith('new')).length}`, c = state.customers.find((x) => x.name === customer), total = invoiceTotals({ items }).total;
  const [last, setLast] = React.useState('');
  if (sent) return <Done title={sent === 'Draft' ? 'Draft saved' : kind === 'Payment link' ? 'Your link is ready' : 'Invoice sent'} amount={total} body={sent === 'Draft' ? `${last} waits in your drafts.` : `${last} to ${customer}. In the demo nothing leaves this tab.`} links={[['invoices', 'See your invoices'], ['', 'Home']]} />;
  const save = (status: 'Open' | 'Draft') => {
    setTried(true);
    if (!customer || total <= 0 || items.some((i) => !i.description)) return;
    add('invoices', { id: `new${Date.now()}`, number, customer, issued: TODAY, due, status, kind, items, paid: 0, note });
    if (kind === 'Recurring' && status === 'Open') update((s) => ({ series: [{ id: `q${Date.now()}`, name: items[0].description, customer, amount: total, every, next: '2027-02-01', sent: 1, status: 'Active' as const }, ...s.series] }));
    setLast(number); setSent(status);
  };
  const line = (i: number, x: Partial<InvoiceLine>) => setItems((l) => l.map((it, k) => (k === i ? { ...it, ...x } : it)));
  return (
    <Flow title="Request money" aside={<div style={{ position: 'sticky', top: 61 }}><p style={{ ...text(12, 500, muted), marginBottom: 8 }}>What {customer || 'your customer'} sees</p><InvoicePreview number={number} from={seller} to={c ? { name: c.name, email: c.email, address: c.address } : undefined} issued={day(TODAY)} due={day(due)} items={items.filter((i) => i.description || i.unitPrice)} note={note} /></div>}
      actions={<><Button onClick={() => save('Open')}>{kind === 'Payment link' ? 'Create the link' : 'Send invoice'}</Button><Button variant="outline" onClick={() => save('Draft')}>Save as a draft</Button></>}>
      <RadioGroup label="Kind" variant="cards" columns={3} value={kind} onChange={(v) => setKind(v as typeof kind)} options={[{ value: 'One time', label: 'One time' }, { value: 'Recurring', label: 'Recurring' }, { value: 'Payment link', label: 'Payment link' }]} />
      <Select label="Customer" options={state.customers.map((x) => ({ value: x.name, label: x.name, description: x.terms }))} value={customer} onChange={setCustomer} error={tried && !customer ? 'Choose a customer.' : undefined} />
      <div><p style={{ ...text(13, 500), marginBottom: 6 }}>Items</p><Stack gap={12}>
        {items.map((it, i) => <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 76px 130px 30px', gap: 8, alignItems: 'start' }}>
          <Select aria-label={`Item ${i + 1}`} value={it.description} placeholder="Choose from the catalog" options={state.catalog.map((x) => ({ value: x.name, label: x.name, meta: money(x.price, { cents: true }) }))} onChange={(v) => line(i, { description: v, unitPrice: state.catalog.find((x) => x.name === v)!.price })} error={tried && !it.description ? 'Choose an item.' : undefined} menuWidth={320} />
          <TextField aria-label={`Quantity of item ${i + 1}`} type="number" min={1} value={String(it.quantity)} onChange={(v) => line(i, { quantity: Math.max(0, Math.floor(Number(v))) })} />
          <AmountField aria-label={`Price of item ${i + 1}`} value={it.unitPrice} onChange={(v) => line(i, { unitPrice: v ?? 0 })} />
          <IconButton size="sm" label={`Remove item ${i + 1}`} iconPath={X} disabled={items.length === 1} onClick={() => setItems((l) => l.filter((_, k) => k !== i))} style={{ marginTop: 3 }} /></div>)}
        <span><Button size="sm" variant="ghost" iconPath={PLUS} onClick={() => setItems((l) => [...l, { description: '', quantity: 1, unitPrice: 0 }])}>Add an item</Button></span></Stack></div>
      {kind === 'Recurring' ? <Select label="How often" value={every} onChange={setEvery} searchable={false} options={['Every week on Monday', 'Every month on the 1st', 'Every quarter on the 1st'].map((x) => ({ value: x, label: x }))} /> : null}
      <DateField label="Due" value={due} min={TODAY} onChange={setDue} />
      <Textarea label="Note" rows={2} value={note} onChange={setNote} />
    </Flow>
  );
}

export function NewCard() {
  const { state, add, can } = useBank(), money = useMoney(), [holder, setHolder] = React.useState(ME), [label, setLabel] = React.useState(''), [kind, setKind] = React.useState<'Credit' | 'Debit'>('Credit'), [form, setForm] = React.useState<'Virtual' | 'Physical'>('Virtual'), [limit, setLimit] = React.useState<number | null>(1000), [per, setPer] = React.useState<'month' | 'day' | 'use'>('month'), [budget, setBudget] = React.useState('none'), [agent, setAgent] = React.useState(false), [tried, setTried] = React.useState(false), [done, setDone] = React.useState(false);
  const last4 = String(4100 + state.cards.length * 37).slice(-4), [made, setMade] = React.useState('');
  if (!can.move) return <Flow title="Only admins can create cards" sub="Switch to the admin view in the bar at the top to try it." actions={<LinkButton to="">Back to home</LinkButton>}>{null}</Flow>;
  if (done) return <Done title={`${label} is ready`} body={form === 'Virtual' ? `${holder} can use it now, ending ${made}.` : `It is in the mail to ${holder}, and works online until it arrives.`} links={[['cards', 'See your cards'], ['', 'Home']]} />;
  return (
    <Flow title="Create a card" aside={<div style={{ position: 'sticky', top: 61 }}><PaymentCard label={label || 'Card name'} name={holder} last4={last4} expiry="12/29" network={BANK} look={agent ? 'accent' : form === 'Virtual' ? 'light' : 'dark'} spent={0} limit={limit ?? undefined} width={380} /><p style={{ ...text(13, 400, muted), marginTop: 14 }}>{limit ? `Up to ${money(limit)} ${{ month: 'a month', day: 'a day', use: 'in one payment, then it stops' }[per]}.` : 'Set a limit to go on.'} {agent ? 'An agent uses it, and every payment lands in the activity log.' : ''}</p></div>}
      actions={<Button onClick={() => { setTried(true); if (!label.trim() || !limit) return; add('cards', { id: `cx${Date.now()}`, label, holder, last4, kind, form, status: 'active', limit, per, spent: 0, budget: budget === 'none' ? undefined : budget, single: per === 'use', agent, expiry: '12/29', account: kind === 'Credit' ? 'credit' : 'operating' }); setMade(last4); setDone(true); }}>Create card</Button>}>
      <TextField label="Card name" value={label} onChange={setLabel} placeholder="What it is for" error={tried && !label.trim() ? 'Enter a name.' : undefined} />
      <Select label="Who holds it" value={holder} onChange={setHolder} options={state.people.map((p) => ({ value: p.name, label: p.name, description: p.title }))} />
      <RadioGroup label="Form" variant="cards" columns={2} value={form} onChange={(v) => setForm(v as typeof form)} options={[{ value: 'Virtual', label: 'Virtual', description: 'Works right away, online' }, { value: 'Physical', label: 'Physical', description: 'Arrives by mail' }]} />
      <RadioGroup label="Pays from" variant="cards" columns={2} value={kind} onChange={(v) => setKind(v as typeof kind)} options={[{ value: 'Credit', label: 'Credit', description: 'Paid back once a month' }, { value: 'Debit', label: 'Debit', description: 'Straight from Operating' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 170px', gap: 12, alignItems: 'start' }}><AmountField label="Limit" value={limit} onChange={setLimit} error={tried && !limit ? 'Enter an amount above zero.' : undefined} /><Select label="How often" value={per} onChange={(v) => setPer(v as typeof per)} searchable={false} options={[{ value: 'month', label: 'Each month' }, { value: 'day', label: 'Each day' }, { value: 'use', label: 'One payment' }]} /></div>
      <Select label="Budget" value={budget} onChange={setBudget} searchable={false} options={[{ value: 'none', label: 'No budget' }, ...state.budgets.filter((b) => b.status === 'Active').map((b) => ({ value: b.id, label: b.name, description: `${money(Math.max(0, b.limit - b.spent))} left` }))]} />
      <Switch label="An agent will use this card" description="It pays only within the limit, and never sees the number of another card." checked={agent} onChange={setAgent} />
    </Flow>
  );
}

export function OneTimePayroll() {
  const { state, addRow, can } = useBank(), say = useSay(), router = useRouter(), [name, setName] = React.useState(''), [payday, setPayday] = React.useState(addDays(TODAY, 6)), [pay, setPay] = React.useState<Record<string, number | null>>({}), [tried, setTried] = React.useState(false);
  const total = sum(Object.values(pay).map((n) => n ?? 0)), taxes = cents(sum(state.people.filter((p) => p.kind === 'Employee').map((p) => pay[p.id] ?? 0)) * 0.0765);
  if (!can.move) return <Flow title="Only admins can run payroll" actions={<LinkButton to="payroll">Back to payroll</LinkButton>}>{null}</Flow>;
  return (
    <Flow title="One-time payroll" sub="For a bonus, missed pay or anything outside the usual paydays." aside={<Card title="What it costs"><DescriptionList layout="between" size="sm" items={[{ label: 'To people, before tax', value: <Money value={total} /> }, { label: 'Your share of taxes', value: <Money value={taxes} /> }, { label: 'Leaves the Payroll account', value: <Money value={cents(total + taxes)} strong /> }, { label: 'On', value: day(payday) }]} /></Card>}
      actions={<Button onClick={() => { setTried(true); if (!name.trim() || !total) return; addRow('runs', { id: `one${Date.now()}`, name, payday, amount: total, people: Object.values(pay).filter(Boolean).length }); say('Payroll scheduled', `People are paid on ${day(payday)}.`); router.push(href('payroll/runs')); }}>Schedule payroll</Button>}>
      <TextField label="Name" value={name} onChange={setName} placeholder="Year-end bonus" error={tried && !name.trim() ? 'Enter a name.' : undefined} />
      <DateField label="Payday" value={payday} min={addDays(TODAY, 6)} onChange={setPayday} hint={`The earliest is ${day(addDays(TODAY, 6))}.`} />
      <DataTable searchable={false} rows={state.people} columns={[{ key: 'name', label: 'Person', render: (p) => <Two a={p.name} b={p.kind} /> }, { key: 'amount', label: 'Amount', align: 'right', render: (p) => <AmountField aria-label={`Amount for ${p.name}`} value={pay[p.id] ?? null} onChange={(n) => setPay((s) => ({ ...s, [p.id]: n }))} style={{ maxWidth: 170, marginLeft: 'auto' }} /> }]} />
      {tried && !total ? <p role="alert" style={text(13, 500, 'var(--claim, #b91c1c)')}>Enter an amount for at least one person.</p> : null}
    </Flow>
  );
}
