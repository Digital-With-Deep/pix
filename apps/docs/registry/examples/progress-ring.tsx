import { Progress } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 28 }}>
      <Progress variant="ring" size="lg" value={72} tone="info" label="Context used" hint="144K of 200K tokens" />
      <Progress variant="ring" value={40} tone="accent" label="Scored" />
      <Progress variant="ring" size="sm" value={92} tone="warning" />
      <Progress variant="ring" size="sm" />
    </div>
  );
}
