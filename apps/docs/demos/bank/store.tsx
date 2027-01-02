'use client';
// What changes while someone tries the demo: money sent, cards made, tasks decided. It lives in this
// browser tab only (sessionStorage), and "Start over" in the demo bar puts everything back.
import * as React from 'react';
import {
  ACCOUNTS, BILLS, BUDGETS, CARDS, CATALOG, CHECKS, CUSTOMERS, DEBITS, DRAWDOWNS, INVOICES, JOURNAL, LINKED, ME, PEOPLE, POLICIES, RECIPIENTS, REIMBURSEMENTS, RULES, SERIES, TAGS, TASKS, TODAY, TXNS,
  addDays, cents, invoiceTotal, moves, sum,
  type Method, type Role, type Txn,
} from './data';

const seed = () => ({
  txns: TXNS, cards: CARDS, budgets: BUDGETS, reimbursements: REIMBURSEMENTS, policies: POLICIES, recipients: RECIPIENTS, bills: BILLS, customers: CUSTOMERS, invoices: INVOICES, series: SERIES, catalog: CATALOG,
  drawdowns: DRAWDOWNS, debits: DEBITS, checks: CHECKS, journal: JOURNAL, rules: RULES, tags: TAGS, tasks: TASKS, people: PEOPLE, linked: LINKED,
  autoRules: [
    { id: 'x1', name: 'Keep payroll topped up', from: 'operating', to: 'payroll', when: 'Two days before each payday', amount: 33000, on: true },
    { id: 'x2', name: 'Set tax money aside', from: 'operating', to: 'reserve', when: 'On the 27th of each month', amount: 18000, on: true },
    { id: 'x3', name: 'Move spare cash to Treasury', from: 'operating', to: 'treasury', when: 'When Operating is above $1,000,000', amount: 100000, on: false },
  ],
  /** Switches and small settings, by name. */
  flags: { 'autopay-card': true, 'autopay-payroll': true, 'agent-spend': true, 'dual-admin': true, 'separate-duties': false, 'debit-approval': true, 'two-step': true, 'safe-mode': false } as Record<string, boolean>,
  /** Extra rows added on settings pages, by list. */
  lists: {} as Record<string, Record<string, unknown>[]>,
  pins: ['transactions', 'payments/bills', 'cards'] as string[],
  home: ['balance', 'accounts', 'todo', 'cards', 'bills', 'flow', 'recent'] as string[],
  homeOff: [] as string[],
  cardPaid: 0,
  hidden: false,
  role: 'Admin' as Role,
  next: 1,
});
export type BankState = ReturnType<typeof seed>;
const KEY = 'larkwell-demo-1';

type ListKey = { [K in keyof BankState]: BankState[K] extends { id: string }[] ? K : never }[keyof BankState];
type Api = {
  state: BankState;
  ready: boolean;
  update: (change: (s: BankState) => Partial<BankState>) => void;
  /** Change one row of a list. */
  patch: <K extends ListKey>(list: K, id: string, change: Partial<BankState[K][number]>) => void;
  add: <K extends ListKey>(list: K, row: BankState[K][number]) => void;
  remove: (list: ListKey, id: string) => void;
  /** Rows added on pages whose list is not in the seed. */
  addRow: (list: string, row: Record<string, unknown>) => void;
  dropRow: (list: string, id: string) => void;
  flag: (name: string, on?: boolean) => void;
  reset: () => void;
  nextId: (prefix: string) => string;
  /** Balance of one account, counted from its transactions. */
  balance: (account: string) => number;
  total: number;
  send: (p: { to: string; amount: number; from: string; method: Method; category?: string; note?: string }) => void;
  transfer: (p: { from: string; to: string; amount: number; note?: string }) => void;
  deposit: (p: { account: string; amount: number; who: string; method: Method }) => void;
  payBill: (id: string, on?: string) => void;
  markPaid: (invoice: string) => void;
  finishTask: (id: string, outcome: string) => void;
  can: { move: boolean; manage: boolean; seeAll: boolean };
};
const Ctx = React.createContext<Api | null>(null);
export function useBank() {
  const api = React.useContext(Ctx);
  if (!api) throw new Error('useBank needs a BankProvider above it');
  return api;
}

const OPENING = Object.fromEntries(ACCOUNTS.map((a) => [a.id, cents(a.closing - sum(TXNS.filter((t) => t.account === a.id && moves(t)).map((t) => t.amount)))]));
/** Balance of an account at the end of a day. */
export function balanceOn(txns: Txn[], account: string | null, date: string) {
  const ids = account ? [account] : ACCOUNTS.map((a) => a.id);
  return cents(ids.reduce((n, id) => n + OPENING[id], 0) + txns.reduce((n, t) => (ids.includes(t.account) && moves(t) && t.date <= date ? n + t.amount : n), 0));
}

