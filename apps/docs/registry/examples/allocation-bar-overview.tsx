import { AllocationBar } from "@pix-ui/react";

export default function Example() {
  return (
    <AllocationBar label="Costs in December" columns={2} style={{ width: "100%", maxWidth: 560 }} formatValue={(v) => `$${v.toLocaleString("en-US")}`} items={[
      { label: "Payroll", value: 49063 }, { label: "Clay and glaze", value: 43099 }, { label: "Shipping", value: 26573 },
      { label: "Advertising", value: 20527 }, { label: "Rent", value: 14500 }, { label: "Everything else", value: 29502 },
    ]} />
  );
}
