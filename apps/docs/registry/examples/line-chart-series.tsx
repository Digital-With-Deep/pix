import { LineChart } from "@pix-ui/react";

const WEEKS = ["W45", "W46", "W47", "W48", "W49", "W50", "W51"];
const RATE = [[71, 74, 78, 80, 84, 86, 88], [82, 81, 83, 79, 80, 82, 83], [null, null, 58, 63, 69, 74, 77]];

export default function Example() {
  return (
    <LineChart caption="Solved without a person" hint="Share of conversations" min={0} max={100} formatValue={(n) => `${n}%`} style={{ width: "100%" }}
      series={[{ label: "Support agent" }, { label: "Billing agent" }, { label: "Returns agent" }]}
      data={WEEKS.map((label, i) => ({ label, values: RATE.map((r) => r[i]) }))} />
  );
}
