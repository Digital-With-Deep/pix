// The agent's tools. These read the sample data after a short wait. Replace each body with a call to your own systems.
import { RECORDS, type Records } from "./data.ts";

export interface Tools {
  readOrder(order: string): Promise<Pick<Records, "payments" | "refundedOn" | "returned" | "damagePhoto">>;
  readCourier(order: string): Promise<Pick<Records, "courier" | "deliveredDaysAgo" | "doorPhoto">>;
  readRefundHistory(order: string): Promise<Pick<Records, "earlierRefunds">>;
  /** Resolves to "no answer" when the payment provider did not reply, which is not the same as a failure. */
  refund(order: string, amount: number): Promise<"sent" | "no answer">;
  /** Whether a refund for this order exists at the payment provider. */
  findRefund(order: string): Promise<boolean>;
}

export function sampleTools(delay = 420): Tools {
  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, delay));
  const tries = new Map<string, number>();
  return {
    async readOrder(order) { await wait(); return RECORDS[order]; },
    async readCourier(order) { await wait(); return RECORDS[order]; },
    async readRefundHistory(order) { await wait(); return RECORDS[order]; },
    async refund(order) {
      await wait();
      const n = (tries.get(order) ?? 0) + 1;
      tries.set(order, n);
      return order === "88228" && n === 1 ? "no answer" : "sent"; // the provider goes quiet once
    },
    async findRefund(order) { await wait(); return order !== "88228"; },
  };
}
