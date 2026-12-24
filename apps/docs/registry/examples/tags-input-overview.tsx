import * as React from "react";
import { TagsInput } from "@pix-ui/react";

export default function Example() {
  const [tools, setTools] = React.useState(["search_orders", "read_invoice"]);
  return (
    <TagsInput label="Allowed tools" mono value={tools} onChange={setTools} max={6} style={{ width: "100%", maxWidth: 460 }}
      hint="The agent asks before it uses anything else."
      suggestions={["send_email", "issue_refund", "create_ticket"]}
      validate={(v) => (/^[a-z_]+$/.test(v) ? null : "Use lower-case letters and underscores.")} />
  );
}
