// The page without a server: it plays back what the agent found, recorded by refund_desk/record.py.
// `npm run build:demo` uses this one. The rules and the agent live only in Python.
import type { Act, Backend, Item } from "./desk.ts";
import recording from "./recording.json";

const STEP_MS = 400;
const HOLD_SECONDS = 30;
const now = () => Date.now() / 1000;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function demo(): Backend {
  const fresh = (): Item[] => recording.map(({ order, customer, says }) => ({ order, customer, says, phase: "waiting", steps: [] }));
  let items = fresh();
  let running = false;
  let limit = 100;
  let busy = Promise.resolve();
  const find = (order: string) => items.find((i) => i.order === order)!;

  function hold(item: Item, act: Act, by: string, note: string) {
    Object.assign(item, { phase: "held", act, by, note, leaves_at: now() + HOLD_SECONDS, came_back: null });
    const leaves = item.leaves_at;
    setTimeout(() => {
      if (item.phase !== "held" || item.leaves_at !== leaves) return;
      const recorded = recording.find((r) => r.order === item.order)!;
      item.phase = "done";
      if (act === "refund" && by === "agent") item.note = recorded.sent_note;
    }, HOLD_SECONDS * 1000);
  }

  async function work() {
    for (let item = items.find((i) => i.phase === "waiting"); running && item; item = items.find((i) => i.phase === "waiting")) {
      const { steps, problem, finding } = recording.find((r) => r.order === item!.order)!;
      item.phase = "checking";
      for (const step of steps) { await wait(STEP_MS); item.steps = [...item.steps, step]; }
      await wait(STEP_MS);
      Object.assign(item, finding, { problem, limit });
      const alone = item.kind === "reply" || (item.kind === "refund" && item.amount! <= limit);
      if (alone) hold(item, item.kind as Act, "agent", item.why!);
      else item.phase = "needs_you";
    }
  }

  return {
    async read() {
      return { me: "you", now: now(), hold_seconds: HOLD_SECONDS, model: "recording", running, limit, items: items.map((i) => ({ ...i })) };
    },
    async start() { running = true; busy = busy.then(work); },
    async pause() { running = false; },
    async setLimit(value) { limit = value; },
    async decide(order, act, reason) {
      const item = find(order);
      if (item.phase !== "needs_you") return false;
      const done = recording.find((r) => r.order === order)!.finding.ask_done;
      hold(item, act, "you", act === "ask" ? done : reason ? `Your reason: ${reason}` : "");
      return true;
    },
    async stop(order) {
      const item = find(order);
      if (item.phase !== "held") return false;
      Object.assign(item, { phase: "needs_you", came_back: `You stopped this ${item.act === "refund" ? "refund" : "message"}. Nothing was sent.` });
      return true;
    },
    async startOver() { running = false; items = fresh(); },
  };
}
