import { ExecutionSteps } from "@pix-ui/react";

export default function Example() {
  return <ExecutionSteps loading steps={[{ label: "a" }, { label: "b" }, { label: "c" }, { label: "d" }]} style={{ maxWidth: 520 }} />;
}
