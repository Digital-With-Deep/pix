import * as React from "react";
import { Button, PromptInput, Walkthrough } from "@pix-ui/react";

export default function Example() {
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16, width: "100%", maxWidth: 560 }}>
      <div><Button variant="outline" size="sm" onClick={() => setOpen(true)}>What is new</Button></div>
      <div id="wt-prompt"><PromptInput value={text} onChange={setText} onSubmit={() => setText("")} placeholder="Ask about an invoice" /></div>
      <Walkthrough open={open} onOpenChange={setOpen} spotlight={false} steps={[
        { target: "#wt-prompt", placement: "top", title: "Attach a file to your question", body: "Drop an invoice here and the agent reads it first. Try it now; this card stays out of the way.", nextLabel: "Got it" },
      ]} />
    </div>
  );
}
