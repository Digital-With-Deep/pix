import { AgentIcon, TraceIcon, ToolCallIcon } from "@pix-ui/icons";

// `loading` holds the icon's footprint while what it stands for loads.
export default function Example() {
  return (
    <div style={{ display: "flex", gap: 20 }}>
      <AgentIcon size={24} loading />
      <TraceIcon size={24} loading />
      <ToolCallIcon size={24} loading />
    </div>
  );
}
