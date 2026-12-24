import { LineChart } from "@pix-ui/react";

const DAYS = ["Dec 10", "Dec 11", "Dec 12", "Dec 13", "Dec 14", "Dec 15", "Dec 16", "Dec 17", "Dec 18", "Dec 19", "Dec 20", "Dec 21", "Dec 22", "Dec 23"];
const COST = [184, 201, 176, 92, 88, 214, 236, 229, 248, 262, 121, 118, 271, 288];

export default function Example() {
  return (
    <LineChart caption="Model spend" hint="Last 14 days" area style={{ width: "100%" }} formatValue={(n) => `$${n}`}
      reference={{ value: 300, label: "Daily budget" }} series={[{ label: "Spend" }]} data={DAYS.map((label, i) => ({ label, values: [COST[i]] }))} />
  );
}
