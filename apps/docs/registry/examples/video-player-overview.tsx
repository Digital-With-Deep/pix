import { VideoPlayer } from "@pix-ui/react";

export default function Example() {
  return (
    <VideoPlayer title="Invoice agent, run 4821" src="/media/agent-run.mp4" poster="/media/agent-run.jpg" duration={12} style={{ width: "100%", maxWidth: 620 }}
      chapters={[
        { at: 0, label: "Reads the invoices", description: "Three PDFs from the shared folder" },
        { at: 4, label: "Finds a mismatch", description: "The amount differs from the order" },
        { at: 8, label: "Asks for approval", description: "Waits for a person before it writes back" },
      ]} />
  );
}
