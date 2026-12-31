// Every page of the demo, once: the sidebar, the search, the pins and the static export all read this list.
import { ACCOUNTS, PAY_RUNS, type Role } from './data';

export const BASE = '/demo/bank';
export type Area = 'banking' | 'payroll' | 'books' | 'settings';
export type RouteDef = { path: string; title: string; area: Area; group?: string; icon?: string; words?: string; hidden?: boolean; everyone?: boolean; full?: boolean };

const area = (a: Area, groups: Record<string, [path: string, title: string, icon: string, words?: string, more?: Partial<RouteDef>][]>): RouteDef[] =>
  Object.entries(groups).flatMap(([group, list]) => list.map(([path, title, icon, words, more]) => ({ path, title, icon, words, area: a, group, ...more })));

export const ROUTES: RouteDef[] = [
  ...area('banking', {
    '': [['', 'Home', 'house', 'overview balance', { everyone: true }], ['tasks', 'To do', 'list-checks', 'approvals review', { everyone: true }], ['ask', 'Ask', 'sparkles', 'assistant ai question', { everyone: true }]],
    Money: [
      ['accounts', 'Accounts', 'landmark', 'checking savings balance'], ['treasury', 'Treasury', 'piggy-bank', 'yield funds'], ['financing', 'Financing', 'hand-coins', 'loan credit line notes'],
      ['transactions', 'Transactions', 'arrow-left-right', 'payments activity receipts'], ['insights', 'Insights', 'chart-column', 'cash flow charts'],
    ],
    'Cards and spending': [
      ['cards', 'Cards', 'credit-card', 'virtual physical freeze limit', { everyone: true }], ['cards/subscriptions', 'Subscriptions', 'repeat', 'recurring software'], ['cards/credit', 'Credit card', 'wallet', 'statement autopay cash back'],
      ['spend', 'Team spending', 'users', 'members'], ['spend/budgets', 'Budgets', 'chart-pie', 'limit'], ['spend/reimbursements', 'Reimbursements', 'receipt', 'expenses mileage', { everyone: true }], ['spend/policies', 'Policies', 'shield-check', 'rules receipts'],
    ],
    Payments: [
      ['payments/bills', 'Bills', 'file-text', 'pay vendor invoice approve'], ['payments/recipients', 'Recipients', 'user-round', 'vendors payees'], ['payments/taxes', 'Contractor taxes', 'percent', '1099 w-9 forms'],
      ['payments/drawdowns', 'Drawdowns', 'arrow-down-to-line', 'wire pull'], ['payments/debits', 'Debit approvals', 'shield', 'ach block unknown'], ['payments/checks', 'Checks', 'square-pen', 'checkbook'],
    ],
    Invoicing: [['invoices', 'Invoices', 'receipt-text', 'get paid customers'], ['invoices/recurring', 'Recurring invoices', 'repeat', 'series'], ['invoices/customers', 'Customers', 'store', 'clients'], ['invoices/catalog', 'Catalog', 'package', 'products prices']],
    More: [['accounting', 'Accounting', 'calculator', 'sync export books']],
  }),
  ...area('payroll', {
    '': [['payroll', 'Payroll home', 'house', 'payday autopay'], ['payroll/runs', 'Pay runs', 'calendar-check', 'payday past'], ['payroll/reports', 'Reports', 'chart-column', 'journal tax summary']],
    Benefits: [['payroll/benefits', 'Health benefits', 'heart', 'medical enrollment'], ['payroll/retirement', 'Retirement plan', 'piggy-bank', '401k match'], ['payroll/injury', 'Injury cover', 'shield', 'workers compensation']],
    'Just you': [['payroll/me', 'My pay', 'wallet', 'payslip salary tax', { everyone: true }], ['payroll/my-benefits', 'My benefits', 'heart-handshake', 'plan', { everyone: true }]],
  }),
  ...area('books', {
    '': [['books', 'Books home', 'house', 'cash expenses revenue'], ['books/ask', 'Ask the books', 'sparkles', 'assistant ai']],
    Records: [
      ['books/transactions', 'Categorize', 'list-checks', 'ledger transactions review'], ['books/invoices', 'Invoices to collect', 'receipt-text', 'receivable'], ['books/customers', 'Customer balances', 'store', 'receivable'],
      ['books/bills', 'Bills to pay', 'file-text', 'payable'], ['books/vendors', 'Vendor balances', 'truck', 'payable'], ['books/payroll', 'Payroll entries', 'calendar-check', 'matched'], ['books/journal', 'Journal entries', 'square-pen', 'debit credit'],
    ],
    Reports: [
      ['books/balance-sheet', 'Balance sheet', 'scale', 'assets liabilities equity'], ['books/profit-and-loss', 'Profit and loss', 'trending-up', 'income statement'], ['books/cash-flow', 'Cash flow', 'arrow-left-right', 'movement'],
      ['books/ledger', 'General ledger', 'book-open', 'entries'], ['books/owed-to-you', 'Owed to you', 'arrow-down-to-line', 'receivable aging ar'], ['books/you-owe', 'What you owe', 'arrow-up-from-line', 'payable aging ap'],
    ],
    'Set up': [
      ['books/reconcile', 'Reconcile', 'check-check', 'match statement'], ['books/chart', 'Chart of accounts', 'list-tree', 'ledger accounts'], ['books/rules', 'Rules', 'sliders-horizontal', 'automatic category'], ['books/accounts', 'Connected accounts', 'plug', 'sync'],
      ['books/details', 'Books details', 'book', 'basis close date'], ['books/tags', 'Tags', 'tag', 'labels'], ['books/tag-groups', 'Tag groups', 'tags', 'labels'],
    ],
  }),
  ...area('settings', {
    Company: [
      ['settings', 'Company profile', 'building', 'address legal name'], ['settings/plan', 'Plan and billing', 'gauge', 'price seats'], ['settings/documents', 'Documents', 'file-text', 'statements letters tax'],
      ['settings/categories', 'Categories', 'tag', 'expense'], ['settings/integrations', 'Integrations', 'plug', 'apps connect'],
    ],
    Payroll: [['settings/pay-schedules', 'Pay schedules', 'calendar', 'payday'], ['settings/work-locations', 'Work locations', 'map-pin', 'states'], ['settings/tax-accounts', 'Tax accounts', 'landmark', 'state agency'], ['settings/signatory', 'Signatory', 'square-pen', 'signs filings']],
    People: [['settings/team', 'Team', 'users', 'invite roles'], ['settings/departments', 'Departments', 'layout-list', 'groups'], ['settings/advisors', 'Advisors', 'handshake', 'accountant access']],
    'Security and controls': [
      ['settings/activity', 'Activity log', 'logs', 'history who did what'], ['settings/agents', 'Agents', 'bot', 'ai limits'], ['settings/approvals', 'Approval rules', 'check-check', 'dual admin limits'], ['settings/controls', 'Money controls', 'shield-check', 'debits wires'], ['settings/coverage', 'Deposit coverage', 'lock', 'insured'],
    ],
    Developers: [['settings/tokens', 'API tokens', 'key', 'secret'], ['settings/webhooks', 'Webhooks', 'webhook', 'events deliveries']],
    You: [['settings/profile', 'Your profile', 'user-round', 'name photo', { everyone: true }], ['settings/notifications', 'Notifications', 'bell', 'email push', { everyone: true }], ['settings/security', 'Sign-in and devices', 'smartphone', 'passkey sessions', { everyone: true }]],
    Extras: [['settings/perks', 'Perks', 'gift', 'discounts'], ['settings/referrals', 'Referrals', 'heart-handshake', 'invite friends']],
  }),
  // Pages with no row in the sidebar: one account, one pay run, and the forms that fill the screen.
  ...ACCOUNTS.filter((a) => a.id !== 'treasury').map((a): RouteDef => ({ path: `accounts/${a.id}`, title: a.name, area: 'banking', words: 'account details routing', hidden: true })),
  ...PAY_RUNS.map((r): RouteDef => ({ path: `payroll/runs/${r.id}`, title: `Pay run ${r.id}`, area: 'payroll', hidden: true })),
  { path: 'move/send', title: 'Send money', area: 'banking', words: 'pay wire ach', hidden: true, full: true },
  { path: 'move/transfer', title: 'Transfer between accounts', area: 'banking', words: 'move', hidden: true, full: true },
  { path: 'move/deposit', title: 'Add money', area: 'banking', words: 'deposit check wire', hidden: true, full: true },
  { path: 'move/request', title: 'Request money', area: 'banking', words: 'new invoice payment link', hidden: true, full: true },
  { path: 'move/card', title: 'Create a card', area: 'banking', words: 'new virtual', hidden: true, full: true },
  { path: 'move/payroll', title: 'One-time payroll', area: 'payroll', words: 'bonus off-cycle', hidden: true, full: true },
];
export const AREAS: Record<Area, { title: string; first: string; icon: string }> = {
  banking: { title: 'Banking', first: '', icon: 'landmark' },
  payroll: { title: 'Payroll', first: 'payroll', icon: 'users' },
  books: { title: 'Books', first: 'books', icon: 'book-open' },
  settings: { title: 'Settings', first: 'settings', icon: 'settings' },
};
export const href = (path: string) => `${BASE}/${path ? `${path}/` : ''}`;
export const routeOf = (path: string) => ROUTES.find((r) => r.path === path);
/** Employees see their own things; bookkeepers and admins see every page. */
export const allowed = (r: RouteDef, role: Role) => role !== 'Employee' || !!r.everyone;
