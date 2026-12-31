import * as React from "react";
import { Amount, DataTable } from "@pix-ui/react";

const rows = [
  { id: "1", what: "Slateline Freight", month: "December", amount: -4820.18 },
  { id: "2", what: "Osprey Hotels", month: "December", amount: 41300 },
  { id: "3", what: "Pinecrest Clay Supply", month: "December", amount: -16210.4 },
  { id: "4", what: "Dockside Studios", month: "November", amount: -14500 },
  { id: "5", what: "Copperline Cafes", month: "November", amount: 22980 },
];
const sum = (list: typeof rows) => list.reduce((n, r) => n + r.amount, 0);

export default function Example() {
  const [picked, setPicked] = React.useState<string[]>(["1"]);
  return (
    <DataTable searchable={false} rows={rows} rowLabel={(r) => r.what} selectable selected={picked} onSelectedChange={setPicked}
      groupBy="month" renderGroup={(month, list) => <span style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>{month}<Amount value={sum(list)} /></span>}
      footer={(c, list) => (c.key === "what" ? "Net" : c.key === "amount" ? <Amount value={sum(list)} /> : null)}
      columns={[{ key: "what", label: "To or from", strong: true }, { key: "amount", label: "Amount", align: "right", numeric: true, sortable: true, render: (r) => <Amount value={r.amount} tone="auto" /> }]} />
  );
}
