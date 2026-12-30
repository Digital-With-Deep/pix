// What the page and the server say to each other. The server's side is refund_desk/server.py.

export type Act = "refund" | "reply" | "ask" | "decline";

export interface Item {
  order: string;
  customer: string;
  says: string;
  phase: "waiting" | "checking" | "needs_you" | "held" | "sending" | "done";
  steps: { label: string; detail: string }[];
  problem?: string | null;
  /** What the records say. Empty until the agent has checked the request. */
  kind?: "refund" | "reply" | "doubt" | null;
  amount?: number | null;
  why?: string | null;
  title?: string | null;
  ask_label?: string | null;
  evidence?: string[] | null;
  /** The words the customer gets for each act a person can pick. */
  messages?: Partial<Record<Act, string>> | null;
  /** The limit when the agent checked it. */
  limit?: number | null;
  act?: Act | null;
  /** "agent", or the person who answered. */
  by?: string | null;
  note?: string | null;
  leaves_at?: number | null;
  /** Why it came back: someone stopped it, or it could not be sent. */
  came_back?: string | null;
}

export interface DeskState {
  me: string;
  /** The server's clock, in seconds. Countdowns go by this one. */
  now: number;
  hold_seconds: number;
  model: string;
  running: boolean;
  limit: number;
  items: Item[];
}

export interface Backend {
  read(): Promise<DeskState>;
  start(): Promise<void>;
  pause(): Promise<void>;
  setLimit(limit: number): Promise<void>;
  /** False when the request no longer waits for an answer. */
  decide(order: string, act: Act, reason?: string): Promise<boolean>;
  stop(order: string): Promise<boolean>;
  startOver(): Promise<void>;
}

async function post(path: string, body?: unknown): Promise<boolean> {
  const answer = await fetch(`api/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Refund-Desk": "1" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (answer.status === 409) return false; // someone else was first
  if (!answer.ok) throw new Error(`The desk answered ${answer.status}`);
  return true;
}

export const server: Backend = {
  async read() {
    const answer = await fetch("api/desk");
    if (!answer.ok) throw new Error(`The desk answered ${answer.status}`);
    return answer.json();
  },
  async start() { await post("start"); },
  async pause() { await post("pause"); },
  async setLimit(limit) { await post("limit", { limit }); },
  decide: (order, act, reason = "") => post(`requests/${order}/decide`, { act, reason }),
  stop: (order) => post(`requests/${order}/stop`),
  async startOver() { await post("start-over"); },
};
