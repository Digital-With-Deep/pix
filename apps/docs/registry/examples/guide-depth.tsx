const levels = [
  { token: "--shadow-xs", use: "Buttons, fields" },
  { token: "--shadow-sm", use: "A card you can press" },
  { token: "--shadow-md", use: "Hover, sticky bars" },
  { token: "--shadow-lg", use: "Menus, pickers" },
  { token: "--shadow-xl", use: "Dialogs, drawers" },
];

export default function Example() {
  return (
    <div style={{ width: "100%", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 16, padding: "8px 0 16px" }}>
      {levels.map((l) => (
        <div key={l.token} style={{ minHeight: 96, padding: 12, display: "flex", flexDirection: "column", justifyContent: "flex-end", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", boxShadow: `var(${l.token})` }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, lineHeight: 1.6, color: "var(--fg1)" }}>{l.token}</div>
          <div style={{ fontSize: 12, lineHeight: 1.5, color: "var(--fg2)" }}>{l.use}</div>
        </div>
      ))}
    </div>
  );
}
