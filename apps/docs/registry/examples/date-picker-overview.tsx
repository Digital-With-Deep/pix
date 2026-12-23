import * as React from "react";
import { DatePicker, type DateRange } from "@pix-ui/react";

export default function Example() {
  const [range, setRange] = React.useState<DateRange | null>(["2026-11-24", "2026-12-23"]);
  return (
    <div style={{ minHeight: 400, width: "100%", maxWidth: 460 }}>
      <DatePicker mode="range" label="Period" today="2026-12-23" max="2026-12-23" value={range} onChange={setRange} style={{ maxWidth: 280 }} />
    </div>
  );
}
