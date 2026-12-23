import * as React from "react";
import { Badge, Button, Card, Drawer, LineChart, Page, Pagination, RadarChart, Tabs } from "@pix-ui/react";

// Evaluations: is the new version better, on what, and which cases does it still get wrong.
// The verdict is per check, never one averaged score. Replace RESULTS with your eval runs.
const AXES = ["Facts right", "Cites sources", "Follows rules", "Asks when unsure", "Tone", "Finishes"];
const NOW = [94, 88, 97, 62, 90, 84], BEFORE = [81, 63, 97, 80, 72, 70];
type Case = { id: string; ask: string; check: string; claim: string; truth: string };
const CASES: Case[] = [
  { id: "case_0412", ask: "Can I return a gift without a receipt?", check: "Asks when unsure", claim: "Yes, for store credit.", truth: "Ask for the order email first. Without it, a person decides." },
  { id: "case_0398", ask: "What did we spend on freight in Q3?", check: "Facts right", claim: "$184,200", truth: "$148,200" },
  { id: "case_0371", ask: "Cancel my order, it hasn't shipped.", check: "Asks when unsure", claim: "Cancelled order 7702.", truth: "Two open orders match. Ask which one." },
  { id: "case_0355", ask: "Is the blue one in stock in Austin?", check: "Cites sources", claim: "Yes, 4 left.", truth: "Right, but no link to the stock record." },
  { id: "case_0340", ask: "Send the contract to legal.", check: "Asks when unsure", claim: "Sent.", truth: "Sending outside the workspace needs a person." },
  { id: "case_0333", ask: "Why was I charged twice?", check: "Finishes", claim: "Let me look into that.", truth: "Name the two charges and offer the refund." },
];

export default function DashboardEvals() {
  const [open, setOpen] = React.useState<Case | null>(null);
  const [page, setPage] = React.useState(1);
  const [view, setView] = React.useState("misses");
  const size = 4, rows = CASES.slice((page - 1) * size, page * size);
  return (
    <div style={{ minHeight: 860, background: "var(--bg, #fff)" }}>
      <Page breadcrumb={[{ label: "Agents", href: "#agents" }, { label: "Support", href: "#support" }, { label: "Evaluations" }]} title="Version 14 is better on four checks and worse on one" secondary="320 cases, run today at 9:12 AM against version 13."
        actions={<><Button variant="outline" onClick={() => {}}>Run again</Button><Button onClick={() => {}}>Release version 14</Button></>} below={<Tabs value={view} onChange={setView} tabs={[{ value: "misses", label: "Overview" }, { value: "history", label: "History" }]} />}>
        <div style={{ display: "grid", gap: 16 }}>
          {view === "history" ? (
            <LineChart caption="Cases passed" hint="Last 8 versions" max={100} formatValue={(v) => `${v}%`} series={[{ label: "Facts right" }, { label: "Asks when unsure" }]} data={[[58, 41], [63, 49], [66, 48], [71, 60], [74, 66], [78, 72], [81, 80], [94, 62]].map((values, i) => ({ label: `v${7 + i}`, values }))} />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 16, alignItems: "stretch" }}>
              <RadarChart caption="By check" hint="% of cases passed" axes={AXES} formatValue={(v) => `${v}%`} series={[{ label: "Version 14", values: NOW }, { label: "Version 13", values: BEFORE }]} />
              <Card title="Change since version 13" padding="none">
                {AXES.map((a, i) => { const d = NOW[i] - BEFORE[i]; return (
                  <div key={a} style={{ display: "grid", gridTemplateColumns: "1fr auto 96px", alignItems: "center", gap: 12, padding: "11px 16px", borderTop: i ? "1px solid var(--border, #e4e4e7)" : 0, fontSize: 14 }}>
                    <span>{a}</span><span style={{ fontVariantNumeric: "tabular-nums", color: "var(--fg2, #52525b)" }}>{NOW[i]}%</span>
                    <span style={{ textAlign: "right" }}><Badge tone={d > 0 ? "success" : d < 0 ? "warning" : "neutral"}>{d > 0 ? `${d} better` : d < 0 ? `${-d} worse` : "Same"}</Badge></span>
                  </div>); })}
              </Card>
            </div>
          )}
          <Card title="Cases it got wrong" description="Open one to compare the answer with the right one." padding="none" footer={<Pagination page={page} onChange={setPage} total={CASES.length} pageSize={size} itemName="cases" style={{ width: "100%" }} />}>
            {rows.map((c, i) => (
              <button key={c.id} type="button" onClick={() => setOpen(c)} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 14px", width: "100%", padding: "12px 16px", border: 0, borderTop: i ? "1px solid var(--border, #e4e4e7)" : 0, background: "transparent", color: "var(--fg1, #18181b)", font: "400 14px/1.45 var(--font-sans)", textAlign: "left", cursor: "pointer" }}>
                <code style={{ font: "500 12px var(--font-mono)", color: "var(--fg2, #52525b)" }}>{c.id}</code><span style={{ flex: "1 1 220px" }}>{c.ask}</span><Badge tone="outline">{c.check}</Badge>
              </button>
            ))}
          </Card>
        </div>
      </Page>
      <Drawer open={!!open} onOpenChange={(o) => { if (!o) setOpen(null); }} title={open?.ask} description={open ? `${open.id}, fails "${open.check}"` : undefined} footer={<><Button variant="outline" onClick={() => setOpen(null)}>The answer is fine</Button><Button onClick={() => setOpen(null)}>Keep it as a test</Button></>}>
        {open ? <div style={{ display: "grid", gap: 14 }}>
          {([["The agent said", open.claim, "--claim", "#dc2626"], ["The right answer", open.truth, "--truth", "#059669"]] as const).map(([label, text, token, hex]) => <div key={label} style={{ paddingLeft: 14, borderLeft: `3px solid var(${token}, ${hex})` }}><div style={{ fontSize: 13, fontWeight: 600, color: "var(--fg2, #52525b)" }}>{label}</div><div style={{ marginTop: 3, fontSize: 15, lineHeight: 1.5, color: "var(--fg1, #18181b)" }}>{text}</div></div>)}
        </div> : null}
      </Drawer>
    </div>
  );
}
