import * as React from "react";
import { ColorPicker } from "@pix-ui/react";

export default function Example() {
  const [color, setColor] = React.useState("#0f766e");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
      <ColorPicker label="Widget colour" value={color} onChange={setColor} contrastWith="#ffffff"
        swatches={[{ value: "#0f766e", label: "Teal" }, { value: "#1d4ed8", label: "Blue" }, { value: "#6d28d9", label: "Violet" }, { value: "#be123c", label: "Rose" }, { value: "#18181b", label: "Ink" }, { value: "#facc15", label: "Yellow" }]} />
      <div style={{ width: 230, borderRadius: 12, overflow: "hidden", border: "1px solid var(--border, #e4e4e7)" }}>
        <div style={{ padding: "14px 16px", background: color, color: "#ffffff", font: "600 14px var(--font-sans)" }}>Ask the support agent</div>
        <div style={{ padding: 16, display: "grid", gap: 10, fontSize: 13, color: "var(--fg1, #18181b)" }}>
          <span style={{ padding: "8px 12px", borderRadius: 10, background: "var(--bg-muted, #f4f4f5)" }}>Hi. What can I help with?</span>
          <span style={{ justifySelf: "end", padding: "8px 12px", borderRadius: 10, background: color, color: "#ffffff" }}>Where is my order?</span>
        </div>
      </div>
    </div>
  );
}
