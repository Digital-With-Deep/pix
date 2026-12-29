import * as React from "react";
import { Button, Illustration, Tabs, Walkthrough } from "@pix-ui/react";

export default function Example() {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState("sources");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 16, width: "100%", maxWidth: 560 }}>
      <div><Button variant="outline" size="sm" onClick={() => setOpen(true)}>Start from the welcome</Button></div>
      <div id="wt-tabs"><Tabs tabs={[{ value: "sources", label: "Sources" }, { value: "answers", label: "Answers" }]} value={tab} onChange={setTab} /></div>
      {tab === "sources" ? <p id="wt-sources" style={{ margin: 0 }}>3 documents, last read today.</p> : <p id="wt-answers" style={{ margin: 0 }}>12 answers this week, 11 with a source.</p>}
      <Walkthrough open={open} onOpenChange={setOpen}
        onStepChange={(step) => setTab(step === 2 ? "answers" : "sources")}
        onSkip={() => setTab("sources")} onFinish={() => setTab("sources")}
        steps={[
          { media: <Illustration name="chat" />, title: "Answers from your own documents", body: "Two stops show you where they come from.", nextLabel: "Show me" },
          { target: "#wt-sources", title: "Start with a source", body: "The agent only answers from what is listed here." },
          { target: "#wt-answers", title: "Then check an answer", body: "Every answer links to the page it came from." },
        ]} />
    </div>
  );
}
