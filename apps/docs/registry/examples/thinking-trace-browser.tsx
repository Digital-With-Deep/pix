import { ThinkingTrace } from "@pix-ui/react";

export default function Example() {
  return (
    <ThinkingTrace
      status="done"
      doneLabel="Compared three standing desks"
      steps={[
        { kind: "thought", label: "The desk has to fit a 55 inch wall and ship by Friday" },
        {
          kind: "browser",
          url: "https://www.example.com/desks",
          label: "Searched for desks under 55 inches wide",
          lines: ["Set the width filter to 48 to 54 inches", "3 of 26 desks are in stock"],
          duration: "4.2s",
        },
        { kind: "browser", url: "https://shipping.example.org/times", verb: "Checked", label: "Looked up delivery times for the three", duration: "2.8s" },
        { kind: "tool", label: "compare_prices", detail: "items=3", duration: "120ms" },
      ]}
    />
  );
}
