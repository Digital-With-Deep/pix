// The made-up bank, company and people behind the Larkwell demo. Nothing here is real:
// every name, amount, date and number was invented for this page. The numbers come from
// one list of transactions, so the balances, charts, books and reports agree with each other.

export const BANK = 'Larkwell';
export const COMPANY = 'Cobalt Kiln';
export const TODAY = '2026-12-31';
export const ME = 'Ada Moreno';

// --- dates and money --------------------------------------------------------
const utc = (iso: string) => new Date(`${iso}T12:00:00Z`);
export const addDays = (iso: string, n: number) => { const d = utc(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const daysBetween = (a: string, b: string) => Math.round((utc(b).getTime() - utc(a).getTime()) / 864e5);
const part = (iso: string, o: Intl.DateTimeFormatOptions) => utc(iso).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
/** "Dec 14", or "Jan 4, 2027" outside this year. */
export const day = (iso?: string) => (!iso ? '' : part(iso, iso.startsWith('2026') ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }));
export const fullDay = (iso: string) => part(iso, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthOf = (iso: string) => Number(iso.slice(5, 7)) - 1;
export const cents = (n: number) => Math.round(n * 100) / 100;
export const sum = (list: number[]) => cents(list.reduce((a, b) => a + b, 0));

/** The same "random" numbers on every visit, so the pages can be drawn on the server. */
function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

// --- people -----------------------------------------------------------------
export type Role = 'Admin' | 'Bookkeeper' | 'Employee';
export type Person = { id: string; name: string; email: string; title: string; department: string; role: Role; kind: 'Employee' | 'Contractor'; pay: number; per: 'year' | 'hour'; start: string; location: string; status: 'Active' | 'Invited'; manager?: string };
export const PEOPLE: Person[] = [
  { id: 'ada', name: 'Ada Moreno', email: 'ada@cobaltkiln.example', title: 'Founder and CEO', department: 'Leadership', role: 'Admin', kind: 'Employee', pay: 148000, per: 'year', start: '2021-03-01', location: 'Portland, OR', status: 'Active' },
  { id: 'theo', name: 'Theo Lindqvist', email: 'theo@cobaltkiln.example', title: 'Head of operations', department: 'Operations', role: 'Admin', kind: 'Employee', pay: 126000, per: 'year', start: '2021-08-16', location: 'Portland, OR', status: 'Active', manager: 'Ada Moreno' },
  { id: 'priya', name: 'Priya Nair', email: 'priya@cobaltkiln.example', title: 'Bookkeeper', department: 'Finance', role: 'Bookkeeper', kind: 'Employee', pay: 88000, per: 'year', start: '2022-02-07', location: 'Austin, TX', status: 'Active', manager: 'Theo Lindqvist' },
  { id: 'marcus', name: 'Marcus Boyd', email: 'marcus@cobaltkiln.example', title: 'Studio lead', department: 'Studio', role: 'Employee', kind: 'Employee', pay: 94000, per: 'year', start: '2021-11-01', location: 'Portland, OR', status: 'Active', manager: 'Theo Lindqvist' },
  { id: 'ines', name: 'Ines Carvalho', email: 'ines@cobaltkiln.example', title: 'Marketing manager', department: 'Marketing', role: 'Employee', kind: 'Employee', pay: 97000, per: 'year', start: '2023-01-09', location: 'Austin, TX', status: 'Active', manager: 'Ada Moreno' },
  { id: 'jonah', name: 'Jonah Reyes', email: 'jonah@cobaltkiln.example', title: 'Product engineer', department: 'Product', role: 'Employee', kind: 'Employee', pay: 132000, per: 'year', start: '2023-06-19', location: 'Portland, OR', status: 'Active', manager: 'Ada Moreno' },
  { id: 'wren', name: 'Wren Abbott', email: 'wren@cobaltkiln.example', title: 'Kiln technician', department: 'Studio', role: 'Employee', kind: 'Contractor', pay: 52, per: 'hour', start: '2024-04-02', location: 'Portland, OR', status: 'Active', manager: 'Marcus Boyd' },
  { id: 'kofi', name: 'Kofi Mensah', email: 'kofi@cobaltkiln.example', title: 'Photographer', department: 'Marketing', role: 'Employee', kind: 'Contractor', pay: 75, per: 'hour', start: '2025-09-15', location: 'Remote, NM', status: 'Active', manager: 'Ines Carvalho' },
];
export const DEPARTMENTS = ['Leadership', 'Operations', 'Finance', 'Studio', 'Marketing', 'Product'];

// --- accounts ---------------------------------------------------------------
export type Account = { id: string; name: string; kind: 'Checking' | 'Savings' | 'Treasury'; number: string; routing: string; closing: number; pending: number; color?: string; opened: string; purpose: string };
export const ACCOUNTS: Account[] = [
  { id: 'operating', name: 'Operating', kind: 'Checking', number: '000048214182', routing: '000000018', closing: 842316.42, pending: -6240.18, opened: '2021-03-04', purpose: 'Sales come in here, and most bills go out from it.' },
  { id: 'payroll', name: 'Payroll', kind: 'Checking', number: '000048217730', routing: '000000018', closing: 118400, pending: 0, opened: '2021-08-01', purpose: 'Topped up from Operating before each payday.' },
  { id: 'reserve', name: 'Tax reserve', kind: 'Savings', number: '000048212096', routing: '000000018', closing: 263750.35, pending: 0, opened: '2022-01-10', purpose: 'A share of every sale, set aside for taxes.' },
  { id: 'treasury', name: 'Treasury', kind: 'Treasury', number: '000048215561', routing: '000000018', closing: 1904220.88, pending: 0, opened: '2024-05-20', purpose: 'Cash not needed for three months, held in sample funds.' },
];
export const LINKED = [
  { id: 'harborview', name: 'Driftmoor Checking', last4: '3310', kind: 'Checking', balance: 48210.55, status: 'Linked', at: 'Driftmoor (sample)' },
  { id: 'parcel', name: 'Parcel Payments', last4: '9071', kind: 'Card processor', balance: 21864.1, status: 'Linked', at: 'Parcel Payments' },
  { id: 'oldmill', name: 'Pebblewick Savings', last4: '6625', kind: 'Savings', balance: 0, status: 'Sign in again', at: 'Pebblewick (sample)' },
];

// --- transactions -----------------------------------------------------------
export type Method = 'Card' | 'ACH' | 'Wire' | 'Check' | 'Transfer' | 'Interest';
export type Txn = {
  id: string; date: string; who: string; amount: number; account: string; method: Method; category: string; status: 'Settled' | 'Pending' | 'Failed';
  by?: string; card?: string; receipt: boolean; note?: string; how: 'Rule' | 'Suggested' | 'By hand'; tag?: string; reviewed: boolean;
};
export const CATEGORIES = ['Product sales', 'Wholesale', 'Memberships', 'Interest earned', 'Clay and glaze', 'Shipping', 'Payroll', 'Payroll taxes', 'Rent', 'Software', 'Advertising', 'Professional services', 'Insurance', 'Utilities', 'Travel', 'Meals', 'Equipment', 'Office', 'Loan payments', 'Transfers', 'Uncategorized'];
const VENDORS: { who: string; category: string; low: number; high: number; method: Method; every: number; by?: string; card?: string }[] = [
  { who: 'Pinecrest Clay Supply', category: 'Clay and glaze', low: 9200, high: 21400, method: 'ACH', every: 2 },
  { who: 'Slateline Freight', category: 'Shipping', low: 6100, high: 14800, method: 'ACH', every: 2 },
  { who: 'Dockside Studios', category: 'Rent', low: 14500, high: 14500, method: 'ACH', every: 1 },
  { who: 'Cloudmoor Hosting', category: 'Software', low: 2180, high: 3420, method: 'Card', every: 1, by: 'Jonah Reyes', card: '2207' },
  { who: 'Paperbird Ads', category: 'Advertising', low: 4200, high: 12600, method: 'Card', every: 2, by: 'Ines Carvalho', card: '6418' },
  { who: 'Signalpost Email', category: 'Software', low: 640, high: 640, method: 'Card', every: 1, by: 'Ines Carvalho', card: '6418' },
  { who: 'Northpine Insurance', category: 'Insurance', low: 3180, high: 3180, method: 'ACH', every: 1 },
  { who: 'Tandem Accounting', category: 'Professional services', low: 2400, high: 4800, method: 'ACH', every: 1 },
  { who: 'Volt and Company Electric', category: 'Utilities', low: 2900, high: 5200, method: 'ACH', every: 1 },
  { who: 'Kettle Telecom', category: 'Utilities', low: 410, high: 410, method: 'Card', every: 1, by: 'Theo Lindqvist', card: '9035' },
  { who: 'Tern Air', category: 'Travel', low: 380, high: 1640, method: 'Card', every: 1, by: 'Ines Carvalho', card: '6418' },
  { who: 'Corner Fig Cafe', category: 'Meals', low: 28, high: 260, method: 'Card', every: 2, by: 'Marcus Boyd', card: '5520' },
  { who: 'Deskmate Office', category: 'Office', low: 90, high: 980, method: 'Card', every: 1, by: 'Theo Lindqvist', card: '9035' },
  { who: 'Emberline Kilns', category: 'Equipment', low: 1200, high: 9800, method: 'Card', every: 1, by: 'Marcus Boyd', card: '5520' },
];
const CUSTOMERS_IN = [
  { who: 'Osprey Hotels', category: 'Wholesale', low: 24000, high: 61000, method: 'Wire' as Method },
  { who: 'Maple and Main', category: 'Wholesale', low: 9000, high: 26000, method: 'ACH' as Method },
  { who: 'Copperline Cafes', category: 'Wholesale', low: 12000, high: 31000, method: 'ACH' as Method },
];

const TAGGED: Record<string, string> = { 'Osprey Hotels': 'Hotel', 'Copperline Cafes': 'Tableware', 'Maple and Main': 'Holiday', 'Dockside Studios': 'Portland', 'Volt and Company Electric': 'Portland', 'Tern Air': 'Remote', 'Paperbird Ads': 'Austin' };
function makeTransactions(): Txn[] {
  const r = seeded(4182), between = (a: number, b: number) => cents(a + r() * (b - a)), out: Omit<Txn, 'id'>[] = [];
  const push = (t: Partial<Txn> & Pick<Txn, 'date' | 'who' | 'amount' | 'category' | 'method'>) => { const how = r() < 0.5 ? 'Rule' : 'Suggested'; out.push({ account: 'operating', status: 'Settled', receipt: true, how: t.reviewed === false ? 'Suggested' : how, reviewed: true, tag: TAGGED[t.who], ...t }); };
  for (let m = 0; m < 12; m++) {
    const mm = String(m + 1).padStart(2, '0'), on = (d: number) => `2026-${mm}-${String(d).padStart(2, '0')}`;
    const season = 0.82 + 0.3 * Math.sin((m - 2) / 2.2) + m * 0.028;
    for (const w of [4, 11, 18, 25]) push({ date: on(w), who: 'Parcel Payments payout', amount: cents(between(31000, 46000) * season), category: 'Product sales', method: 'ACH', how: 'Rule' });
    for (const c of CUSTOMERS_IN) push({ date: on(3 + Math.floor(r() * 24)), who: c.who, amount: cents(between(c.low, c.high) * season), category: c.category, method: c.method });
    push({ date: on(1), who: 'Kiln Club memberships', amount: cents(between(17800, 19400) + m * 620), category: 'Memberships', method: 'ACH', how: 'Rule' });
    for (const v of VENDORS) for (let i = 0; i < v.every; i++) push({ date: on(2 + Math.floor(r() * 26)), who: v.who, amount: -between(v.low, v.high), category: v.category, method: v.method, by: v.by, card: v.card, receipt: v.method !== 'Card' || r() > 0.12 });
    for (const d of [15, 28]) {
      push({ date: on(d - 2), who: 'Transfer to Payroll', amount: -33000, category: 'Transfers', method: 'Transfer', how: 'Rule' });
      push({ date: on(d - 2), who: 'Transfer from Operating', amount: 33000, category: 'Transfers', method: 'Transfer', account: 'payroll', how: 'Rule' });
      push({ date: on(d), who: 'Payroll, 8 people', amount: -24531.5, category: 'Payroll', method: 'ACH', account: 'payroll', how: 'Rule' });
      push({ date: on(d), who: 'Payroll taxes', amount: -8462.63, category: 'Payroll taxes', method: 'ACH', account: 'payroll', how: 'Rule' });
    }
    push({ date: on(20), who: 'Growth loan payment', amount: -11250, category: 'Loan payments', method: 'ACH', how: 'Rule' });
    push({ date: on(27), who: 'Transfer to Tax reserve', amount: -18000, category: 'Transfers', method: 'Transfer', how: 'Rule' });
    push({ date: on(27), who: 'Transfer from Operating', amount: 18000, category: 'Transfers', method: 'Transfer', account: 'reserve', how: 'Rule' });
    push({ date: on(28), who: 'Interest', amount: between(410, 640), category: 'Interest earned', method: 'Interest', account: 'reserve', how: 'Rule' });
    push({ date: on(28), who: 'Fund earnings', amount: between(6100, 7050), category: 'Interest earned', method: 'Interest', account: 'treasury', how: 'Rule' });
    if (m === 3 || m === 8) {
      push({ date: on(12), who: 'Transfer to Treasury', amount: -150000, category: 'Transfers', method: 'Transfer', how: 'By hand', by: ME });
      push({ date: on(12), who: 'Transfer from Operating', amount: 150000, category: 'Transfers', method: 'Transfer', account: 'treasury', how: 'By hand', by: ME });
    }
  }
  // The last few days, by hand, so the newest rows show every state a row can be in.
  push({ date: '2026-12-31', who: 'Slateline Freight', amount: -4820.18, category: 'Shipping', method: 'ACH', status: 'Pending', reviewed: false });
  push({ date: '2026-12-31', who: 'Corner Fig Cafe', amount: -84.2, category: 'Meals', method: 'Card', status: 'Pending', by: 'Marcus Boyd', card: '5520', receipt: false, reviewed: false });
  push({ date: '2026-12-31', who: 'Tern Air', amount: -1335.8, category: 'Uncategorized', method: 'Card', status: 'Pending', by: 'Ines Carvalho', card: '6418', receipt: false, reviewed: false });
  push({ date: '2026-12-30', who: 'Maple and Main', amount: 18450, category: 'Wholesale', method: 'ACH', reviewed: false, note: 'Invoice LK-1048' });
  push({ date: '2026-12-30', who: 'Emberline Kilns', amount: -2890, category: 'Equipment', method: 'Card', by: 'Marcus Boyd', card: '5520', receipt: false, reviewed: false });
  push({ date: '2026-12-29', who: 'Bramble Legal', amount: -3600, category: 'Professional services', method: 'ACH', status: 'Failed', note: 'Returned: the account was closed. No money left.', reviewed: false });
  push({ date: '2026-12-29', who: 'Paperbird Ads', amount: -7415.33, category: 'Advertising', method: 'Card', by: 'Ines Carvalho', card: '6418', reviewed: false });
  return out.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).map((t, i, all) => ({ ...t, id: `txn-${String(all.length - i).padStart(4, '0')}` }));
}
export const TXNS = makeTransactions();
export const moves = (t: Txn) => t.status !== 'Failed'; // a failed payment never changed a balance
export const isTransfer = (t: Txn) => t.category === 'Transfers';

// --- cards ------------------------------------------------------------------
export type BankCard = { id: string; label: string; holder: string; last4: string; kind: 'Debit' | 'Credit'; form: 'Virtual' | 'Physical'; status: 'active' | 'frozen' | 'canceled'; limit: number; per: 'month' | 'day' | 'use'; spent: number; budget?: string; single?: boolean; agent?: boolean; expiry: string; account: string };
export const CARDS: BankCard[] = [
  { id: 'c1', label: 'Studio supplies', holder: 'Marcus Boyd', last4: '5520', kind: 'Credit', form: 'Physical', status: 'active', limit: 12000, per: 'month', spent: 8340.2, budget: 'studio', expiry: '08/29', account: 'credit' },
  { id: 'c2', label: 'Ads and email', holder: 'Ines Carvalho', last4: '6418', kind: 'Credit', form: 'Virtual', status: 'active', limit: 20000, per: 'month', spent: 18912.4, budget: 'marketing', expiry: '03/28', account: 'credit' },
  { id: 'c3', label: 'Cloud and tools', holder: 'Jonah Reyes', last4: '2207', kind: 'Credit', form: 'Virtual', status: 'active', limit: 6000, per: 'month', spent: 3120.75, budget: 'software', expiry: '11/28', account: 'credit' },
  { id: 'c4', label: 'Office', holder: 'Theo Lindqvist', last4: '9035', kind: 'Debit', form: 'Physical', status: 'active', limit: 5000, per: 'month', spent: 1284.1, expiry: '05/29', account: 'operating' },
  { id: 'c5', label: 'Trade show', holder: 'Ines Carvalho', last4: '7741', kind: 'Debit', form: 'Virtual', status: 'frozen', limit: 3500, per: 'month', spent: 0, budget: 'marketing', expiry: '02/28', account: 'operating' },
  { id: 'c6', label: 'Restock agent', holder: 'Ada Moreno', last4: '3386', kind: 'Credit', form: 'Virtual', status: 'active', limit: 2500, per: 'month', spent: 1460, budget: 'studio', agent: true, expiry: '09/27', account: 'credit' },
  { id: 'c7', label: 'Founder card', holder: 'Ada Moreno', last4: '1194', kind: 'Credit', form: 'Physical', status: 'active', limit: 15000, per: 'month', spent: 2210.65, expiry: '01/30', account: 'credit' },
  { id: 'c8', label: 'Glaze sample order', holder: 'Wren Abbott', last4: '0457', kind: 'Debit', form: 'Virtual', status: 'canceled', limit: 180, per: 'use', spent: 180, single: true, expiry: '12/26', account: 'operating' },
];
export const SUBSCRIPTIONS = [
  { id: 's1', who: 'Cloudmoor Hosting', card: '2207', holder: 'Jonah Reyes', amount: 2840, every: 'Monthly', next: '2027-01-04', change: 12, category: 'Software' },
  { id: 's2', who: 'Signalpost Email', card: '6418', holder: 'Ines Carvalho', amount: 640, every: 'Monthly', next: '2027-01-09', change: 0, category: 'Software' },
  { id: 's3', who: 'Kettle Telecom', card: '9035', holder: 'Theo Lindqvist', amount: 410, every: 'Monthly', next: '2027-01-12', change: 0, category: 'Utilities' },
  { id: 's4', who: 'Fernleaf Design', card: '6418', holder: 'Ines Carvalho', amount: 1188, every: 'Yearly', next: '2027-03-02', change: 8, category: 'Software' },
  { id: 's5', who: 'Tallybook Forms', card: '9035', holder: 'Theo Lindqvist', amount: 29, every: 'Monthly', next: '2027-01-18', change: 0, category: 'Software' },
];

// --- spending ---------------------------------------------------------------
export type Budget = { id: string; name: string; owner: string; limit: number; per: 'month' | 'quarter'; spent: number; people: string[]; status: 'Active' | 'Ended'; until?: string };
export const BUDGETS: Budget[] = [
  { id: 'marketing', name: 'Marketing', owner: 'Ines Carvalho', limit: 32000, per: 'month', spent: 27940.4, people: ['Ines Carvalho', 'Kofi Mensah'], status: 'Active' },
  { id: 'studio', name: 'Studio supplies', owner: 'Marcus Boyd', limit: 24000, per: 'month', spent: 12690.2, people: ['Marcus Boyd', 'Wren Abbott', 'Ada Moreno'], status: 'Active' },
  { id: 'software', name: 'Software', owner: 'Jonah Reyes', limit: 8000, per: 'month', spent: 4530.75, people: ['Jonah Reyes'], status: 'Active' },
  { id: 'offsite', name: 'Spring offsite', owner: 'Theo Lindqvist', limit: 18000, per: 'quarter', spent: 2150, people: ['Theo Lindqvist', 'Ada Moreno', 'Priya Nair'], status: 'Active', until: '2027-03-31' },
  { id: 'fair', name: 'Autumn craft fair', owner: 'Ines Carvalho', limit: 9000, per: 'quarter', spent: 9412, people: ['Ines Carvalho', 'Marcus Boyd'], status: 'Ended', until: '2026-10-31' },
];
export type Reimbursement = { id: string; who: string; what: string; amount: number; date: string; category: string; status: 'Needs review' | 'Approved' | 'Paid' | 'Declined'; receipt: boolean; note?: string };
export const REIMBURSEMENTS: Reimbursement[] = [
  { id: 'r1', who: 'Wren Abbott', what: 'Pyrometer probe', amount: 146.9, date: '2026-12-29', category: 'Equipment', status: 'Needs review', receipt: true },
  { id: 'r2', who: 'Kofi Mensah', what: 'Mileage to the winter shoot', amount: 88.2, date: '2026-12-28', category: 'Travel', status: 'Needs review', receipt: false, note: '126 miles' },
  { id: 'r3', who: 'Ada Moreno', what: 'Dinner with Osprey Hotels', amount: 212.4, date: '2026-12-19', category: 'Meals', status: 'Approved', receipt: true },
  { id: 'r4', who: 'Marcus Boyd', what: 'Respirator filters', amount: 64, date: '2026-12-11', category: 'Office', status: 'Paid', receipt: true },
  { id: 'r5', who: 'Ines Carvalho', what: 'Airport parking', amount: 54, date: '2026-12-08', category: 'Travel', status: 'Paid', receipt: true },
  { id: 'r6', who: 'Jonah Reyes', what: 'Noise-canceling headphones', amount: 329, date: '2026-12-02', category: 'Equipment', status: 'Declined', receipt: true, note: 'Over the $250 limit for equipment' },
];
export type Policy = { id: string; group: 'Receipts' | 'Card spending' | 'Reimbursements'; name: string; rule: string; on: boolean; amount?: number };
export const POLICIES: Policy[] = [
  { id: 'p1', group: 'Receipts', name: 'Match receipts by email', rule: 'Receipts sent to the company address attach themselves to the payment they match.', on: true },
  { id: 'p2', group: 'Receipts', name: 'Ask by text', rule: 'People get a text right after they pay, and can answer it with a photo.', on: false },
  { id: 'p3', group: 'Card spending', name: 'Receipt needed', rule: 'Card payments above this amount need a receipt.', on: true, amount: 75 },
  { id: 'p4', group: 'Card spending', name: 'Note needed', rule: 'Card payments above this amount need a note that says what it was for.', on: true, amount: 500 },
  { id: 'p5', group: 'Card spending', name: 'Blocked categories', rule: 'Cards do not work at casinos, for gift cards or for cash.', on: true },
  { id: 'p6', group: 'Reimbursements', name: 'Receipt needed', rule: 'Expenses above this amount need a receipt.', on: true, amount: 25 },
  { id: 'p7', group: 'Reimbursements', name: 'Highest amount', rule: 'Anything above this needs an admin to approve it.', on: true, amount: 250 },
  { id: 'p8', group: 'Reimbursements', name: 'Category needed', rule: 'People choose a category before they send an expense.', on: false },
];

// --- payments ---------------------------------------------------------------
export type Recipient = { id: string; name: string; email: string; kind: 'Business' | 'Person'; method: 'ACH' | 'Wire' | 'Check'; last4: string; paid: number; last?: string; tax: 'W-9 on file' | 'W-9 needed' | 'Not needed'; status: 'Ready' | 'Invited'; category: string };
export const RECIPIENTS: Recipient[] = [
  { id: 'pinecrest', name: 'Pinecrest Clay Supply', email: 'billing@pinecrest.example', kind: 'Business', method: 'ACH', last4: '2290', paid: 0, tax: 'W-9 on file', status: 'Ready', category: 'Clay and glaze' },
  { id: 'slateline', name: 'Slateline Freight', email: 'ar@slateline.example', kind: 'Business', method: 'ACH', last4: '8814', paid: 0, tax: 'W-9 on file', status: 'Ready', category: 'Shipping' },
  { id: 'dockside', name: 'Dockside Studios', email: 'rent@dockside.example', kind: 'Business', method: 'ACH', last4: '4037', paid: 0, tax: 'W-9 on file', status: 'Ready', category: 'Rent' },
  { id: 'tandem', name: 'Tandem Accounting', email: 'hello@tandem.example', kind: 'Business', method: 'ACH', last4: '1175', paid: 0, tax: 'W-9 needed', status: 'Ready', category: 'Professional services' },
  { id: 'bramble', name: 'Bramble Legal', email: 'accounts@bramble.example', kind: 'Business', method: 'Wire', last4: '6602', paid: 0, tax: 'W-9 needed', status: 'Ready', category: 'Professional services' },
  { id: 'volt', name: 'Volt and Company Electric', email: 'service@volt.example', kind: 'Business', method: 'ACH', last4: '3921', paid: 0, tax: 'Not needed', status: 'Ready', category: 'Utilities' },
  { id: 'northpine', name: 'Northpine Insurance', email: 'policy@northpine.example', kind: 'Business', method: 'ACH', last4: '7718', paid: 0, tax: 'Not needed', status: 'Ready', category: 'Insurance' },
  { id: 'kofi', name: 'Kofi Mensah', email: 'kofi@cobaltkiln.example', kind: 'Person', method: 'ACH', last4: '5048', paid: 14250, last: '2026-12-15', tax: 'W-9 on file', status: 'Ready', category: 'Professional services' },
  { id: 'wren', name: 'Wren Abbott', email: 'wren@cobaltkiln.example', kind: 'Person', method: 'ACH', last4: '9912', paid: 41600, last: '2026-12-28', tax: 'W-9 on file', status: 'Ready', category: 'Professional services' },
  { id: 'saltmarsh', name: 'Saltmarsh Print', email: 'studio@saltmarsh.example', kind: 'Business', method: 'Check', last4: '', paid: 0, tax: 'W-9 needed', status: 'Invited', category: 'Advertising' },
].map((r) => { const t = TXNS.filter((x) => x.who === r.name && x.amount < 0 && moves(x)); return t.length ? { ...r, paid: -sum(t.map((x) => x.amount)), last: t[0].date } : r; }) as Recipient[];
export type Bill = { id: string; vendor: string; number: string; amount: number; issued: string; due: string; status: 'Inbox' | 'Needs approval' | 'Scheduled' | 'Paid'; category: string; pays?: string; by?: string; /** The day it counts in the books, when that is later than the day it was issued. */ counts?: string };
export const BILLS: Bill[] = [
  { id: 'b1', vendor: 'Pinecrest Clay Supply', number: 'PC-20418', amount: 18240.5, issued: '2026-12-22', due: '2027-01-05', status: 'Needs approval', category: 'Clay and glaze', by: 'Priya Nair' },
  { id: 'b2', vendor: 'Dockside Studios', number: 'JAN-2027', amount: 14500, issued: '2026-12-28', due: '2027-01-02', status: 'Scheduled', category: 'Rent', pays: '2027-01-02', counts: '2027-01-01' },
  { id: 'b3', vendor: 'Bramble Legal', number: '7731', amount: 3600, issued: '2026-12-01', due: '2026-12-24', status: 'Inbox', category: 'Professional services' },
  { id: 'b4', vendor: 'Slateline Freight', number: 'SF-88102', amount: 9315.75, issued: '2026-12-27', due: '2027-01-11', status: 'Inbox', category: 'Shipping' },
  { id: 'b5', vendor: 'Volt and Company Electric', number: '5529-12', amount: 4188.32, issued: '2026-12-26', due: '2027-01-15', status: 'Needs approval', category: 'Utilities', by: 'Priya Nair' },
  { id: 'b6', vendor: 'Saltmarsh Print', number: '0092', amount: 1260, issued: '2026-12-18', due: '2027-01-17', status: 'Inbox', category: 'Advertising' },
  { id: 'b7', vendor: 'Tandem Accounting', number: 'T-411', amount: 3950, issued: '2026-12-10', due: '2027-01-09', status: 'Scheduled', category: 'Professional services', pays: '2027-01-08' },
  { id: 'b8', vendor: 'Northpine Insurance', number: 'NP-12', amount: 3180, issued: '2026-12-01', due: '2026-12-20', status: 'Paid', category: 'Insurance', pays: '2026-12-18' },
  { id: 'b9', vendor: 'Pinecrest Clay Supply', number: 'PC-20377', amount: 15922.1, issued: '2026-11-24', due: '2026-12-12', status: 'Paid', category: 'Clay and glaze', pays: '2026-12-11' },
];
export type Customer = { id: string; name: string; email: string; address: string; terms: string; since: string };
export const CUSTOMERS: Customer[] = [
  { id: 'osprey', name: 'Osprey Hotels', email: 'ap@osprey.example', address: '40 Harbor Row\nPortland, ME 04100', terms: 'Net 30', since: '2023-05-02' },
  { id: 'maple', name: 'Maple and Main', email: 'orders@mapleandmain.example', address: '12 Main Street\nBurlington, VT 05400', terms: 'Net 30', since: '2022-09-14' },
  { id: 'copperline', name: 'Copperline Cafes', email: 'books@copperline.example', address: '88 Foundry Lane\nDenver, CO 80200', terms: 'Net 15', since: '2024-01-22' },
  { id: 'tidepool', name: 'Tidepool Market', email: 'finance@tidepool.example', address: '5 Pier Road\nMonterey, CA 93900', terms: 'Net 30', since: '2025-03-10' },
  { id: 'lantern', name: 'Lantern House Inns', email: 'office@lanternhouse.example', address: '301 Hill Street\nSanta Fe, NM 87500', terms: 'Net 45', since: '2025-08-19' },
  { id: 'fieldday', name: 'Field Day Foods', email: 'pay@fieldday.example', address: '77 Orchard Way\nHudson, NY 12500', terms: 'Net 30', since: '2026-02-03' },
];
export type InvoiceLine = { description: string; quantity: number; unitPrice: number };
export type Invoice = { id: string; number: string; customer: string; issued: string; due: string; status: 'Draft' | 'Open' | 'Overdue' | 'Paid' | 'Canceled'; items: InvoiceLine[]; paid: number; paidOn?: string; kind: 'One time' | 'Recurring' | 'Payment link'; note?: string };
const line = (description: string, quantity: number, unitPrice: number): InvoiceLine => ({ description, quantity, unitPrice });
export const INVOICES: Invoice[] = [
  { id: 'LK-1052', number: 'LK-1052', customer: 'Tidepool Market', issued: '2026-12-30', due: '2027-01-29', status: 'Draft', kind: 'One time', paid: 0, items: [line('Tidal dinner plate, 10 inch', 240, 18.5), line('Crate and freight', 1, 420)] },
  { id: 'LK-1051', number: 'LK-1051', customer: 'Osprey Hotels', issued: '2026-12-22', due: '2027-01-21', status: 'Open', kind: 'One time', paid: 0, items: [line('Lobby mug, cobalt glaze', 1200, 14.25), line('Custom crest stamp', 1, 1800), line('Crate and freight', 4, 420)] },
  { id: 'LK-1050', number: 'LK-1050', customer: 'Copperline Cafes', issued: '2026-12-18', due: '2027-01-02', status: 'Open', kind: 'Recurring', paid: 0, items: [line('Espresso cup and saucer', 600, 11.8), line('Replacement set', 40, 9.5)] },
  { id: 'LK-1049', number: 'LK-1049', customer: 'Lantern House Inns', issued: '2026-11-16', due: '2026-12-31', status: 'Open', kind: 'One time', paid: 4000, items: [line('Bedside carafe', 180, 32), line('Tumbler', 360, 9.75)] },
  { id: 'LK-1048', number: 'LK-1048', customer: 'Maple and Main', issued: '2026-12-01', due: '2026-12-31', status: 'Paid', paidOn: '2026-12-30', kind: 'One time', paid: 18450, items: [line('Holiday gift set', 450, 41)] },
  { id: 'LK-1047', number: 'LK-1047', customer: 'Field Day Foods', issued: '2026-10-28', due: '2026-11-27', status: 'Overdue', kind: 'One time', paid: 0, items: [line('Serving bowl, large', 160, 38.5)] },
  { id: 'LK-1046', number: 'LK-1046', customer: 'Tidepool Market', issued: '2026-09-22', due: '2026-10-22', status: 'Overdue', kind: 'One time', paid: 0, items: [line('Ramekin, set of four', 220, 21)] },
  { id: 'LK-1045', number: 'LK-1045', customer: 'Copperline Cafes', issued: '2026-11-18', due: '2026-12-03', status: 'Paid', paidOn: '2026-12-04', kind: 'Recurring', paid: 7460, items: [line('Espresso cup and saucer', 600, 11.8), line('Replacement set', 40, 9.5)] },
  { id: 'LK-1044', number: 'LK-1044', customer: 'Osprey Hotels', issued: '2026-11-02', due: '2026-12-02', status: 'Paid', paidOn: '2026-11-30', kind: 'One time', paid: 38880, items: [line('Guest room mug', 2880, 13.5)] },
  { id: 'LK-1043', number: 'LK-1043', customer: 'Field Day Foods', issued: '2026-10-05', due: '2026-11-04', status: 'Canceled', kind: 'Payment link', paid: 0, items: [line('Tasting plate', 90, 16)] },
];
export const invoiceTotal = (i: Pick<Invoice, 'items'>) => sum(i.items.map((l) => l.quantity * l.unitPrice));
export const SERIES = [
  { id: 'q1', name: 'Copperline monthly restock', customer: 'Copperline Cafes', amount: 7460, every: 'Every month on the 18th', next: '2027-01-18', sent: 9, status: 'Active' as 'Active' | 'Paused' },
  { id: 'q2', name: 'Osprey glaze care plan', customer: 'Osprey Hotels', amount: 950, every: 'Every quarter on the 1st', next: '2027-01-01', sent: 4, status: 'Active' as 'Active' | 'Paused' },
  { id: 'q3', name: 'Tidepool display rental', customer: 'Tidepool Market', amount: 320, every: 'Every month on the 5th', next: '', sent: 6, status: 'Paused' as 'Active' | 'Paused' },
];
export const CATALOG = [
  { id: 'i1', name: 'Tidal dinner plate, 10 inch', price: 18.5, unit: 'each', sold: 1840 },
  { id: 'i2', name: 'Lobby mug, cobalt glaze', price: 14.25, unit: 'each', sold: 5220 },
  { id: 'i3', name: 'Espresso cup and saucer', price: 11.8, unit: 'set', sold: 5400 },
  { id: 'i4', name: 'Serving bowl, large', price: 38.5, unit: 'each', sold: 610 },
  { id: 'i5', name: 'Bedside carafe', price: 32, unit: 'each', sold: 180 },
  { id: 'i6', name: 'Custom crest stamp', price: 1800, unit: 'design', sold: 3 },
  { id: 'i7', name: 'Crate and freight', price: 420, unit: 'crate', sold: 44 },
];

// --- other payment tools ----------------------------------------------------
export const DRAWDOWNS = [
  { id: 'd1', who: 'Emberline Kilns', limit: 40000, from: 'operating', last: '2026-11-19', used: 31200, status: 'Active' as 'Active' | 'Ended' },
  { id: 'd2', who: 'Harbor Customs Desk', limit: 15000, from: 'operating', last: '2026-10-02', used: 8840.6, status: 'Active' as 'Active' | 'Ended' },
  { id: 'd3', who: 'Pebblewick (sample)', limit: 5000, from: 'operating', last: '2025-12-11', used: 0, status: 'Ended' as 'Active' | 'Ended' },
];
export const DEBITS = [
  { id: 'a1', who: 'Volt and Company Electric', company: 'VOLTCO', limit: 6000, last: '2026-12-14', amount: 4188.32, status: 'Allowed' as 'Allowed' | 'Blocked' | 'Flagged' },
  { id: 'a2', who: 'Northpine Insurance', company: 'NPINE', limit: 3500, last: '2026-12-18', amount: 3180, status: 'Allowed' as 'Allowed' | 'Blocked' | 'Flagged' },
  { id: 'a3', who: 'Unknown sender', company: 'QX HOLD 11', limit: 0, last: '2026-12-30', amount: 940, status: 'Flagged' as 'Allowed' | 'Blocked' | 'Flagged' },
  { id: 'a4', who: 'Kettle Telecom', company: 'KETTLE', limit: 500, last: '2026-12-29', amount: 612.4, status: 'Flagged' as 'Allowed' | 'Blocked' | 'Flagged' },
  { id: 'a5', who: 'Directory Listings Co', company: 'DIRLIST', limit: 0, last: '2026-08-07', amount: 299, status: 'Blocked' as 'Allowed' | 'Blocked' | 'Flagged' },
];
export const CHECKS = [
  { id: '1043', to: 'Saltmarsh Print', amount: 1260, date: '2026-12-29', status: 'Review' as 'Review' | 'Cleared' | 'Returned' | 'On its way', by: 'Theo Lindqvist' },
  { id: '1042', to: 'City of Portland', amount: 385, date: '2026-12-17', status: 'Cleared' as 'Review' | 'Cleared' | 'Returned' | 'On its way', by: 'Theo Lindqvist' },
  { id: '1041', to: 'Kiln Safety Board', amount: 210, date: '2026-12-09', status: 'On its way' as 'Review' | 'Cleared' | 'Returned' | 'On its way', by: 'Marcus Boyd' },
  { id: '1040', to: 'Unknown payee', amount: 2400, date: '2026-11-21', status: 'Returned' as 'Review' | 'Cleared' | 'Returned' | 'On its way', by: 'Not issued by you' },
];

// --- books ------------------------------------------------------------------
export type Ledger = { code: string; name: string; type: 'Assets' | 'Liabilities' | 'Equity' | 'Revenue' | 'Expenses'; group: string };
export const LEDGER: Ledger[] = [
  { code: '10100', name: 'Operating checking', type: 'Assets', group: 'Cash' },
  { code: '10200', name: 'Payroll checking', type: 'Assets', group: 'Cash' },
  { code: '10300', name: 'Tax reserve', type: 'Assets', group: 'Cash' },
  { code: '10400', name: 'Treasury', type: 'Assets', group: 'Cash' },
  { code: '12000', name: 'Accounts receivable', type: 'Assets', group: 'Current assets' },
  { code: '13000', name: 'Inventory', type: 'Assets', group: 'Current assets' },
  { code: '15000', name: 'Kilns and equipment', type: 'Assets', group: 'Long-term assets' },
  { code: '20000', name: 'Accounts payable', type: 'Liabilities', group: 'Current liabilities' },
  { code: '21000', name: 'Credit card', type: 'Liabilities', group: 'Current liabilities' },
  { code: '25000', name: 'Growth loan', type: 'Liabilities', group: 'Long-term liabilities' },
  { code: '30000', name: 'Owner contributions', type: 'Equity', group: 'Equity' },
  { code: '39000', name: 'Retained earnings', type: 'Equity', group: 'Equity' },
  { code: '40100', name: 'Product sales', type: 'Revenue', group: 'Revenue' },
  { code: '40200', name: 'Wholesale', type: 'Revenue', group: 'Revenue' },
  { code: '40300', name: 'Memberships', type: 'Revenue', group: 'Revenue' },
  { code: '49000', name: 'Interest earned', type: 'Revenue', group: 'Other income' },
  { code: '50100', name: 'Clay and glaze', type: 'Expenses', group: 'Cost of goods' },
  { code: '50200', name: 'Shipping', type: 'Expenses', group: 'Cost of goods' },
  { code: '60100', name: 'Payroll', type: 'Expenses', group: 'People' },
  { code: '60200', name: 'Payroll taxes', type: 'Expenses', group: 'People' },
  { code: '61000', name: 'Rent', type: 'Expenses', group: 'Running costs' },
  { code: '61100', name: 'Utilities', type: 'Expenses', group: 'Running costs' },
  { code: '61200', name: 'Insurance', type: 'Expenses', group: 'Running costs' },
  { code: '61300', name: 'Software', type: 'Expenses', group: 'Running costs' },
  { code: '61400', name: 'Office', type: 'Expenses', group: 'Running costs' },
  { code: '62000', name: 'Advertising', type: 'Expenses', group: 'Running costs' },
  { code: '62100', name: 'Travel', type: 'Expenses', group: 'Running costs' },
  { code: '62200', name: 'Meals', type: 'Expenses', group: 'Running costs' },
  { code: '63000', name: 'Professional services', type: 'Expenses', group: 'Running costs' },
  { code: '64000', name: 'Equipment', type: 'Expenses', group: 'Running costs' },
  { code: '69900', name: 'Uncategorized', type: 'Expenses', group: 'Running costs' },
];
export const ledgerFor = (category: string) => LEDGER.find((l) => l.name === category);
export const cashLedger = (account: string) => LEDGER.find((l) => l.code === { operating: '10100', payroll: '10200', reserve: '10300', treasury: '10400' }[account])!;
export type JournalEntry = { id: string; date: string; memo: string; debit: string; credit: string; amount: number; by: string };
export const JOURNAL: JournalEntry[] = [
  { id: 'JE-118', date: '2026-12-31', memo: 'December depreciation, kilns', debit: 'Equipment', credit: 'Kilns and equipment', amount: 2150, by: 'Priya Nair' },
  { id: 'JE-117', date: '2026-12-30', memo: 'Clay used in the holiday run', debit: 'Clay and glaze', credit: 'Inventory', amount: 6840, by: 'Priya Nair' },
  { id: 'JE-116', date: '2026-12-15', memo: 'Prepaid insurance, one month', debit: 'Insurance', credit: 'Accounts payable', amount: 1060, by: 'Priya Nair' },
  { id: 'JE-115', date: '2026-11-30', memo: 'November depreciation, kilns', debit: 'Equipment', credit: 'Kilns and equipment', amount: 2150, by: 'Priya Nair' },
  { id: 'JE-114', date: '2026-11-30', memo: 'Wholesale credit for a broken crate', debit: 'Wholesale', credit: 'Accounts receivable', amount: 740, by: 'Tandem Accounting' },
];
export type Rule = { id: string; label: string; when: string[]; then: string; last: string };
export const RULES: Rule[] = [
  { id: 'u1', label: 'Pinecrest invoices', when: ['Name contains Pinecrest'], then: 'Clay and glaze', last: '2026-12-22' },
  { id: 'u2', label: 'Freight', when: ['Name contains Freight', 'Amount above $50'], then: 'Shipping', last: '2026-12-31' },
  { id: 'u3', label: 'Processor payouts', when: ['Name contains Parcel Payments', 'Money in'], then: 'Product sales', last: '2026-12-25' },
  { id: 'u4', label: 'Small cafe bills', when: ['Name contains Cafe', 'Amount below $300'], then: 'Meals', last: '2026-12-31' },
  { id: 'u5', label: 'Big card purchases', when: ['Paid by card', 'Amount above $2,500'], then: 'Equipment', last: '2026-12-30' },
];
export const TAGS = [
  { id: 'g1', name: 'Line', tags: ['Tableware', 'Hotel', 'Custom'], created: '2026-01-05' },
  { id: 'g2', name: 'Place', tags: ['Portland', 'Austin', 'Remote'], created: '2026-01-05' },
  { id: 'g3', name: 'Season', tags: ['Spring', 'Holiday'], created: '2026-08-12' },
];

// --- payroll ----------------------------------------------------------------
export type PayRun = { id: string; start: string; end: string; payday: string; status: 'Autopay' | 'Draft' | 'Paid'; kind: 'Regular' | 'One time'; name: string };
export const PAY_RUNS: PayRun[] = [
  { id: '2027-01-29', start: '2027-01-16', end: '2027-01-31', payday: '2027-01-29', status: 'Autopay', kind: 'Regular', name: 'Twice a month' },
  { id: '2027-01-15', start: '2027-01-01', end: '2027-01-15', payday: '2027-01-15', status: 'Autopay', kind: 'Regular', name: 'Twice a month' },
  ...Array.from({ length: 12 }, (_, i) => 12 - i).flatMap((m) => { const mm = String(m).padStart(2, '0'); return [
    { id: `2026-${mm}-28`, start: `2026-${mm}-16`, end: `2026-${mm}-28`, payday: `2026-${mm}-28`, status: 'Paid' as const, kind: 'Regular' as const, name: 'Twice a month' },
    { id: `2026-${mm}-15`, start: `2026-${mm}-01`, end: `2026-${mm}-15`, payday: `2026-${mm}-15`, status: 'Paid' as const, kind: 'Regular' as const, name: 'Twice a month' },
  ]; }),
];
/** One person's pay for half a month. The tax shares are round sample numbers, not a real calculation. */
export function payFor(p: Person) {
  const gross = p.per === 'year' ? cents(p.pay / 24) : p.pay * (p.id === 'wren' ? 40 : 12);
  const tax = p.kind === 'Employee' ? cents(gross * 0.22) : 0, benefits = p.kind === 'Employee' ? 118.5 : 0;
  return { gross, tax, benefits, net: cents(gross - tax - benefits), employerTax: p.kind === 'Employee' ? cents(gross * 0.0765) : 0 };
}

// --- things to do -----------------------------------------------------------
export type Task = { id: string; title: string; detail: string; kind: 'Bill' | 'Card' | 'Expense' | 'Receipt' | 'Payment' | 'Team' | 'Payroll'; due: string; amount?: number; who: string; go: string; ref?: string; done?: boolean; outcome?: string };
export const TASKS: Task[] = [
  { id: 't1', title: 'Approve a bill from Pinecrest Clay Supply', detail: 'Priya Nair added it on Dec 28. It pays from Operating.', kind: 'Bill', due: '2027-01-02', amount: 18240.5, who: 'Priya Nair', go: 'payments/bills', ref: 'b1' },
  { id: 't2', title: 'Check a debit from an unknown sender', detail: 'QX HOLD 11 tried to take money from Operating. It is on hold until you decide.', kind: 'Payment', due: '2026-12-31', amount: 940, who: BANK, go: 'payments/debits', ref: 'a3' },
  { id: 't3', title: 'Review an expense from Wren Abbott', detail: 'Pyrometer probe, with a receipt.', kind: 'Expense', due: '2027-01-04', amount: 146.9, who: 'Wren Abbott', go: 'spend/reimbursements', ref: 'r1' },
  { id: 't4', title: 'Review an expense from Kofi Mensah', detail: 'Mileage, no receipt. Mileage does not need one.', kind: 'Expense', due: '2027-01-04', amount: 88.2, who: 'Kofi Mensah', go: 'spend/reimbursements', ref: 'r2' },
  { id: 't5', title: 'Approve a bill from Volt and Company Electric', detail: 'It is $312.00 more than last month.', kind: 'Bill', due: '2027-01-12', amount: 4188.32, who: 'Priya Nair', go: 'payments/bills', ref: 'b5' },
  { id: 't6', title: 'Raise the limit on Ads and email', detail: 'Ines Carvalho asks for $26,000 a month. The card is at 95% of $20,000.', kind: 'Card', due: '2027-01-03', amount: 26000, who: 'Ines Carvalho', go: 'cards', ref: 'c2' },
  { id: 't7', title: 'Add a receipt for Emberline Kilns', detail: 'Card payments above $75 need one.', kind: 'Receipt', due: '2027-01-06', amount: 2890, who: 'Marcus Boyd', go: 'transactions' },
  { id: 't8', title: 'Check the January 15 payroll', detail: 'Changes close on Jan 12 at 5 PM.', kind: 'Payroll', due: '2027-01-12', who: 'Payroll', go: 'payroll/runs/2027-01-15' },
];
