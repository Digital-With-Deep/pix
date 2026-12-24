import { ActivityGauge } from "@pix-ui/react";

export default function Example() {
  return (
    <ActivityGauge label="Support agent today" center="318" centerLabel="Conversations" style={{ width: "100%", maxWidth: 420 }}
      items={[
        { label: "Solved without a person", value: 262, max: 318 },
        { label: "Answers with a source", value: 301, max: 318 },
        { label: "Daily budget", value: 38, max: 60, format: (n) => `$${n}` },
      ]} />
  );
}
