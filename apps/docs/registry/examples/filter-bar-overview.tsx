import * as React from "react";
import { Amount, DataTable, FilterBar, filterRows, type FilterBarFilter, type FilterBarValue } from "@pix-ui/react";

const rows = [
  { id: "1", date: "2026-12-31", who: "Slateline Freight", category: "Shipping", amount: -4820.18 },
  { id: "2", date: "2026-12-30", who: "Maple and Main", category: "Wholesale", amount: 18450 },
  { id: "3", date: "2026-12-30", who: "Emberline Kilns", category: "Equipment", amount: -2890 },
  { id: "4", date: "2026-12-22", who: "Pinecrest Clay Supply", category: "Clay", amount: -16210.4 },
  { id: "5", date: "2026-12-11", who: "Osprey Hotels", category: "Wholesale", amount: 41300 },
];
const filters: FilterBarFilter<(typeof rows)[number]>[] = [
  { key: "category", label: "Category", options: ["Clay", "Equipment", "Shipping", "Wholesale"] },
  { key: "date", label: "Date", type: "date" },
  { key: "amount", label: "Amount", type: "number", get: (r) => Math.abs(r.amount) },
];

export default function Example() {
  const [value, setValue] = React.useState<FilterBarValue>({ category: ["Wholesale", "Shipping"] });
  const [search, setSearch] = React.useState("");
  const shown = filterRows(rows, filters, value, search, ["who"]);
  return (
    <div style={{ width: "100%", display: "grid", gap: 12 }}>
      <FilterBar filters={filters} value={value} onChange={setValue} search={search} onSearchChange={setSearch}
        searchPlaceholder="Search payments" summary={`${shown.length} of ${rows.length} payments`} />
      <DataTable searchable={false} rowCount={false} rows={shown} columns={[
        { key: "date", label: "Date" }, { key: "who", label: "To or from", strong: true }, { key: "category", label: "Category", hideBelow: 520 },
        { key: "amount", label: "Amount", align: "right", numeric: true, render: (r) => <Amount value={r.amount} tone="auto" /> },
      ]} />
    </div>
  );
}
