import * as React from "react";
import { Badge, Button, DataTable } from "@pix-ui/react";

// A list screen: a searchable, filterable, sortable table with row actions. Feed rows from your API.
type Row = { id: string; customer: string; plan: string; status: string; mrr: string; seats: number };
const ROWS: Row[] = [
  { id: "c_1042", customer: "Acme Labs", plan: "Team", status: "Active", mrr: "$1,200.00", seats: 18 },
  { id: "c_1043", customer: "Bluefin", plan: "Free", status: "Trial", mrr: "$0.00", seats: 3 },
  { id: "c_1044", customer: "Lattice", plan: "Pro", status: "Active", mrr: "$4,800.00", seats: 64 },
  { id: "c_1045", customer: "Meridian", plan: "Pro", status: "Past due", mrr: "$2,400.00", seats: 30 },
  { id: "c_1046", customer: "Corvid", plan: "Team", status: "Active", mrr: "$900.00", seats: 12 },
  { id: "c_1047", customer: "Tidewell", plan: "Enterprise", status: "Active", mrr: "$12,000.00", seats: 210 },
];
const tone = (s: string) => (s === "Active" ? "success" : s === "Trial" ? "info" : "danger") as "success" | "info" | "danger";

export default function DashboardTable() {
  const [picked, setPicked] = React.useState<Row | null>(null);
  return (
    <div style={{ minHeight: 520, padding: "24px clamp(16px, 3vw, 32px)", background: "var(--bg, #fff)", display: "grid", gap: 16, alignContent: "start" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <div style={{ flex: "1 1 240px" }}>
          <h1 style={{ margin: 0, font: "650 22px/1.3 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Customers</h1>
          <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--fg2, #52525b)" }}>{picked ? <>Selected <span style={{ fontFamily: "var(--font-mono)" }}>{picked.id}</span>, {picked.customer}</> : `${ROWS.length} accounts`}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => {}}>Import</Button>
        <Button variant="primary" size="sm" onClick={() => {}}>Add customer</Button>
      </div>
      <DataTable<Row>
        searchPlaceholder="Search customers"
        filters={[{ key: "plan", options: ["Free", "Team", "Pro", "Enterprise"], allLabel: "All plans" }, { key: "status", options: ["Active", "Trial", "Past due"], allLabel: "Any status" }]}
        initialSort={{ key: "seats", dir: "desc" }}
        onRowClick={setPicked}
        columns={[
          { key: "customer", label: "Customer", strong: true, sortable: true },
          { key: "id", label: "ID", render: (r) => <span style={{ fontFamily: "var(--font-mono)" }}>{r.id}</span> },
          { key: "plan", label: "Plan" },
          { key: "status", label: "Status", render: (r) => <Badge tone={tone(r.status)} dot>{r.status}</Badge> },
          { key: "seats", label: "Seats", numeric: true, align: "right", sortable: true },
          { key: "mrr", label: "MRR", numeric: true, align: "right" },
        ]}
        rows={ROWS}
      />
    </div>
  );
}
