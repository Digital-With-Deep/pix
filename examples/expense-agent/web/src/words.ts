import type { Expense } from "./api.ts";
import { money, type Outcome } from "./rules.ts";

export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const firstName = (e: Pick<Expense, "person">) => e.person.split(" ")[0];
export const sum = (items: Expense[]) => money(Math.round(items.reduce((total, e) => total + e.amount, 0) * 100) / 100);
export const when = (days: number) => (days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`);
export const DECIDED: Record<Outcome, string> = { approve: "Approved", deny: "Denied", ask: "Waiting for an answer" };
export const WOULD: Record<Outcome, string> = { approve: "approved", deny: "denied", ask: "asks a person" };
