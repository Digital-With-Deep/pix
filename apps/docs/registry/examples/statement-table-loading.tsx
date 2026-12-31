import { StatementTable } from "@pix-ui/react";

export default function Example() {
  return <StatementTable loading columns={[{ key: "a", label: "Oct" }, { key: "b", label: "Nov" }]} rows={[]} />;
}
