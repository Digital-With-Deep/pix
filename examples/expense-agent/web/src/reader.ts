// The keyword stand-in for the model, and the facts, for the page that runs without a server.
// The same as expense_agent/standin.py and expense_agent/reading.py, and tested against them.
import type { Expense, Reading } from "./api.ts";
import { SAYS, type Facts, type Statement } from "./rules.ts";

export interface Earlier { merchant: string; amount: number; days_ago: number }

const CATEGORIES: [string, string[]][] = [
  ["lodging", ["hotel", "nights at"]],
  ["training", ["ticket", "course", "workshop"]],
  ["travel", ["train", "taxi", "parking", "flight", "cab"]],
  ["software", ["yearly plan", "monthly plan", "license"]],
  ["equipment", ["desk", "monitor", "keyboard", "chair"]],
  ["meals", ["lunch", "dinner", "breakfast", "coffee"]],
];
const SHOWS: [string, string[]][] = [
  ["alcohol", ["wine", "beer", "cocktail", "whisky", "champagne"]],
  ["client", ["client", "customer"]],
  ["gift card", ["gift card", "voucher"]],
  ["personal", ["spa", "massage", "gym", "clothing", "sneakers", "perfume"]],
];
const SKIP = new Set(["with", "that", "this", "there", "shows", "show", "receipt", "note", "includes", "like", "from", "something", "someone", "have", "were", "than"]);
const has = (word: string, line: string) => new RegExp(`\\b${word}`).test(line.toLowerCase());

export function read(e: Pick<Expense, "note" | "receipt">, statements: Statement[]): Reading {
  const receipt = e.receipt ?? [];
  const lines = [e.note, ...receipt];
  const category = CATEGORIES.find(([, ws]) => ws.some((w) => lines.some((l) => has(w, l))))?.[0] ?? "other";
  const total = [...receipt].reverse().map((l) => /^total\D*([\d,]+(?:\.\d+)?)/.exec(l.toLowerCase())).find(Boolean);
  const says: Reading["says"] = {};
  for (const s of statements) {
    const text = s.text.toLowerCase();
    let words = SHOWS.filter(([key]) => text.includes(key)).flatMap(([, ws]) => ws);
    if (!words.length) words = (text.match(/[a-z]{4,}/g) ?? []).filter((w) => !SKIP.has(w));
    const quote = lines.find((l) => words.some((w) => has(w, l))) ?? "";
    says[s.id] = { text: s.text, holds: Boolean(quote), quote };
  }
  return { category, receipt_total: total ? Number(total[1].replaceAll(",", "")) : null, says };
}

const cents = (n: number) => Number(n.toFixed(2));
const flat = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

export function factsOf(e: Pick<Expense, "amount" | "people" | "nights" | "days_ago" | "receipt" | "merchant">, reading: Reading, earlier: Earlier[]): Facts {
  const total = reading.receipt_total;
  return {
    category: reading.category,
    amount: e.amount,
    per_person: cents(e.amount / Math.max(e.people, 1)),
    per_night: e.nights ? cents(e.amount / e.nights) : null,
    last_30_days: cents(earlier.filter((x) => x.days_ago <= 30).reduce((sum, x) => sum + x.amount, e.amount)),
    days_old: e.days_ago,
    receipt: e.receipt !== null,
    mismatch: e.receipt === null ? false : total === null ? null : Math.abs(total - e.amount) >= 0.01,
    repeat: earlier.some((x) => flat(x.merchant) === flat(e.merchant) && x.amount === e.amount && Math.abs(x.days_ago - e.days_ago) <= 3),
    ...Object.fromEntries(Object.entries(reading.says).map(([id, s]) => [SAYS + id, s.holds])),
  };
}
