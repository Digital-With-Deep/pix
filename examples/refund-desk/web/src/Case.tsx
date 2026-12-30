// One request that needs a person: an ApprovalCard when only the limit is in the way, and both sides when the records don't settle it.
import { ApprovalCard, Button, Card, Disclosure } from "@pix-ui/react";
import type { Act, Item } from "./desk.ts";
import { firstName, money } from "./words.ts";

const BECAUSE: Record<string, string> = {
  charged_twice: "who was charged twice",
  broken: "whose order arrived broken",
  late: "whose order came late",
  never_arrived: "whose order got lost",
  changed_mind: "who sent the order back",
};

interface Props { item: Item; onDecide: (act: Act, reason?: string) => void }

export function Case({ item, onDecide }: Props) {
  const name = firstName(item);
  const amount = money(item.amount ?? 0);

  if (item.kind === "refund" && !item.came_back)
    return (
      <div className="case">
        <ApprovalCard
          title={`Refund ${item.customer}, ${BECAUSE[item.problem ?? ""] ?? "who asked for one"}`}
          action={`${name} wrote: “${item.says}”`}
          agent="refund_agent"
          target={`Order ${item.order}`}
          reason={`${item.why} It waits for you because it is over the agent's ${money(item.limit ?? 0)} limit.`}
          evidence={item.evidence ?? []}
          changes={[{ field: "Refund", before: "$0.00", after: amount, editable: false }]}
          risk="low"
          approveLabel={`Refund ${amount}`}
          onApprove={() => onDecide("refund")}
          onReject={(reason) => onDecide("decline", reason)}
        />
        <Words item={item} />
      </div>
    );

  const safe: Act | undefined = item.kind === "doubt" ? "ask" : item.kind === "reply" ? "reply" : undefined;
  return (
    <Card
      headingLevel={3}
      title={item.came_back || !item.title ? `${item.customer}, order ${item.order}: ${amount}` : item.title}
      description={item.came_back ?? <>Order <code>{item.order}</code>, {amount}</>}
    >
      <dl className="sides">
        <div><dt className="claim">{name} says</dt><dd>“{item.says}”</dd></div>
        <div><dt className="record">The records say</dt><dd>{item.why}</dd></div>
      </dl>
      <div className="row">
        {safe && <Button variant="filled" onClick={() => onDecide(safe)}>{safe === "ask" ? item.ask_label : `Reply to ${name}`}</Button>}
        <Button variant="outline" onClick={() => onDecide("refund")}>{`Refund ${amount}`}</Button>
        <Button variant="ghost" onClick={() => onDecide("decline")}>Don't refund</Button>
      </div>
      <Words item={item} />
    </Card>
  );
}

const LABEL: Record<Act, string> = { ask: "If you ask", reply: "If you reply", refund: "If you refund", decline: "If you don't" };

/** The message each button sends. */
function Words({ item }: { item: Item }) {
  const acts = (["ask", "reply", "refund", "decline"] as const).filter((act) => item.messages?.[act]);
  return (
    <Disclosure variant="plain" title={`What ${firstName(item)} will read`}>
      <dl className="words">
        {acts.map((act) => <div key={act}><dt>{LABEL[act]}</dt><dd>{item.messages![act]}</dd></div>)}
      </dl>
    </Disclosure>
  );
}
