import { AllocationBar } from "@pix-ui/react";

export default function Example() {
  return (
    <AllocationBar label="Credit limit" total={90000} restLabel="Left to spend" style={{ width: "100%", maxWidth: 400 }} formatValue={(v) => `$${v.toLocaleString("en-US")}`}
      items={[{ label: "Settled", value: 38919 }, { label: "On the way", value: 1336 }]} />
  );
}
