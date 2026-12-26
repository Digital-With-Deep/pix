import { Badge } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ width: "100%", display: "grid", gap: 12, fontSize: 14 }}>
      {([["Invoice batch 214", "Finished", "neutral"], ["Invoice batch 189", "Waiting on you", "warning"], ["Invoice batch 231", "Stopped", "danger"]] as const).map(([name, status, tone]) => (
        <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          {name}
          <Badge tone={tone} dot>{status}</Badge>
        </div>
      ))}
    </div>
  );
}
