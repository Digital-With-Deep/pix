'use client';
// Which component draws which page. The list of pages, with titles and search words, is in routes.ts.
import * as React from 'react';
import * as money from './money';
import * as spend from './spend';
import * as pay from './payments';
import * as flow from './flows';
import * as team from './payroll';
import * as books from './books';
import * as set from './settings';

const BooksAsk = () => <money.Ask books />;
const TagGroups = () => <books.Tags groups />;
const PAGES: Record<string, React.ComponentType> = {
  '': money.Home, tasks: money.Tasks, ask: money.Ask, accounts: money.Accounts, treasury: money.Treasury, financing: money.Financing, transactions: money.Transactions, insights: money.Insights,
  cards: spend.Cards, 'cards/subscriptions': spend.Subscriptions, 'cards/credit': spend.CreditCard, spend: spend.TeamSpend, 'spend/budgets': spend.Budgets, 'spend/reimbursements': spend.Reimbursements, 'spend/policies': spend.Policies,
  'payments/bills': pay.Bills, 'payments/recipients': pay.Recipients, 'payments/taxes': pay.Taxes, 'payments/drawdowns': pay.Drawdowns, 'payments/debits': pay.Debits, 'payments/checks': pay.Checks,
  invoices: pay.Invoices, 'invoices/recurring': pay.Recurring, 'invoices/customers': pay.Customers, 'invoices/catalog': pay.Catalog, accounting: pay.Accounting,
  'move/send': flow.Send, 'move/transfer': flow.Transfer, 'move/deposit': flow.Deposit, 'move/request': flow.RequestMoney, 'move/card': flow.NewCard, 'move/payroll': flow.OneTimePayroll,
  payroll: team.PayrollHome, 'payroll/runs': team.PayRuns, 'payroll/reports': team.PayReports, 'payroll/benefits': team.Benefits, 'payroll/retirement': team.Retirement, 'payroll/injury': team.Injury, 'payroll/me': team.MyPay, 'payroll/my-benefits': team.MyBenefits,
  books: books.BooksHome, 'books/ask': BooksAsk, 'books/transactions': books.Categorize, 'books/invoices': books.ToCollect, 'books/customers': books.CustomerBalances, 'books/bills': books.ToPay, 'books/vendors': books.VendorBalances, 'books/payroll': books.PayrollEntries, 'books/journal': books.Journal,
  'books/balance-sheet': books.BalanceSheet, 'books/profit-and-loss': books.ProfitAndLoss, 'books/cash-flow': books.CashFlow, 'books/ledger': books.GeneralLedger, 'books/owed-to-you': books.OwedToYou, 'books/you-owe': books.YouOwe,
  'books/reconcile': books.Reconcile, 'books/chart': books.Chart, 'books/rules': books.Rules, 'books/accounts': books.BookAccounts, 'books/details': books.BookDetails, 'books/tags': books.Tags, 'books/tag-groups': TagGroups,
  settings: set.CompanyProfile, 'settings/plan': set.Plan, 'settings/documents': set.Documents, 'settings/categories': set.Categories, 'settings/integrations': set.Integrations, 'settings/pay-schedules': set.PaySchedules, 'settings/work-locations': set.WorkLocations, 'settings/tax-accounts': set.TaxAccounts, 'settings/signatory': set.Signatory,
  'settings/team': set.Team, 'settings/departments': set.Departments, 'settings/advisors': set.Advisors, 'settings/activity': set.Activity, 'settings/agents': set.Agents, 'settings/approvals': set.Approvals, 'settings/controls': set.Controls, 'settings/coverage': set.Coverage, 'settings/tokens': set.Tokens, 'settings/webhooks': set.Webhooks,
  'settings/profile': set.Profile, 'settings/notifications': set.Notifications, 'settings/security': set.Security, 'settings/perks': set.Perks, 'settings/referrals': set.Referrals,
};
export function BankPage({ path }: { path: string }) {
  const id = path.split('/').pop()!;
  if (path.startsWith('accounts/')) return <money.AccountPage id={id} />;
  if (path.startsWith('payroll/runs/')) return <team.PayRunPage id={id} />;
  const Page = PAGES[path];
  return Page ? <Page /> : null;
}
