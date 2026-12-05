import { Button } from "@pix-ui/react";
import { ArrowRightIcon, BellIcon, DownloadIcon, SparklesIcon } from "@pix-ui/icons";

// Hover or tab to a button: the icon inside plays its animation once.
export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
      <Button variant="secondary">Continue <ArrowRightIcon size={16} animation="nudge" /></Button>
      <Button variant="secondary"><BellIcon size={16} animation="wiggle" /> Notify me</Button>
      <Button variant="secondary"><DownloadIcon size={16} animation="bounce" /> Export</Button>
      <Button variant="secondary"><SparklesIcon size={16} animation="draw" trigger="hover" /> Ask the agent</Button>
    </div>
  );
}
