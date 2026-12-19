import * as React from "react";
import { Badge, Button, DataTable, UsageMeter } from "@pix-ui/react";

// Plans and billing: the current plan, usage against its limits, three plans to switch to, and past invoices.
const PLANS = [
  { id: "free", name: "Free", price: "$0", note: "For trying it out", features: ["3 members", "1 workspace", "Community support"] },
  { id: "team", name: "Team", price: "$12", note: "per member a month", features: ["Unlimited members", "5 workspaces", "Email support"] },
  { id: "pro", name: "Pro", price: "$29", note: "per member a month", features: ["Everything in Team", "SSO and audit log", "Priority support"] },
];

export default function Billing() {
  const [plan, setPlan] = React.useState("team");
  return (
    <div style={{ minHeight: 560, padding: "24px clamp(16px, 3vw, 32px)", background: "var(--bg, #fff)", display: "grid", gap: 20, alignContent: "start" }}>
      <div>
        <h1 style={{ margin: 0, font: "650 22px/1.3 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Plans and billing</h1>
        <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--fg2, #52525b)" }}>You&apos;re on the {PLANS.find((p) => p.id === plan)?.name} plan. It renews on Jan 1.</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        <UsageMeter label="Members" used={18} limit={plan === "free" ? 3 : 50} />
        <UsageMeter label="Workspaces" used={2} limit={plan === "free" ? 1 : 5} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
        {PLANS.map((p) => (
          <div key={p.id} style={{ display: "grid", gap: 10, alignContent: "start", padding: 16, borderRadius: 12, border: `1px solid ${p.id === plan ? "var(--fg1, #18181b)" : "var(--border, #e4e4e7)"}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ font: "600 15px var(--font-sans)", color: "var(--fg1, #18181b)" }}>{p.name}</span>
              {p.id === plan ? <Badge tone="success" size="sm">Current</Badge> : null}
            </div>
            <div><span style={{ font: "700 26px var(--font-sans)", color: "var(--fg1, #18181b)" }}>{p.price}</span> <span style={{ fontSize: 13, color: "var(--fg3, #71717a)" }}>{p.note}</span></div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.7, color: "var(--fg2, #52525b)" }}>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <Button variant={p.id === plan ? "outline" : "primary"} size="sm" disabled={p.id === plan} onClick={() => setPlan(p.id)}>{p.id === plan ? "Your plan" : `Switch to ${p.name}`}</Button>
          </div>
        ))}
      </div>
      <DataTable searchable={false} rowCount={false} caption="Invoices"
        columns={[{ key: "date", label: "Date" }, { key: "id", label: "Invoice", render: (r: { id: string }) => <span style={{ fontFamily: "var(--font-mono)" }}>{r.id}</span> }, { key: "amount", label: "Amount", numeric: true, align: "right" }, { key: "status", label: "Status", render: () => <Badge tone="success" dot>Paid</Badge> }]}
        rows={[{ date: "Dec 1, 2026", id: "INV-2026-012", amount: "$216.00", status: "Paid" }, { date: "Nov 1, 2026", id: "INV-2026-011", amount: "$204.00", status: "Paid" }]} />
    </div>
  );
}
