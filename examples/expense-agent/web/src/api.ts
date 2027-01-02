// What the page and the server say to each other. The server's side is expense_agent/server.py.
import type { Decision, Facts, Outcome, Policies } from "./rules.ts";

export type Act = Outcome;

export interface Reading {
  category: string | null;
  receipt_total: number | null;
  says: Record<string, { text: string; holds: boolean | null; quote: string }>;
}

export interface Expense {
  id: string;
  person: string;
  merchant: string;
  amount: number;
  people: number;
  nights: number | null;
  days_ago: number;
  note: string;
  receipt: string[] | null;
  phase: "waiting" | "reviewing" | "needs_you" | "held" | "sending" | "done";
  steps: { label: string; detail: string }[];
  /** Empty until the agent has read it. */
  reading?: Reading | null;
  facts?: Facts | null;
  decision?: Decision | null;
  /** The version of the policies that decided. */
  version?: number | null;
  /** The words the employee gets for each act. */
  messages?: Record<Act, string> | null;
  act?: Act | null;
  /** "agent", or the person who answered. */
  by?: string | null;
  remark?: string | null;
  leaves_at?: number | null;
  /** Why it came back: someone stopped it, or it could not be paid. */
  came_back?: string | null;
}

export interface DeskState {
  me: string;
  may_edit: boolean;
  /** The server's clock, in seconds. Countdowns go by this one. */
  now: number;
  hold_seconds: number;
  model: string;
  running: boolean;
  /** The version of the policies in use. */
  version: number;
  expenses: Expense[];
}

export interface Version { version: number; policies: Policies; by: string; at: number; what: string }

/** What a new set of policies would decide about the expenses that the agent has read. */
export interface Trial {
  read: number;
  moved: { id: string; person: string; merchant: string; amount: number; before: Outcome; after: Outcome; why: string }[];
  /** These need another reading, because a policy asks for something new. */
  unread: string[];
  warnings: string[];
}

export interface NewExpense { merchant: string; amount: number; people: number; nights: number | null; bought: string; note: string; receipt: string }

export interface Backend {
  read(): Promise<DeskState>;
  start(): Promise<unknown>;
  pause(): Promise<unknown>;
  submit(expense: NewExpense): Promise<{ id: string }>;
  /** These three are false when someone else was first. */
  answer(id: string, act: Act, reason?: string): Promise<boolean>;
  stop(id: string): Promise<boolean>;
  lookAgain(id: string): Promise<boolean>;
  startOver(): Promise<boolean>;
  versions(): Promise<Version[]>;
  tryOut(policies: Policies): Promise<Trial>;
  publish(base: number, policies: Policies): Promise<boolean>;
}

/** Someone else was first, or it is too late. */
class Late extends Error {}

async function call<T>(path: string, body?: unknown, method = "POST"): Promise<T> {
  const answer = await fetch(`api/${path}`, {
    method,
    headers: { "Content-Type": "application/json", "X-Expense-Agent": "1" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (answer.status === 409) throw new Late();
  if (!answer.ok) {
    const { detail } = await answer.json().catch(() => ({ detail: "" }));
    throw new Error(typeof detail === "string" ? detail : detail?.[0]?.msg?.replace("Value error, ", "") ?? "");
  }
  return answer.json();
}
const counted = (path: string, body?: unknown) =>
  call(path, body).then(() => true, (error) => { if (error instanceof Late) return false; throw error; });

export const server: Backend = {
  read: () => call("desk", undefined, "GET"),
  start: () => call("start"),
  pause: () => call("pause"),
  submit: (expense) => call("expenses", expense),
  answer: (id, act, reason = "") => counted(`expenses/${id}/answer`, { act, reason }),
  stop: (id) => counted(`expenses/${id}/stop`),
  lookAgain: (id) => counted(`expenses/${id}/look-again`),
  startOver: () => counted("start-over"),
  versions: () => call("policies", undefined, "GET"),
  tryOut: (policies) => call("policies/try", policies),
  publish: (base, policies) => counted("policies", { base, policies }),
};
