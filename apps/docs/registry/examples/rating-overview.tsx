import * as React from "react";
import { Rating } from "@pix-ui/react";

export default function Example() {
  const [score, setScore] = React.useState(4);
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <span style={{ fontSize: 14, fontWeight: 500, color: "var(--fg1, #18181b)" }}>How good was this draft?</span>
      <Rating label="How good was this draft" value={score} onChange={setScore} descriptions={["Wrong", "Needs a rewrite", "Usable with edits", "Good, small edits", "Ready to send"]} />
    </div>
  );
}
