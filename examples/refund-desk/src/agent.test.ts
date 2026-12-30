import assert from "node:assert/strict";
import { test } from "node:test";
import { judge, send, work, type Verdict } from "./agent.ts";
import { RECORDS, REQUESTS, type RefundRequest } from "./data.ts";
import { sampleTools, type Tools } from "./tools.ts";

const find = (order: string) => REQUESTS.find((r) => r.order === order)!;
const verdict = (order: string, limit = 100) => judge(find(order), RECORDS[order], limit);
const count = (limit: number, kind: Verdict["kind"]) => REQUESTS.filter((r) => verdict(r.order, limit).kind === kind).length;

test("at a $100 limit the agent handles nine and brings three", () => {
  assert.deepEqual([count(100, "refund"), count(100, "reply"), count(100, "over_limit"), count(100, "doubt")], [7, 2, 1, 2]);
});

test("a higher limit never lets a doubtful refund through", () => {
  assert.equal(count(1_000_000, "doubt"), 2);
  assert.equal(count(1_000_000, "over_limit"), 0);
});

test("at $0 every refund waits for a person", () => {
  assert.equal(count(0, "refund"), 0);
});

test("the limit itself is allowed, a cent more is not", () => {
  assert.equal(verdict("88213", 184).kind, "refund");
  assert.equal(verdict("88213", 183.99).kind, "over_limit");
});

test("a claim with nothing on file to support it is a doubt, not a refund", () => {
  const claim: RefundRequest = { ...find("88201"), problem: "charged_twice" };
  assert.equal(judge(claim, RECORDS["88201"], 100).kind, "doubt");
});

test("working through a request ends in the same verdict as the rules", async () => {
  const run = work(find("88210"), sampleTools(0), () => 100);
  const steps: string[] = [];
  let next = await run.next();
  while (!next.done) { steps.push(next.value.label); next = await run.next(); }
  assert.equal(new Set(steps).size, 3);
  assert.deepEqual(next.value, verdict("88210"));
});

test("a refund with no answer is looked up before it is sent again", async () => {
  const calls: string[] = [];
  const tools = (answers: ("sent" | "no answer")[], exists: boolean): Tools => ({
    ...sampleTools(0),
    async refund() { calls.push("refund"); return answers.shift()!; },
    async findRefund() { calls.push("look"); return exists; },
  });
  assert.equal((await send("1", 10, tools(["no answer", "sent"], false))).sent, true);
  assert.deepEqual(calls.splice(0), ["refund", "look", "refund"]);
  assert.equal((await send("1", 10, tools(["no answer"], true))).sent, true);
  assert.deepEqual(calls.splice(0), ["refund", "look"]);
  assert.equal((await send("1", 10, tools(["no answer", "no answer"], false))).sent, false);
  assert.deepEqual(calls, ["refund", "look", "refund", "look"]);
});
