const rows = [["matcher", "1,284", "$41.20", "99.1%"], ["support-agent", "96", "$310.75", "87.5%"], ["close-agent", "12", "$8.00", "100.0%"]];
const cell = (i: number) => ({
  padding: i ? "8px 0 8px 12px" : "8px 0",
  textAlign: i ? ("right" as const) : ("left" as const),
  fontVariantNumeric: "tabular-nums",
  fontFamily: i ? undefined : "var(--font-mono)",
  borderBottom: "1px solid var(--border)",
});

export default function Example() {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead>
        <tr>{["Agent", "Runs", "Cost", "Passed"].map((h, i) => <th key={h} scope="col" style={{ ...cell(i), fontFamily: undefined, fontWeight: 500, color: "var(--fg3)" }}>{h}</th>)}</tr>
      </thead>
      <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={c} style={cell(i)}>{c}</td>)}</tr>)}</tbody>
    </table>
  );
}
