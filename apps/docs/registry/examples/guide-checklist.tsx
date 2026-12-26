"use client";
import * as React from "react";
import { Button, Checkbox, Progress } from "@pix-ui/react";

const checks = [
  ["One thing leads", "Blur your eyes: the decision still stands out."],
  ["One primary button", "Everything else is outline, ghost or in a menu."],
  ["The agent's work shows", "Each step says what it did and what it found."],
  ["Changes wait for a person", "Money, messages and deletes show before and after, and who decides."],
  ["Answers come first", "Reasoning is one press away, sources sit beside the sentence they support."],
  ["Claims are marked as claims", "Nothing unchecked wears the checked colour."],
  ["Three inks, no more", "Lead, support and detail, all at 4.5:1 in light and dark."],
  ["Numbers line up", "Right aligned, same decimals, same width digits."],
  ["Space shows the groups", "The gap inside a group is smaller than the gap around it."],
  ["No box inside a box", "One frame per group, and only where space is not enough."],
  ["Colour has a word beside it", "Print it in gray and it still reads."],
  ["Every state is drawn", "First use, loading, partial, failed, full and all clear."],
];

export default function Example() {
  const [done, setDone] = React.useState<string[]>([]);
  return (
    <div style={{ width: "100%", display: "grid", gap: 16 }}>
      <Progress
        value={done.length}
        max={checks.length}
        label={done.length === checks.length ? "Ready to ship" : "Checked so far"}
        formatValue={(n, of) => `${n} of ${of}`}
      />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))", gap: "16px 24px" }}>
        {checks.map(([name, how]) => (
          <Checkbox key={name} label={name} description={how} checked={done.includes(name)} onChange={(on) => setDone((d) => (on ? [...d, name] : d.filter((x) => x !== name)))} />
        ))}
      </div>
      <div><Button size="sm" variant="outline" disabled={!done.length} onClick={() => setDone([])}>Clear</Button></div>
    </div>
  );
}
