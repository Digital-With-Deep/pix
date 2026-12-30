// One request that needs a person: an ApprovalCard when only the limit is in the way, and both sides when the records don't settle it.
import { ApprovalCard, Button, Card, Disclosure } from "@pix-ui/react";
import { firstName, money } from "./agent.ts";
import type { Problem } from "./data.ts";
import { messageFor, type Act, type Item } from "./useDesk.ts";

const BECAUSE: Record<Problem, string> = {
  charged_twice: "who was charged twice",
  broken: "whose order arrived broken",
  late: "whose order came late",
  never_arrived: "whose order got lost",
  changed_mind: "who sent the order back",
};

interface Props { item: Item; limit: number; onDecide: (act: Act, reason?: string) => void }

export function Case({ item, limit, onDecide }: Props) {
  const { request: r, verdict: v, cameBack } = item;
  if (!v) return null;
  const name = firstName(r);
  const amount = money(r.amount);

  if (v.kind === "over_limit" && !cameBack)
    return (
      <div className="case">
        <ApprovalCard
          title={`Refund ${r.customer}, ${BECAUSE[r.problem]}`}
          action={`${name} wrote: “${r.says}”`}
          agent="refund-agent"
          target={`Order ${r.order}`}
          reason={`${v.why} It waits for you because it is over the agent's ${money(limit)} limit.`}
          evidence={v.evidence}
          changes={[{ field: "Refund", before: "$0.00", after: amount, editable: false }]}
          risk="low"
          approveLabel={`Refund ${amount}`}
          onApprove={() => onDecide("refund")}
          onReject={(reason) => onDecide("decline", reason)}
        />
        <Words item={item} acts={["refund", "decline"]} />
      </div>
    );

  const title = cameBack ? `${r.customer}, order ${r.order}: ${amount}` : v.kind === "doubt" ? v.title : r.customer;
  const records = v.kind === "doubt" ? v.records : v.why;
  return (
    <Card headingLevel={3} title={title} description={cameBack ?? <>Order <code>{r.order}</code>, {amount}</>}>
      <dl className="sides">
        <div><dt className="claim">{name} says</dt><dd>“{r.says}”</dd></div>
        <div><dt className="record">The records say</dt><dd>{records}</dd></div>
      </dl>
      <div className="row">
        {v.kind === "doubt" && <Button variant="filled" onClick={() => onDecide("ask")}>{v.ask.label}</Button>}
        {v.kind === "reply" && <Button variant="filled" onClick={() => onDecide("reply")}>{`Reply to ${name}`}</Button>}
        <Button variant="outline" onClick={() => onDecide("refund")}>{`Refund ${amount}`}</Button>
        <Button variant="ghost" onClick={() => onDecide("decline")}>Don't refund</Button>
      </div>
      <Words item={item} acts={v.kind === "doubt" ? ["ask", "refund", "decline"] : v.kind === "reply" ? ["reply", "refund", "decline"] : ["refund", "decline"]} />
    </Card>
  );
}

const LABEL: Record<Act, string> = { ask: "If you ask", reply: "If you reply", refund: "If you refund", decline: "If you don't" };

/** The message each button sends. */
function Words({ item, acts }: { item: Item; acts: Act[] }) {
  return (
    <Disclosure variant="plain" title={`What ${firstName(item.request)} will read`}>
      <dl className="words">
        {acts.map((act) => <div key={act}><dt>{LABEL[act]}</dt><dd>{messageFor(item, act)}</dd></div>)}
      </dl>
    </Disclosure>
  );
}
