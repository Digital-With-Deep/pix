// The agent: it looks things up, then follows the store's rules. No model and no key.
// To use a model, let it call the same tools and write the verdict, and keep `judge` as the check on what it may do alone.
import type { Records, RefundRequest } from "./data.ts";
import type { Tools } from "./tools.ts";

export type Verdict =
  /** Inside the rules and the limit: the agent refunds it. */
  | { kind: "refund"; why: string }
  /** Nothing to refund: the agent answers the customer. */
  | { kind: "reply"; why: string; message: string }
  /** Inside the rules, over the limit. */
  | { kind: "over_limit"; why: string; evidence: string[] }
  /** The records don't settle it. `ask` is what the agent would do first. */
  | { kind: "doubt"; title: string; records: string; ask: { label: string; done: string; message: string } };

export const money = (n: number) => `$${n.toFixed(2)}`;
export const firstName = (r: RefundRequest) => r.customer.split(" ")[0];

const RETURN_DAYS = 30;
const MANY_REFUNDS = 3;

/** The store's rules. The same request, records and limit always give the same verdict. */
export function judge(r: RefundRequest, rec: Records, limit: number): Verdict {
  const name = firstName(r);

  if (rec.refundedOn)
    return { kind: "reply", why: `Already refunded on ${rec.refundedOn}.`,
      message: `Hi ${name}, we refunded ${money(r.amount)} on ${rec.refundedOn}. Banks can take up to 10 days to show it.` };

  if (r.problem === "changed_mind" && (rec.deliveredDaysAgo ?? 0) > RETURN_DAYS)
    return { kind: "reply", why: `Delivered ${rec.deliveredDaysAgo} days ago, and returns close after ${RETURN_DAYS}. Offered store credit.`,
      message: `Hi ${name}, returns close after ${RETURN_DAYS} days, so we can't refund this one. We can give you ${money(r.amount)} in store credit if you send it back.` };

  if (r.problem === "never_arrived" && rec.courier === "delivered")
    return { kind: "doubt", title: `${name} says it never arrived, but the courier says it did`,
      records: rec.doorPhoto ? `Marked as delivered, with a photo at the door (${rec.doorPhoto}).` : "Marked as delivered, with no photo.",
      ask: { label: "Ask the courier to check", done: "The courier has 2 working days to answer.",
        message: `Hi ${name}, the courier marked your parcel as delivered. We have asked them to check where they left it, and will write again within 2 working days.` } };

  if (rec.earlierRefunds >= MANY_REFUNDS)
    return { kind: "doubt", title: `This would be refund number ${rec.earlierRefunds + 1} for ${name} in 60 days`,
      records: `${rec.earlierRefunds} refunds in 60 days.${r.problem === "broken" && !rec.damagePhoto ? " No photo of the damage yet." : ""}`,
      ask: { label: `Ask ${name} for a photo`, done: `Waiting for a photo from ${name}.`,
        message: `Hi ${name}, sorry about that. Could you send us a photo of the damage? We can sort out the refund as soon as we have it.` } };

  const fact = checkFact(r, rec);
  if (!fact)
    return { kind: "doubt", title: `Nothing on file backs up what ${name} says`, records: "The order looks normal.",
      ask: { label: `Ask ${name} for details`, done: `Waiting for an answer from ${name}.`, message: `Hi ${name}, could you tell us a bit more about what went wrong?` } };

  if (r.amount > limit) return { kind: "over_limit", why: fact, evidence: rec.payments };
  return { kind: "refund", why: fact };
}

/** The one fact in the records that supports the request, or nothing. */
function checkFact(r: RefundRequest, rec: Records): string | undefined {
  switch (r.problem) {
    case "charged_twice": return rec.payments.length > 1 ? "The payment records show two charges for one order." : undefined;
    case "broken": return rec.damagePhoto ? "The customer sent a photo of the damage." : undefined;
    case "late": return rec.courier === "late" ? "The courier confirms that it was late. This refunds the delivery fee." : undefined;
    case "never_arrived": return rec.courier === "lost" ? "The courier lists the parcel as lost." : undefined;
    case "changed_mind": return rec.returned ? `Returned within ${RETURN_DAYS} days, and it is back in the warehouse.` : undefined;
  }
}

export interface Step { label: string; detail?: string }

/** Work through one request. Yields each step as it starts, then again with what it found. Returns the verdict. */
export async function* work(r: RefundRequest, tools: Tools, limit: () => number): AsyncGenerator<Step, Verdict> {
  yield { label: "Read the order and its payments" };
  const order = await tools.readOrder(r.order);
  yield { label: "Read the order and its payments", detail: order.refundedOn ? `refunded on ${order.refundedOn}` : `${order.payments.length} ${order.payments.length === 1 ? "charge" : "charges"}` };

  yield { label: "Ask the courier" };
  const courier = await tools.readCourier(r.order);
  yield { label: "Ask the courier", detail: courier.courier };

  yield { label: "Count earlier refunds" };
  const history = await tools.readRefundHistory(r.order);
  yield { label: "Count earlier refunds", detail: `${history.earlierRefunds} in 60 days` };

  return judge(r, { ...order, ...courier, ...history }, limit());
}

/** Send a refund. When the provider goes quiet, look before trying again, so that nobody is paid twice. */
export async function send(order: string, amount: number, tools: Tools): Promise<{ sent: boolean; note?: string }> {
  for (const first of [true, false]) {
    if ((await tools.refund(order, amount)) === "sent")
      return first ? { sent: true } : { sent: true, note: "The first try got no answer. The agent checked that nothing had gone out, then sent it once." };
    if (await tools.findRefund(order)) return { sent: true, note: "The payment provider didn't answer, so the agent checked: it had gone out." };
  }
  return { sent: false, note: "The payment provider isn't answering. The agent checked, and nothing has gone out." };
}
