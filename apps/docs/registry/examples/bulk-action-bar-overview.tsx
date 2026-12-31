import * as React from "react";
import { Amount, BulkActionBar, DataTable } from "@pix-ui/react";

const start = [
  { id: "1", what: "Pyrometer probe", who: "Wren Abbott", amount: 146.9 },
  { id: "2", what: "Mileage to the winter shoot", who: "Kofi Mensah", amount: 88.2 },
  { id: "3", what: "Trade show lunch", who: "Ines Carvalho", amount: 212.45 },
];

export default function Example() {
  const [rows, setRows] = React.useState(start);
  const [picked, setPicked] = React.useState<string[]>(["1", "3"]);
  const chosen = rows.filter((r) => picked.includes(r.id));
  const done = () => { setRows(rows.filter((r) => !picked.includes(r.id))); setPicked([]); };
  return (
    <div style={{ width: "100%", display: "grid", gap: 12 }}>
      <DataTable searchable={false} selectable selected={picked} onSelectedChange={setPicked} rowLabel={(r) => r.what} rows={rows} emptyMessage="Nothing left to review." columns={[
        { key: "what", label: "Expense", strong: true }, { key: "who", label: "Person", hideBelow: 480 },
        { key: "amount", label: "Amount", align: "right", render: (r) => <Amount value={r.amount} /> },
      ]} />
      <BulkActionBar count={chosen.length} noun="expense" detail={<Amount value={chosen.reduce((n, r) => n + r.amount, 0)} />} onClear={() => setPicked([])}
        actions={[{ label: "Decline", onSelect: done }, { label: "Approve", variant: "primary", onSelect: done }]} />
    </div>
  );
}