export function BankProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<BankState>(seed);
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    // Read after the first paint: the server drew the page from the seed, and the first client render must match it.
    const t = setTimeout(() => {
      try { const saved = sessionStorage.getItem(KEY); if (saved) setState({ ...seed(), ...JSON.parse(saved) }); } catch { /* private window: the demo still works, it just forgets */ }
      setReady(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);
  React.useEffect(() => { if (ready) try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* as above */ } }, [state, ready]);

  const api = React.useMemo<Api>(() => {
    const update: Api['update'] = (change) => setState((s) => ({ ...s, ...change(s) }));
    const newTxn = (s: BankState, t: Partial<Txn> & Pick<Txn, 'who' | 'amount' | 'account' | 'method'>, i = 0): Txn => ({ id: `txn-n${s.next + i}`, date: TODAY, category: 'Uncategorized', status: 'Pending', receipt: true, how: 'By hand', reviewed: false, by: ME, ...t });
    const nameOf = (id: string) => ACCOUNTS.find((a) => a.id === id)?.name ?? id;
    const balances = Object.fromEntries(ACCOUNTS.map((a) => [a.id, balanceOn(state.txns, a.id, '9999')]));
    return {
      state, ready, update,
      patch: (list, id, change) => update((s) => ({ [list]: (s[list] as { id: string }[]).map((r) => (r.id === id ? { ...r, ...change } : r)) }) as Partial<BankState>),
      add: (list, row) => update((s) => ({ [list]: [row, ...(s[list] as unknown[])], next: s.next + 1 }) as Partial<BankState>),
      remove: (list, id) => update((s) => ({ [list]: (s[list] as { id: string }[]).filter((r) => r.id !== id) }) as Partial<BankState>),
      addRow: (list, row) => update((s) => ({ lists: { ...s.lists, [list]: [row, ...(s.lists[list] ?? [])] } })),
      dropRow: (list, id) => update((s) => ({ lists: { ...s.lists, [list]: (s.lists[list] ?? []).filter((r) => r.id !== id) } })),
      flag: (name, on) => update((s) => ({ flags: { ...s.flags, [name]: on ?? !s.flags[name] } })),
      reset: () => setState(seed()),
      nextId: (prefix) => `${prefix}-${state.next}`,
      balance: (id) => balances[id] ?? 0,
      total: sum(Object.values(balances)),
      send: ({ to, amount, from, method, category = 'Uncategorized', note }) => update((s) => ({
        txns: [newTxn(s, { who: to, amount: -amount, account: from, method, category, note }), ...s.txns], next: s.next + 1,
        recipients: s.recipients.map((r) => (r.name === to ? { ...r, paid: cents(r.paid + amount), last: TODAY } : r)),
      })),
      transfer: ({ from, to, amount, note }) => update((s) => ({
        txns: [newTxn(s, { who: `Transfer from ${nameOf(from)}`, amount, account: to, method: 'Transfer', category: 'Transfers', status: 'Settled', reviewed: true, note }), newTxn(s, { who: `Transfer to ${nameOf(to)}`, amount: -amount, account: from, method: 'Transfer', category: 'Transfers', status: 'Settled', reviewed: true, note }, 1), ...s.txns], next: s.next + 2,
      })),
      deposit: ({ account, amount, who, method }) => update((s) => ({ txns: [newTxn(s, { who, amount, account, method }), ...s.txns], next: s.next + 1 })),
      payBill: (id, on) => update((s) => {
        const b = s.bills.find((x) => x.id === id);
        if (!b) return {};
        const tasks = s.tasks.map((t) => (t.ref === id && !t.done ? { ...t, done: true, outcome: on ? 'Approved and scheduled' : 'Approved and paid' } : t));
        if (on) return { tasks, bills: s.bills.map((x) => (x.id === id ? { ...x, status: 'Scheduled' as const, pays: on } : x)) };
        return { tasks, bills: s.bills.map((x) => (x.id === id ? { ...x, status: 'Paid' as const, pays: TODAY } : x)), txns: [newTxn(s, { who: b.vendor, amount: -b.amount, account: 'operating', method: 'ACH', category: b.category, note: `Bill ${b.number}` }), ...s.txns], next: s.next + 1 };
      }),
      markPaid: (id) => update((s) => {
        const inv = s.invoices.find((x) => x.id === id);
        if (!inv) return {};
        const left = cents(invoiceTotal(inv) - inv.paid);
        return { invoices: s.invoices.map((x) => (x.id === id ? { ...x, status: 'Paid' as const, paid: invoiceTotal(x), paidOn: TODAY } : x)), txns: [newTxn(s, { who: inv.customer, amount: left, account: 'operating', method: 'ACH', category: 'Wholesale', note: `Invoice ${inv.number}` }), ...s.txns], next: s.next + 1 };
      }),
      finishTask: (id, outcome) => update((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: true, outcome } : t)) })),
      can: { move: state.role === 'Admin', manage: state.role !== 'Employee', seeAll: state.role !== 'Employee' },
    };
  }, [state, ready]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

/** The payday a transfer or bill would reach, for the text beside a button. */
export const arrives = (method: Method) => (method === 'Wire' ? TODAY : method === 'Check' ? addDays(TODAY, 7) : addDays(TODAY, 4));
