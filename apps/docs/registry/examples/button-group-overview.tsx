import * as React from "react";
import { ButtonGroup } from "@pix-ui/react";

export default function Example() {
  const [view, setView] = React.useState("runs");
  return (
    <ButtonGroup label="Show" value={view} onChange={setView}
      items={[{ value: "runs", label: "Runs" }, { value: "traces", label: "Traces" }, { value: "evals", label: "Evals" }]} />
  );
}
