import * as React from "react";
import { GradientPicker, type GradientValue } from "@pix-ui/react";

const PRESETS = [
  { label: "Lagoon", value: { angle: 135, stops: [{ color: "#3b82f6", at: 0 }, { color: "#0d9488", at: 100 }] } },
  { label: "Ember", value: { angle: 135, stops: [{ color: "#db2777", at: 0 }, { color: "#ea580c", at: 100 }] } },
  { label: "Dusk", value: { angle: 160, stops: [{ color: "#1e1b4b", at: 0 }, { color: "#8b5cf6", at: 100 }] } },
];

export default function Example() {
  const [value, setValue] = React.useState<GradientValue>(PRESETS[0].value);
  const [css, setCss] = React.useState("linear-gradient(135deg, #3b82f6 0%, #0d9488 100%)");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
      <GradientPicker label="Avatar background" value={value} presets={PRESETS} onChange={(v, c) => { setValue(v); setCss(c); }} />
      <div style={{ display: "grid", justifyItems: "center", gap: 10 }}>
        <div style={{ width: 96, height: 96, borderRadius: 22, background: css }} />
        <span style={{ font: "600 14px var(--font-sans)", color: "var(--fg1, #18181b)" }}>Atlas</span>
      </div>
    </div>
  );
}
