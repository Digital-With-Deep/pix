const jobs = [
  { name: "Checked or approved", token: "--truth", use: "A verified answer, and the button that says go ahead" },
  { name: "Claimed or failed", token: "--claim", use: "What a model said and nobody checked, or a check that failed" },
  { name: "Waiting", token: "--fault", use: "Needs a person, or needs care" },
  { name: "Everything else", token: "--fg2", use: "Neutral, the main button included" },
];

export default function Example() {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, width: "100%" }}>
      {jobs.map((j, i) => (
        <li key={j.name} style={{ display: "grid", gridTemplateColumns: "16px minmax(0, 1fr) auto", gap: 12, alignItems: "center", padding: "10px 0", borderTop: i ? "1px solid var(--border)" : 0 }}>
          <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: "var(--radius-md)", background: `var(${j.token})` }} />
          <span style={{ fontSize: 14, lineHeight: 1.5, color: "var(--fg2)" }}><strong style={{ fontWeight: 600, color: "var(--fg1)" }}>{j.name}.</strong> {j.use}</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg3)" }}>{j.token}</span>
        </li>
      ))}
    </ul>
  );
}
