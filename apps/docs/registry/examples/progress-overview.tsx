import * as React from "react";
import { Progress } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 22, width: "100%", maxWidth: 420 }}>
      <Progress label="Indexing documents" value={132} max={180} formatValue={(v, m) => `${v} of ${m}`} hint="Reading vendor-contracts.pdf" />
      <Progress label="Eval run" value={86} tone="accent" size="sm" />
      <Progress label="Waiting for the first result" hint="This part has no known length." />
    </div>
  );
}
