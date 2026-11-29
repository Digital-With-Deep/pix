import { Breadcrumb } from "@pix-ui/react";

export default function Example() {
  return (
    <Breadcrumb
      items={[
        { label: "Workspace", href: "#" },
        { label: "Agents", href: "#" },
        { label: "Support agent", href: "#" },
        { label: "Run history" },
      ]}
    />
  );
}
