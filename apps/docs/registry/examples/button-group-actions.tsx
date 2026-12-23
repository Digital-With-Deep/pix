import { ButtonGroup } from "@pix-ui/react";

export default function Example() {
  return (
    <ButtonGroup label="Run controls"
      items={[
        { label: "Pause", iconPath: "M8 5v14M16 5v14", onSelect: () => {} },
        { label: "Step", iconPath: "M6 5l9 7-9 7zM19 5v14", onSelect: () => {} },
        { label: "Stop", iconPath: "M6 6h12v12H6z", onSelect: () => {} },
      ]} />
  );
}
