import * as React from "react";
import { Badge, BarChart, MetricCard, RateBars, Select, UsageMeter } from "@pix-ui/react";

// Analytics dashboard: filters on the left, charts and breakdowns on the right. Swap the data for your queries.
const TEAMS = [
  { value: "all", label: "All teams" },
  { value: "finance", label: "Finance" },
  { value: "support", label: "Support" },
];

export default function DashboardAnalytics() {
  const [team, setTeam] = React.useState("all");
  const k = team === "finance" ? 0.6 : team === "support" ? 0.4 : 1;
  return (
    <div className="preset-analytics" style={{ minHeight: 560, display: "grid", gridTemplateColumns: "220px minmax(0, 1fr)", background: "var(--bg, #fff)" }}>
      <aside style={{ borderRight: "1px solid var(--border, #e4e4e7)", padding: 16, display: "grid", gap: 16, alignContent: "start" }}>
        <div style={{ font: "650 16px var(--font-sans)", color: "var(--fg1, #18181b)" }}>Spend</div>
        <Select label="Team" value={team} onChange={setTeam} options={TEAMS} searchable={false} />
        <UsageMeter label="Monthly budget" used={Math.round(68400 * k)} limit={Math.round(90000 * k)} note="Resets on Jan 1" />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          <Badge tone="outline" size="sm">GCP</Badge><Badge tone="outline" size="sm">AWS</Badge><Badge tone="outline" size="sm">OpenAI</Badge>
        </div>
      </aside>
      <main style={{ padding: "20px clamp(16px, 3vw, 28px)", display: "grid", gap: 16, alignContent: "start", minWidth: 0 }}>
        <h1 style={{ margin: 0, font: "650 22px/1.3 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Cloud and AI spend</h1>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
          <MetricCard label="This month" value={`$${Math.round(68400 * k).toLocaleString("en-US")}`} delta="+6%" deltaType="up" valueTone="warning" />
          <MetricCard label="Forecast" value={`$${Math.round(84100 * k).toLocaleString("en-US")}`} hint="under budget" />
          <MetricCard label="Savings found" value={`$${Math.round(9200 * k).toLocaleString("en-US")}`} valueTone="success" />
        </div>
        <div style={{ padding: 16, borderRadius: 12, border: "1px solid var(--border, #e4e4e7)" }}>
          <BarChart caption="Spend by provider" hint="Last 6 months" height={170}
            series={[{ label: "Cloud", color: "var(--zinc-400, #a1a1aa)" }, { label: "AI models", color: "var(--accent, #10b981)" }]}
            data={["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({ label: m, values: [Math.round((40 + i * 2) * k), Math.round((12 + i * 3) * k)] }))} />
        </div>
        <div style={{ padding: 16, borderRadius: 12, border: "1px solid var(--border, #e4e4e7)" }}>
          <RateBars caption="Budget used by service" rows={[
            { name: "Compute", value: 0.82 }, { name: "Model inference", value: 0.91, tone: "danger", note: "over plan" }, { name: "Storage", value: 0.44 },
          ]} />
        </div>
      </main>
      <style>{`@media (max-width: 720px){ .preset-analytics{ grid-template-columns: 1fr !important; } .preset-analytics aside{ border-right: 0 !important; border-bottom: 1px solid var(--border, #e4e4e7); } }`}</style>
    </div>
  );
}
