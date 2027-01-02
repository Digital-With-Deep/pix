import { SankeyChart } from "@pix-ui/react";

export default function Example() {
  return (
    <SankeyChart caption="October to December" height={300} formatValue={(v) => `$${Math.round(v)}K`} style={{ width: "100%" }}
      nodes={[
        { id: "sales", label: "Product sales" }, { id: "wholesale", label: "Wholesale" }, { id: "club", label: "Memberships" },
        { id: "in", label: "Money in" },
        { id: "people", label: "People" }, { id: "goods", label: "Clay and shipping" }, { id: "rest", label: "Everything else" }, { id: "kept", label: "Kept", color: "var(--accent-solid, #047857)" },
      ]}
      links={[
        { source: "sales", target: "in", value: 445 }, { source: "wholesale", target: "in", value: 331 }, { source: "club", target: "in", value: 74 },
        { source: "in", target: "people", value: 198, color: "target" }, { source: "in", target: "goods", value: 209, color: "target" }, { source: "in", target: "rest", value: 208, color: "target" }, { source: "in", target: "kept", value: 235, color: "target" },
      ]} />
  );
}
