import * as React from "react";
import { Button, MarkdownEditor } from "@pix-ui/react";

const START = `## Role
You answer billing questions for **{{company}}**.

## Rules
- Quote the invoice number in every answer.
- Ask before you refund more than *$200*.
- If a source is missing, say so.`;

export default function Example() {
  const [text, setText] = React.useState(START);
  return (
    <MarkdownEditor label="Instructions" value={text} onChange={setText} rows={9} maxLength={4000} style={{ width: "100%", maxWidth: 640 }}
      hint="The agent reads these before every conversation."
      variables={[{ name: "company", description: "Name of the workspace" }, { name: "customer_name", description: "Who is asking" }, { name: "plan", description: "Their current plan" }]}
      actions={<Button size="sm" variant="outline" onClick={() => {}}>Improve wording</Button>} />
  );
}
