import type { Item } from "./desk.ts";

export const money = (n: number) => `$${n.toFixed(2)}`;
export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
export const firstName = (i: Item) => i.customer.split(" ")[0];
export const sum = (items: Item[]) => money(items.reduce((total, i) => total + (i.amount ?? 0), 0));
