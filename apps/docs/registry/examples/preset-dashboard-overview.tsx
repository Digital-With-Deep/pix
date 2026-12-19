import * as React from "react";
import { Badge, BarChart, Button, MetricCard, Tabs } from "@pix-ui/react";

// Dashboard overview: a range switch, four KPI cards, a trend chart and a list of what needs attention.
const RANGES = { "7d": [42, 51, 47, 58, 61, 55, 66], "30d": [38, 44, 49, 47, 55, 58, 63] };
const LABELS = { "7d": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], "30d": ["W1", "W2", "W3", "W4", "W5", "W6", "W7"] };

export default function DashboardOverview() {
  const [range, setRange] = React.useState<"7d" | "30d">("7d");
  const values = RANGES[range];
  return (
    <div style={{ minHeight: 560, padding: "24px clamp(16px, 3vw, 32px)", background: "var(--bg, #fff)", display: "grid", gap: 16, alignContent: "start" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <div style={{ flex: "1 1 240px" }}>
          <h1 style={{ margin: 0, font: "650 22px/1.3 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Overview</h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--fg2, #52525b)" }}>How the workspace is doing this {range === "7d" ? "week" : "month"}.</p>
        </div>
        <Tabs variant="segmented" size="sm" tabs={[{ value: "7d", label: "7 days" }, { value: "30d", label: "30 days" }]} value={range} onChange={(v) => setRange(v as "7d" | "30d")} />
        <Button variant="primary" size="sm" onClick={() => {}}>Export</Button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
        <MetricCard label="Active users" value={range === "7d" ? "1,284" : "4,910"} delta="+8%" deltaType="up" />
        <MetricCard label="Revenue" value={range === "7d" ? "$48,210" : "$192,400"} delta="+3.1%" deltaType="up" />
        <MetricCard label="Churn" value="1.9%" delta="0.2 pts" deltaType="down" valueTone="warning" />
        <MetricCard label="Open issues" value="12" hint="4 high priority" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <div style={{ padding: 16, borderRadius: 12, border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)" }}>
          <BarChart caption="Sign-ups" hint={range === "7d" ? "Last 7 days" : "Last 7 weeks"} height={180}
            series={[{ label: "Sign-ups", color: "var(--accent, #10b981)" }]}
            data={values.map((v, i) => ({ label: LABELS[range][i], values: [v] }))} />
        </div>
        <div style={{ padding: 16, borderRadius: 12, border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)", display: "grid", gap: 12, alignContent: "start" }}>
          <div style={{ font: "600 14px var(--font-sans)", color: "var(--fg1, #18181b)" }}>Needs attention</div>
          {[["Invoice run failed for 3 customers", "danger", "High"], ["Two seats over plan in Acme Labs", "warning", "Medium"], ["Quarterly report due Friday", "neutral", "Low"]].map(([t, tone, p]) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "var(--fg1, #18181b)" }}>
              <span style={{ flex: 1 }}>{t}</span>
              <Badge tone={tone as "danger" | "warning" | "neutral"} size="sm">{p}</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
