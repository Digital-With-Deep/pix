import * as React from "react";
import { Button, Card, DataTable, HeaderNav, LineChart, PieChart, Progress, SectionHeader, Select } from "@pix-ui/react";

// Usage and cost: spend against the budget, by model and by team, for an app with a top bar.
// Every figure below follows the team filter. Replace the rows with your billing export.
const DAYS = Array.from({ length: 12 }, (_, i) => `Dec ${1 + i * 2}`);
const SHAPE = [0.05, 0.12, 0.2, 0.27, 0.33, 0.42, 0.5, 0.57, 0.66, 0.74, 0.82, 0.88];
const TEAMS: Record<string, number> = { all: 1, support: 0.52, finance: 0.31, research: 0.17 };
const MODELS = [
  { id: "careful", use: "Refunds, contracts", runs: 9120, tokens: 41.2, cost: 1980 },
  { id: "balanced", use: "Replies, summaries", runs: 38240, tokens: 96.5, cost: 1450 },
  { id: "quick", use: "Sorting, tagging", runs: 88410, tokens: 74.8, cost: 420 },
  { id: "embed", use: "Search", runs: 120300, tokens: 210.1, cost: 170 },
];
const BUDGET = 4500;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export default function DashboardUsage() {
  const [team, setTeam] = React.useState("all");
  const k = TEAMS[team], total = MODELS.reduce((a, m) => a + m.cost, 0) * k, budget = BUDGET * k;
  return (
    <div style={{ "--radius-card": "12px", minHeight: 820, background: "var(--bg, #fff)", color: "var(--fg1, #18181b)" } as React.CSSProperties}>
      <HeaderNav brand={<b style={{ fontWeight: 600 }}>Northwind</b>} defaultActiveKey="Usage" items={[{ label: "Overview" }, { label: "Agents" }, { label: "Usage" }, { label: "Settings" }]} actions={<Button size="sm" variant="outline" onClick={() => {}}>Set an alert</Button>} />
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "26px clamp(16px, 3vw, 32px) 44px", display: "grid", gap: 20 }}>
        <SectionHeader headingLevel={2} size="lg" title="Usage this month" description="December 1 to 23. Costs are updated every hour." divider={false}
          actions={<div style={{ width: 170 }}><Select aria-label="Team" searchable={false} value={team} onChange={setTeam} options={[{ value: "all", label: "All teams" }, { value: "support", label: "Support" }, { value: "finance", label: "Finance" }, { value: "research", label: "Research" }]} /></div>} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card)", overflow: "hidden" }}>
          {[["Spent so far", usd(total), `${Math.round((total / budget) * 100)}% of ${usd(budget)}`], ["Expected by Dec 31", usd(total * 1.1), total * 1.1 > budget ? "Just over the budget" : `${usd(budget - total * 1.1)} under the budget`], ["Cost per finished run", "$0.041", "Was $0.047 in November"]].map(([label, value, note], i) => (
            <div key={label} style={{ padding: "18px 20px", boxShadow: "0 0 0 0.5px var(--border, #e4e4e7)" }}><div style={{ fontSize: 13, color: "var(--fg2, #52525b)" }}>{label}</div><div style={{ margin: "4px 0", font: "600 30px/1.2 var(--font-sans)", letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{value}</div>{i === 0 ? <Progress value={(total / budget) * 100} label="Budget used" size="sm" showValue={false} style={{ marginBottom: 6 }} /> : null}<div style={{ fontSize: 13, color: "var(--fg2, #52525b)" }}>{note}</div></div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))", gap: 16 }}>
          <LineChart area caption="Spend, added up" hint="USD" formatValue={(v) => usd(v)} reference={{ value: budget, label: "Budget" }} series={[{ label: "Spend" }]} data={DAYS.map((label, i) => ({ label, values: [Math.round((SHAPE[i] / 0.88) * total)] }))} />
          <PieChart caption="Where it goes" hint="By model" center={usd(total)} centerLabel="This month" formatValue={usd} data={MODELS.map((m) => ({ label: m.id, value: Math.round(m.cost * k) }))} />
        </div>
        <Card title="Models" description="Move simple work to a smaller model to spend less." padding="none">
          <DataTable searchable={false} style={{ border: 0 }} initialSort={{ key: "cost", dir: "desc" }} rows={MODELS.map((m) => ({ ...m, runs: Math.round(m.runs * k), tokens: +(m.tokens * k).toFixed(1), cost: Math.round(m.cost * k) }))}
            columns={[{ key: "id", label: "Model", render: (r) => <code style={{ font: "500 13px var(--font-mono)" }}>{r.id}</code> }, { key: "use", label: "Used for" }, { key: "runs", label: "Calls", numeric: true, align: "right", sortable: true, render: (r) => r.runs.toLocaleString("en-US") }, { key: "tokens", label: "Tokens", numeric: true, align: "right", sortable: true, render: (r) => `${r.tokens}M` }, { key: "cost", label: "Cost", numeric: true, align: "right", sortable: true, render: (r) => usd(r.cost) }]} />
        </Card>
      </main>
    </div>
  );
}
