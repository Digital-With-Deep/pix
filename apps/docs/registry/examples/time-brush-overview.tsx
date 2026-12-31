import * as React from "react";
import { TimeBrush } from "@pix-ui/react";

const spent = [161, 158, 172, 180, 169, 176, 188, 181, 194, 187, 191, 194];
const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Example() {
  const [range, setRange] = React.useState<[number, number]>([6, 11]);
  const total = spent.slice(range[0], range[1] + 1).reduce((a, b) => a + b, 0);
  return (
    <div style={{ width: "100%", maxWidth: 620 }}>
      <p style={{ margin: "0 0 12px", fontWeight: 600, fontSize: 14 }}>${total.toLocaleString("en-US")}K spent, {names[range[0]]} to {names[range[1]]}</p>
      <TimeBrush label="Months" value={range} onChange={setRange} formatValue={(v) => `$${v}K`}
        data={spent.map((value, i) => ({ label: names[i], name: `${names[i]} 2026`, value }))} />
    </div>
  );
}
