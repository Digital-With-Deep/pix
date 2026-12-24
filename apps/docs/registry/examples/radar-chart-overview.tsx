import { RadarChart } from "@pix-ui/react";

export default function Example() {
  return (
    <RadarChart caption="Eval scores" hint="Out of 100" style={{ width: "100%", maxWidth: 520 }}
      axes={["Accuracy", "Citations", "Tool use", "Safety", "Tone", "Speed"]}
      series={[{ label: "Large model", values: [92, 88, 90, 94, 81, 58] }, { label: "Small model", values: [78, 71, 74, 90, 84, 93] }]} />
  );
}
