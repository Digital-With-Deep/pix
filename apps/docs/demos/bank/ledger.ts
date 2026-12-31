// The arithmetic behind the Books pages. Every payment and journal entry moves two ledger accounts by the
// same amount, so what the company has always equals what it owes plus what belongs to the owners.
import { LEDGER, TXNS, ACCOUNTS, addDays, cashLedger, cents, daysBetween, invoiceTotal, ledgerFor, moves, sum, type Bill, type Invoice, type JournalEntry, type Ledger, type Txn } from './data';

export type BookState = { txns: Txn[]; journal: JournalEntry[]; invoices: Invoice[]; bills: Bill[]; cards: { kind: string; spent: number }[] };
export type Basis = 'accrual' | 'cash';
export const START = '2025-12-31';
export const monthEnd = (m: number) => addDays(m === 11 ? '2027-01-01' : `2026-${String(m + 2).padStart(2, '0')}-01`, -1);
export const monthStart = (m: number) => `2026-${String(m + 1).padStart(2, '0')}-01`;

/** The ledger account across from the cash: what the money was for. */
export const accountFor = (t: Txn) => (t.category === 'Transfers' ? 'Credit card' : t.category === 'Loan payments' ? 'Growth loan' : ledgerFor(t.category)?.name ?? 'Uncategorized');
const open = (i: Invoice, d: string) => (i.issued <= d && !['Draft', 'Canceled'].includes(i.status) && !(i.paidOn && i.paidOn <= d) ? cents(invoiceTotal(i) - (i.paidOn ? 0 : i.paid)) : 0);
const due = (b: Bill, d: string) => ((b.counts ?? b.issued) <= d && !(b.status === 'Paid' && b.pays && b.pays <= d) ? b.amount : 0);

/** How much each ledger account moved after one day and through another. Above zero is a debit. */
export function moved(s: BookState, after: string, through: string, basis: Basis = 'accrual') {
  const m: Record<string, number> = {}, put = (name: string, n: number) => { m[name] = (m[name] ?? 0) + n; };
  for (const t of s.txns) if (moves(t) && t.date > after && t.date <= through) { put(cashLedger(t.account).name, t.amount); put(accountFor(t), -t.amount); }
  for (const j of s.journal) if (j.date > after && j.date <= through) { put(j.debit, j.amount); put(j.credit, -j.amount); }
  if (basis === 'accrual') {
    for (const i of s.invoices) { const n = open(i, through) - open(i, after); put('Accounts receivable', n); put('Wholesale', -n); }
    for (const b of s.bills) { const n = due(b, through) - due(b, after); put('Accounts payable', -n); put(b.category, n); }
  }
  for (const k of Object.keys(m)) m[k] = cents(m[k]);
  return m;
}
const isPnl = (l: Ledger) => l.type === 'Revenue' || l.type === 'Expenses';
/** Net income of a period: revenue less every cost. */
export const netIncome = (m: Record<string, number>) => cents(-LEDGER.filter(isPnl).reduce((n, l) => n + (m[l.name] ?? 0), 0));

function opening(s: BookState): Record<string, number> {
  const cash = Object.fromEntries(ACCOUNTS.map((a) => [cashLedger(a.id).name, cents(a.closing - sum(TXNS.filter((t) => t.account === a.id && moves(t)).map((t) => t.amount)))]));
  const card = -cents(sum(s.cards.filter((c) => c.kind === 'Credit').map((c) => c.spent)) + 6210.4);
  const o: Record<string, number> = { ...cash, Inventory: 148600, 'Kilns and equipment': 312400, 'Growth loan': -366000, 'Credit card': card, 'Owner contributions': -950000 };
  o['Retained earnings'] = -sum(Object.values(o));
  return o;
}
/** What every ledger account holds at the end of a day, with this year's profit on a line of its own. */
export function holdings(s: BookState, on: string, basis: Basis = 'accrual') {
  const m = moved(s, START, on, basis), o = opening(s), out: Record<string, number> = {};
  for (const l of LEDGER) if (!isPnl(l)) out[l.name] = cents((o[l.name] ?? 0) + (m[l.name] ?? 0));
  return { ...out, profit: netIncome(m) } as Record<string, number>;
}

export type Entry = { id: string; date: string; account: string; who: string; memo?: string; debit: number; credit: number; from: 'Payment' | 'Journal entry' };
/** Every line of the general ledger, newest first. */
export function entries(s: BookState): Entry[] {
  const out: Entry[] = [], put = (id: string, date: string, account: string, who: string, n: number, from: Entry['from'], memo?: string) => out.push({ id, date, account, who, memo, from, debit: n > 0 ? cents(n) : 0, credit: n < 0 ? cents(-n) : 0 });
  for (const t of s.txns) if (moves(t)) { put(`${t.id}a`, t.date, cashLedger(t.account).name, t.who, t.amount, 'Payment', t.note); put(`${t.id}b`, t.date, accountFor(t), t.who, -t.amount, 'Payment', t.note); }
  for (const j of s.journal) { put(`${j.id}a`, j.date, j.debit, j.memo, j.amount, 'Journal entry', j.id); put(`${j.id}b`, j.date, j.credit, j.memo, -j.amount, 'Journal entry', j.id); }
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export const AGES = [{ key: 'now', label: 'Not due yet' }, { key: 'a', label: '1 to 30 days' }, { key: 'b', label: '31 to 60 days' }, { key: 'c', label: '61 to 90 days' }, { key: 'd', label: 'Over 90 days' }, { key: 'total', label: 'Total' }];
/** Amounts by how late they are, one row for each name. */
export function aging(list: { who: string; amount: number; due: string; label: string }[], today: string) {
  const names = [...new Set(list.map((x) => x.who))].sort(), col = (d: string) => { const n = daysBetween(d, today); return n <= 0 ? 0 : n <= 30 ? 1 : n <= 60 ? 2 : n <= 90 ? 3 : 4; };
  const cells = (l: typeof list) => { const c = [0, 0, 0, 0, 0]; l.forEach((x) => { c[col(x.due)] = cents(c[col(x.due)] + x.amount); }); return [...c, sum(l.map((x) => x.amount))]; };
  return { rows: names.map((n) => { const l = list.filter((x) => x.who === n); return { id: n, label: n, values: cells(l), children: l.map((x) => ({ id: x.label, label: x.label, values: cells([x]) })) }; }), total: cells(list) };
}
