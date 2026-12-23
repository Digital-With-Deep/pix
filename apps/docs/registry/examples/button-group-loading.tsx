import { ButtonGroup } from "@pix-ui/react";

export default function Example() {
  return <ButtonGroup loading items={[{ label: "Runs" }, { label: "Traces" }, { label: "Evals" }]} />;
}
