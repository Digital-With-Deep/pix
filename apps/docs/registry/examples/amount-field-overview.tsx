import * as React from "react";
import { AmountField } from "@pix-ui/react";

export default function Example() {
  const [amount, setAmount] = React.useState<number | null>(1335.8);
  const owed = 40254.4;
  return (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <AmountField label="Amount" size="lg" value={amount} onChange={setAmount} hint="You owe $40,254.40."
        error={amount != null && amount > owed ? "That is more than you owe." : undefined}
        presets={[{ label: "On the way", value: 1335.8 }, { label: "Whole balance", value: owed }, 5000]} />
    </div>
  );
}
