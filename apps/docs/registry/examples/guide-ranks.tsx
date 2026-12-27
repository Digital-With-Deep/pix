const runs = [
  { name: "Close November for the EU entities", note: "Stopped at a balance that is off by $310.00", agent: "close-agent", at: "10:41" },
  { name: "Match the Friday invoice batch", note: "50 of 52 matched", agent: "matcher", at: "09:12" },
  { name: "Answer the weekend refund queue", note: "31 answered, 4 passed to a person", agent: "support-agent", at: "08:30" },
];

export default function Example() {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, width: "100%" }}>
      {runs.map((r, i) => (
        <li key={r.name} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: 16, padding: "12px 0", borderTop: i ? "1px solid var(--border)" : 0 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.5, color: "var(--fg1)" }}>{r.name}</div>
            <div style={{ fontSize: 13, lineHeight: 1.5, color: "var(--fg2)" }}>{r.note}</div>
          </div>
          <div style={{ textAlign: "right", fontFamily: "var(--font-mono)", fontSize: 12, lineHeight: 1.75, color: "var(--fg3)" }}>
            {r.at}
            <br />
            {r.agent}
          </div>
        </li>
      ))}
    </ul>
  );
}
