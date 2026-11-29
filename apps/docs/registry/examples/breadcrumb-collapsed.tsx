import { Breadcrumb } from "@pix-ui/react";

export default function Example() {
  return (
    <Breadcrumb
      maxItems={4}
      items={[
        { label: "Workspace", href: "#" },
        { label: "Evaluations", href: "#" },
        { label: "Nightly regression suite", href: "#" },
        { label: "Suite: refunds", href: "#" },
        { label: "Case 214", href: "#" },
        { label: "run_8f2c41", mono: true },
      ]}
    />
  );
}
