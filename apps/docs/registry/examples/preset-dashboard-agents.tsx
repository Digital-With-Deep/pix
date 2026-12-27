import * as React from "react";
import { ActivityFeed, Avatar, Badge, Button, Card, DATE_RANGE_PRESETS, DatePicker, Drawer, InlineCTA, LineChart, Sidebar, Sparkline, Tabs, TextField, type DateRange } from "@pix-ui/react";

// Agent operations: what the agents did, what it cost and what waits for a person.
// The numbers come from one range switch. Replace the data with your own queries.
const NAV = [
  { key: "home", label: "Overview", iconPath: "M4 11l8-7 8 7v9H4z" },
  { key: "agents", label: "Agents", iconPath: "M5 8h14v11H5zM12 4v4M9 13h.01M15 13h.01", items: [{ key: "support", label: "Support" }, { key: "invoices", label: "Invoice matching" }, { key: "research", label: "Research" }] },
  { key: "runs", label: "Runs", iconPath: "M4 12h4l3-8 3 16 3-8h3" },
  { key: "approvals", label: "Approvals", iconPath: "M5 12l4 4L19 6", badge: "2" },
  { key: "evals", label: "Evaluations", iconPath: "M5 20V10M12 20V4M19 20v-7" },
  { key: "sources", label: "Sources", iconPath: "M6 3h8l4 4v14H6zM14 3v4h4" },
];
const DAYS = { "7d": ["Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue"], "30d": ["Nov 24", "Nov 28", "Dec 2", "Dec 6", "Dec 10", "Dec 14", "Dec 18", "Dec 23"], "12m": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
type Range = keyof typeof DAYS;
const DATA: Record<Range, { alone: number[]; asked: number[]; kpis: [string, string, string, number[]][] }> = {
  "7d": { alone: [212, 240, 251, 96, 88, 263, 281], asked: [41, 38, 44, 12, 9, 36, 31], kpis: [["Runs", "1,682", "12% more than last week", [212, 240, 251, 96, 88, 263, 312]], ["Finished without help", "87%", "2 points better", [82, 84, 83, 86, 85, 86, 87]], ["Cost per run", "$0.041", "8% less", [48, 47, 46, 46, 43, 42, 41]]] },
  "30d": { alone: [690, 742, 801, 768, 850, 902, 941, 988], asked: [190, 182, 176, 171, 160, 158, 149, 140], kpis: [["Runs", "7,908", "9% more than the 30 days before", [69, 74, 80, 77, 85, 90, 94, 99]], ["Finished without help", "84%", "3 points better", [78, 79, 80, 81, 82, 83, 84]], ["Cost per run", "$0.044", "5% less", [47, 47, 46, 45, 45, 44]]] },
  "12m": { alone: [1200, 1460, 1900, 2300, 2650, 3100, 3500, 4200, 4900, 5600, 6400, 7100], asked: [900, 950, 980, 1010, 1000, 990, 1020, 1040, 1010, 990, 950, 900], kpis: [["Runs", "56,050", "Since January", [12, 15, 19, 23, 27, 31, 35, 42, 49, 56, 64, 71]], ["Finished without help", "79%", "22 points better", [57, 60, 66, 70, 72, 76, 77, 80, 83, 85, 87, 88]], ["Cost per run", "$0.052", "38% less", [84, 80, 76, 70, 66, 61, 58, 54, 50, 47, 44, 41]]] },
};

export default function DashboardAgents() {
  const [menu, setMenu] = React.useState(false);
  const [at, setAt] = React.useState("home");
  const [range, setRange] = React.useState<Range>("7d");
  const [dates, setDates] = React.useState<DateRange | null>(null);
  const [offer, setOffer] = React.useState(true);
  const [find, setFind] = React.useState("");
  const d = DATA[range];
  return (
    <div style={{ "--radius-card": "12px", containerType: "inline-size", width: "100%" } as React.CSSProperties}>
    <div className="preset-agents" style={{ display: "flex", minHeight: 860, background: "var(--bg, #fff)", color: "var(--fg1, #18181b)" }}>
      <div className="preset-agents-nav" style={{ flexShrink: 0 }}>
        <Sidebar items={NAV} activeKey={at} onNavigate={setAt} width={232} style={{ height: "100%" }}
          header={<div style={{ display: "grid", gap: 14, padding: "18px 14px 10px" }}><div style={{ display: "flex", alignItems: "center", gap: 9, font: "600 16px var(--font-sans)" }}><span style={{ width: 22, height: 22, borderRadius: 6, background: "var(--fg1, #18181b)" }} />Northwind</div><TextField type="search" aria-label="Search" value={find} onChange={setFind} placeholder="Search" /></div>}
          footer={<div style={{ display: "flex", alignItems: "center", gap: 10, padding: 6, fontSize: 13 }}><Avatar name="Dana Ortiz" size={32} /><span style={{ minWidth: 0 }}><b style={{ display: "block", fontWeight: 600 }}>Dana Ortiz</b><span style={{ color: "var(--fg2, #52525b)" }}>Operations</span></span></div>} />
      </div>
      <main style={{ flex: 1, minWidth: 0, padding: "24px clamp(16px, 3vw, 32px) 40px", display: "grid", gap: 20, alignContent: "start" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
          <span className="preset-agents-menu" style={{ display: "none", flexBasis: "100%" }}><Drawer side="left" size="sm" title="Northwind" open={menu} onOpenChange={setMenu} trigger={<Button variant="outline" size="sm" iconPath="M4 7h16M4 12h16M4 17h16">Menu</Button>}><Sidebar items={NAV} activeKey={at} onNavigate={(k) => { setAt(k); setMenu(false); }} style={{ width: "100%", border: 0 }} /></Drawer></span>
          <div style={{ flex: "1 1 260px" }}><h1 style={{ margin: 0, font: "600 24px/1.3 var(--font-sans)", letterSpacing: "-0.015em" }}>Good morning, Dana</h1><p style={{ margin: "3px 0 0", fontSize: 14, color: "var(--fg2, #52525b)" }}>Two refunds need your answer. Everything else is running.</p></div>
          <Button variant="outline" onClick={() => {}}>Export</Button><Button onClick={() => {}}>New agent</Button>
        </div>
        {offer ? <InlineCTA title="Let the support agent close simple returns" onDismiss={() => setOffer(false)} actions={<Button size="sm" onClick={() => setOffer(false)}>Review the rule</Button>}>You approved 48 of the last 48. A rule for returns under $50 would save about 20 minutes a day.</InlineCTA> : null}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Tabs variant="segmented" value={range} onChange={(v) => { setRange(v as Range); setDates(null); }} tabs={[{ value: "7d", label: "7 days" }, { value: "30d", label: "30 days" }, { value: "12m", label: "12 months" }]} />
          <div style={{ width: 250 }}><DatePicker mode="range" today="2026-12-23" align="end" placeholder="Choose dates" value={dates} onChange={(v: DateRange | null) => setDates(v)} presets={DATE_RANGE_PRESETS} /></div>
        </div>
        <div className="preset-agents-top" style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(220px, 1fr)", gap: 16 }}>
          <LineChart caption="Finished runs" height={236} data={DAYS[range].map((label, i) => ({ label, values: [d.alone[i], d.asked[i]] }))} series={[{ label: "On its own" }, { label: "Asked a person" }]} />
          <div style={{ display: "grid", gap: 12 }}>
            {d.kpis.map(([label, value, note, trend]) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: "var(--radius-card)", border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)" }}>
                <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 13, color: "var(--fg2, #52525b)" }}>{label}</div><div style={{ font: "600 24px/1.3 var(--font-sans)", fontVariantNumeric: "tabular-nums" }}>{value}</div><div style={{ fontSize: 12, color: "var(--fg2, #52525b)" }}>{note}</div></div>
                <Sparkline values={trend} width={72} height={32} />
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, alignItems: "start" }}>
          <Card title="Waiting for you" action={<Badge tone="warning">2</Badge>} padding="none">
            {[["Refund $84.00", "ord_7741", "Arrived damaged, photo attached"], ["Refund $212.50", "ord_7802", "Above the $100 limit"]].map(([what, id, why], i) => (
              <div key={id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: "13px 16px", borderTop: i ? "1px solid var(--border, #e4e4e7)" : 0, fontSize: 14 }}>
                <span style={{ flex: "1 1 170px" }}><b style={{ fontWeight: 600 }}>{what}</b> <code style={{ font: "500 12px var(--font-mono)", color: "var(--fg2, #52525b)" }}>{id}</code><span style={{ display: "block", fontSize: 13, color: "var(--fg2, #52525b)" }}>{why}</span></span>
                <Button size="sm" variant="outline" onClick={() => {}}>Review</Button>
              </div>
            ))}
          </Card>
          <Card title="Latest">
            <ActivityFeed items={[
              { id: "1", actor: "Support", agent: true, action: "answered", target: "Order 7739", time: "2 min ago", tone: "truth" },
              { id: "2", actor: "Priya Nair", action: "changed the limit for", target: "Refunds", time: "26 min ago" },
              { id: "3", actor: "Invoice matching", agent: true, action: "couldn't match", target: "INV-20418", time: "1 h ago", tone: "fault" },
            ]} />
          </Card>
        </div>
      </main>
      <style>{`@container (max-width: 760px){ .preset-agents-nav{ display: none; } .preset-agents-menu{ display: block !important; } .preset-agents-top{ grid-template-columns: 1fr !important; } }`}</style>
    </div>
    </div>
  );
}
