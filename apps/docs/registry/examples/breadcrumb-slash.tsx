import { Breadcrumb } from "@pix-ui/react";

export default function Example() {
  return (
    <Breadcrumb
      separator="slash"
      size="sm"
      items={[
        { label: "Models", href: "#" },
        { label: "claude-sonnet", href: "#", mono: true },
        { label: "Prompt versions", href: "#" },
        { label: "v14", mono: true },
      ]}
    />
  );
}
