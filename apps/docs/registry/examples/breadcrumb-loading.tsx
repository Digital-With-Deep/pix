import { Breadcrumb } from "@pix-ui/react";

export default function Example() {
  return <Breadcrumb loading items={[{ label: "Workspace" }, { label: "Agents" }, { label: "Support agent" }]} />;
}
