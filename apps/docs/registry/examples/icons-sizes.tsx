import { AgentIcon } from "@pix-ui/icons";

// Size in pixels or any CSS length. Thinner strokes read better at large sizes.
export default function Example() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 24, color: "var(--fg1, #1c1917)" }}>
      <AgentIcon size={16} />
      <AgentIcon size={20} />
      <AgentIcon size={24} />
      <AgentIcon size={32} strokeWidth={1.5} />
      <AgentIcon size={48} strokeWidth={1.25} />
      <span style={{ font: "600 28px/1 var(--font-sans, system-ui)" }}>Agent <AgentIcon size="1em" strokeWidth={2} style={{ verticalAlign: "-0.125em" }} /></span>
    </div>
  );
}
