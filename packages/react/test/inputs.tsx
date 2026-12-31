// Type-level checks for Slider, DateField and RadioGroup's error (run by `pnpm typecheck`).
import * as React from "react";
import { Amount, AmountField, BulkActionBar, DataTable, DateField, FilterBar, RadioGroup, Slider, SortableList, Walkthrough, filterRows, invoiceTotals, type FilterBarFilter, type FilterBarValue, type WalkthroughStep } from "../src/index";

export const InputsDemo = () => {
  const [budget, setBudget] = React.useState(40);
  const [due, setDue] = React.useState("2026-12-04");
  return (
    <>
      <Slider label="Monthly budget" value={budget} onChange={(v: number) => setBudget(v)} min={0} max={200} step={5} showRange
        formatValue={(v) => `$${v}`} hint="Per agent" error={budget > 150 ? "Over the team limit" : undefined} name="budget" />
      <Slider aria-label="Temperature" defaultValue={0.4} min={0} max={1} step="any" showValue={false} loading={false} />
      <DateField label="Due" value={due} onChange={(v: string) => setDue(v)} min="2026-12-01" max="2027-01-31" required />
      <DateField type="time" label="Starts at" defaultValue="09:30" step={900} />
      <DateField type="datetime" label="Run at" defaultValue="2026-12-04T14:30:00Z" hint="Shown in your local time" />
      <RadioGroup label="Plan" options={[{ value: "a", label: "A" }]} value="a" error="Choose a plan" hint="Billed monthly" />
    </>
  );
};

export const TourDemo = () => {
  const ref = React.useRef<HTMLDivElement>(null);
  const steps: WalkthroughStep[] = [
    { title: "Welcome", nextLabel: "Show me" },
    { target: ref, title: "Runs", body: "Every run is here.", placement: "right" },
    { target: () => document.body, title: "Page", optional: true },
  ];
  return <div ref={ref}><Walkthrough steps={steps} defaultOpen onStepChange={(i) => i.toFixed()} onSkip={(i) => i.toFixed()} onFinish={() => {}} spotlight={false} formatProgress={(n, total) => `${n}/${total}`} /></div>;
};

type Payment = { id: string; who: string; amount: number };
export const MoneyDemo = ({ rows }: { rows: Payment[] }) => {
  const [value, setValue] = React.useState<FilterBarValue>({});
  const [picked, setPicked] = React.useState<string[]>([]);
  const [amount, setAmount] = React.useState<number | null>(null);
  const [order, setOrder] = React.useState([{ id: "a", label: "A", weight: 1 }]);
  const filters: FilterBarFilter<Payment>[] = [{ key: "amount", label: "Amount", type: "number", get: (r) => r.amount }];
  const due: number = invoiceTotals({ items: [{ quantity: 1, unitPrice: amount ?? 0 }] }).due;
  return (
    <>
      <FilterBar filters={filters} value={value} onChange={setValue} />
      <DataTable<Payment> selectable selected={picked} onSelectedChange={setPicked} rows={filterRows(rows, filters, value)} groupBy={(r) => r.who} footer={(c, shown) => (c.key === "amount" ? <Amount value={shown.length} /> : null)} columns={[{ key: "amount", label: "Amount", hideBelow: 400, render: (r) => <Amount value={r.amount} tone="auto" /> }]} />
      <BulkActionBar count={picked.length} actions={[{ label: "Pay", variant: "primary", onSelect: () => {} }]} />
      <AmountField label="Amount" value={amount} onChange={setAmount} presets={[10, { label: "All", value: due }]} />
      <SortableList items={order} onChange={setOrder} renderItem={(item) => item.weight.toFixed()} />
    </>
  );
};
