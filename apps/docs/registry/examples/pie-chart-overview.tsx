import { PieChart } from "@pix-ui/react";

export default function Example() {
  return (
    <PieChart caption="Spend by agent" hint="December so far" center="$2,728" centerLabel="Total" formatValue={(n) => `$${n.toLocaleString("en-US")}`} style={{ width: "100%", maxWidth: 520 }}
      data={[{ label: "Support agent", value: 1180 }, { label: "Research agent", value: 742 }, { label: "Invoice agent", value: 468 }, { label: "Coding agent", value: 338 }]} />
  );
}
