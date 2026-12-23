import { Sparkline } from "@pix-ui/react";

const ROWS = [["Runs", "4,182", [12, 14, 13, 17, 19, 18, 22, 24], "Runs, rising over 8 weeks"], ["Cost per run", "$0.06", [11, 10, 10, 9, 8, 8, 7, 6], "Cost per run, falling over 8 weeks"], ["Median time", "3.2 s", [30, 31, 29, 33, 30, 32, 31, 32], "Median time, steady over 8 weeks"]] as const;

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 14, width: "100%", maxWidth: 380 }}>
      {ROWS.map(([name, value, values, label]) => (
        <div key={name} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 14, color: "var(--fg2, #52525b)" }}>
          <span style={{ flex: 1 }}>{name}</span><Sparkline values={[...values]} label={label} /><b style={{ width: 62, textAlign: "right", fontWeight: 600, color: "var(--fg1, #18181b)" }}>{value}</b>
        </div>
      ))}
    </div>
  );
}
