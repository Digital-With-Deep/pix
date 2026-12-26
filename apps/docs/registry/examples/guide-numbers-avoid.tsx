const rows = [["matcher", "1284 runs", "$41.2", "99.1%"], ["support-agent", "96 runs", "$310.75", "87.5%"], ["close-agent", "12 runs", "$8", "100%"]];
const cell = { padding: "8px 12px 8px 0", textAlign: "left" as const, borderBottom: "1px solid var(--border)" };

export default function Example() {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
      <thead><tr>{["Agent", "Runs", "Cost", "Passed"].map((h) => <th key={h} scope="col" style={cell}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c) => <td key={c} style={cell}>{c}</td>)}</tr>)}</tbody>
    </table>
  );
}
