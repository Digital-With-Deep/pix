import { ModelSelector } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 320, maxWidth: "100%" }}>
      <ModelSelector loading models={[]} width={260} />
      <ModelSelector loading inline models={[]} />
    </div>
  );
}
