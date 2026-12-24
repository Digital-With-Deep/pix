import { PieChart } from "@pix-ui/react";

export default function Example() {
  return (
    <PieChart variant="pie" caption="Why people asked for a person" maxSlices={5} style={{ width: "100%", maxWidth: 520 }}
      data={[{ label: "Refund over the limit", value: 84 }, { label: "Angry customer", value: 52 }, { label: "Missing source", value: 41 }, { label: "Legal question", value: 23 }, { label: "Wrong language", value: 12 }, { label: "Tool error", value: 9 }, { label: "Other product", value: 6 }]} />
  );
}
