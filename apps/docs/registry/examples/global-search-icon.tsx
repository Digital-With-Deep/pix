import { GlobalSearch } from "@pix-ui/react";

const items = [
  { id: "runs", label: "Runs", group: "Pages" },
  { id: "evals", label: "Evaluations", group: "Pages" },
  { id: "run_8f21c3", label: "run_8f21c3", mono: true, description: "invoice-matcher · 4 minutes ago", group: "Recent runs" },
  { id: "run_77ad02", label: "run_77ad02", mono: true, description: "invoice-matcher · 1 hour ago", group: "Recent runs" },
];

export default function Example() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ font: "600 14px var(--font-sans)" }}>Agent console</span>
      <span style={{ flex: 1 }} />
      <GlobalSearch items={items} variant="icon" shortcut={false} label="Search runs" placeholder="Search runs and pages" />
    </div>
  );
}
