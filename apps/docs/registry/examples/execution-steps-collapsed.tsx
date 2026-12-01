import { ExecutionSteps } from "@pix-ui/react";

export default function Example() {
  return (
    <ExecutionSteps
      defaultOpen={false}
      meta="0:42"
      style={{ maxWidth: 520 }}
      steps={[
        { id: "a", status: "done", label: "Read the release notes" },
        { id: "b", status: "done", label: "Find every breaking change", detail: "3" },
        { id: "c", status: "running", label: "Update the call sites in billing-service" },
        { id: "d", status: "pending", label: "Run the test suite" },
        { id: "e", status: "pending", label: "Open a draft pull request" },
      ]}
    />
  );
}
