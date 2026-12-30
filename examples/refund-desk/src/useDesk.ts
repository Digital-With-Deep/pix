// The desk's state: which requests wait, which one the agent is on, what needs a person and what is about to go out.
import { useCallback, useEffect, useRef, useState } from "react";
import { firstName, judge, money, send, work, type Step, type Verdict } from "./agent.ts";
import { RECORDS, REQUESTS, type RefundRequest } from "./data.ts";
import { sampleTools } from "./tools.ts";

/** Everything waits this long before it leaves, so that a person can stop it. */
export const HOLD_SECONDS = 30;

export type Act = "refund" | "reply" | "ask" | "decline";

export interface Item {
  request: RefundRequest;
  phase: "waiting" | "checking" | "needs_you" | "held" | "sending" | "done";
  verdict?: Verdict;
  act?: Act;
  by?: "agent" | "you";
  message?: string;
  note?: string;
  leavesAt?: number;
  /** Why it came back: someone stopped it, or it could not be sent. */
  cameBack?: string;
}

const fresh = (): Item[] => REQUESTS.map((request) => ({ request, phase: "waiting" }));

/** The words a customer gets for each act. */
export function messageFor(item: Item, act: Act): string {
  const { request: r, verdict: v } = item;
  const name = firstName(r);
  if (act === "refund") return `Hi ${name}, we have refunded ${money(r.amount)} to your card. Your bank may take a few days to show it.`;
  if (act === "decline") return `Hi ${name}, we can't refund this order. If you think we got that wrong, reply here and a person will look again.`;
  if (v?.kind === "reply") return v.message;
  return v?.kind === "doubt" ? v.ask.message : "";
}

/** How many of the sample requests the agent would settle alone at a limit. */
export const settledAlone = (limit: number) =>
  REQUESTS.filter((r) => ["refund", "reply"].includes(judge(r, RECORDS[r.order], limit).kind)).length;

export function useDesk() {
  const [items, setItems] = useState(fresh);
  const [running, setRunning] = useState(false);
  const [limit, setLimit] = useState(100);
  const [steps, setSteps] = useState<Step[]>([]);
  const [now, setNow] = useState(Date.now);
  const store = useRef(items);
  const limitNow = useRef(limit);
  const tools = useRef(sampleTools());
  const round = useRef(0);
  const lastPress = useRef(0);
  const last = useRef(Promise.resolve());
  limitNow.current = limit;

  const patch = useCallback((order: string, change: Partial<Item>) => {
    store.current = store.current.map((i) => (i.request.order === order ? { ...i, ...change } : i));
    setItems(store.current);
  }, []);

  const hold = useCallback((item: Item, act: Act, by: "agent" | "you", note?: string) => {
    setNow(Date.now());
    patch(item.request.order, { phase: "held", act, by, note, message: messageFor(item, act), leavesAt: Date.now() + HOLD_SECONDS * 1000, cameBack: undefined });
  }, [patch]);

  // The agent takes one request at a time until none wait or someone pauses it. It finishes the one it is on.
  useEffect(() => {
    if (!running) return;
    let on = true;
    const mine = round.current;
    const before = last.current;
    last.current = (async () => {
      await before; // after a quick pause and resume, let it finish the one it was on
      while (on) {
        const next = store.current.find((i) => i.phase === "waiting");
        if (!next) { setRunning(false); return; }
        const { order } = next.request;
        patch(order, { phase: "checking" });
        const job = work(next.request, tools.current, () => limitNow.current);
        let step = await job.next();
        const seen: Step[] = [];
        while (!step.done) {
          const at = seen.findIndex((s) => s.label === (step.value as Step).label);
          if (at < 0) seen.push(step.value); else seen[at] = step.value;
          if (round.current === mine) setSteps([...seen]);
          step = await job.next();
        }
        if (round.current !== mine) return;
        const item: Item = { ...next, verdict: step.value };
        patch(order, { verdict: step.value });
        if (step.value.kind === "refund" || step.value.kind === "reply") hold(item, step.value.kind, "agent", step.value.why);
        else patch(order, { phase: "needs_you" });
        setSteps([]);
      }
    })();
    return () => { on = false; };
  }, [running, patch, hold]);

  // Once a second: let go of what has waited long enough.
  const anyHeld = items.some((i) => i.phase === "held");
  useEffect(() => {
    if (!anyHeld) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      const mine = round.current;
      for (const item of store.current) {
        if (item.phase !== "held" || (item.leavesAt ?? 0) > Date.now()) continue;
        const { order, amount } = item.request;
        if (item.act !== "refund") { patch(order, { phase: "done" }); continue; }
        patch(order, { phase: "sending" });
        void send(order, amount, tools.current).then(({ sent, note }) => {
          if (round.current !== mine) return;
          if (sent) patch(order, { phase: "done", note: [item.note, note].filter(Boolean).join(" ") });
          else patch(order, { phase: "needs_you", cameBack: note });
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [anyHeld, patch]);

  /** A person's answer. A second press inside half a second is ignored, so it can't land on the next request. */
  function decide(order: string, act: Act, reason?: string) {
    if (Date.now() - lastPress.current < 500) return false;
    lastPress.current = Date.now();
    const item = store.current.find((i) => i.request.order === order);
    if (item?.phase !== "needs_you") return false;
    const asked = act === "ask" && item.verdict?.kind === "doubt" ? item.verdict.ask.done : undefined;
    hold(item, act, "you", asked ?? (reason ? `Your reason: ${reason}` : undefined));
    return true;
  }

  function stop(order: string) {
    const item = store.current.find((i) => i.request.order === order);
    if (item?.phase === "held") patch(order, { phase: "needs_you", cameBack: `You stopped this ${item.act === "refund" ? "refund" : "message"}. Nothing was sent.` });
  }

  function startOver() {
    round.current++;
    tools.current = sampleTools();
    store.current = fresh();
    setItems(store.current);
    setSteps([]);
    setRunning(false);
  }

  return { items, running, setRunning, limit, setLimit, steps, now, decide, stop, startOver };
}
