import { BarChart } from "@pix-ui/react";

export default function Example() {
  return (
    <BarChart stacked caption="Payroll" hint="By month" height={200} formatValue={(v) => `$${v.toFixed(1)}K`}
      series={[{ label: "To people", color: "var(--accent-solid, #047857)" }, { label: "Taxes", color: "var(--chart-2, #ea580c)" }, { label: "Benefits", color: "var(--chart-4, #7c3aed)" }]}
      data={[
        { label: "Jul", values: [44.2, 15.1, 1.2] }, { label: "Aug", values: [44.2, 15.1, 1.2] }, { label: "Sep", values: [46.8, 16.0, 1.3] },
        { label: "Oct", values: [49.1, 16.9, 1.4] }, { label: "Nov", values: [49.1, 16.9, 1.4] }, { label: "Dec", values: [49.1, 16.9, 1.4] },
      ]} />
  );
}
