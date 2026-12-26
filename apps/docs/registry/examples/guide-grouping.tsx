const groups = [
  { title: "Spending", rules: ["Ask me above $100", "Stop at $2,000 a day"] },
  { title: "Messages", rules: ["Draft only, never send", "Copy me on refunds"] },
];

export default function Example() {
  return (
    <div style={{ width: "100%", display: "grid", gap: "var(--space-8)", fontSize: 14 }}>
      {groups.map((g) => (
        <section key={g.title} style={{ display: "grid", gap: "var(--space-2)" }}>
          <h3 style={{ margin: 0, font: "600 14px/1.5 var(--font-sans)" }}>{g.title}</h3>
          {g.rules.map((r) => <div key={r} style={{ color: "var(--fg2)" }}>{r}</div>)}
        </section>
      ))}
    </div>
  );
}
