import { Spinner } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 44 }}>
      <Spinner showLabel label="Reading 3 files" detail="vendor-contracts.pdf" />
      <Spinner showLabel layout="column" size="lg" label="Setting up your workspace" detail="This part has no known length" />
    </div>
  );
}
