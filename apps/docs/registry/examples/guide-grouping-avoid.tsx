const lines = [["b", "Spending"], ["", "Ask me above $100"], ["", "Stop at $2,000 a day"], ["b", "Messages"], ["", "Draft only, never send"], ["", "Copy me on refunds"]];

export default function Example() {
  return (
    <div style={{ width: "100%", display: "grid", gap: 16, fontSize: 14 }}>
      {lines.map(([b, t]) => <div key={t} style={{ fontWeight: b ? 600 : 400 }}>{t}</div>)}
    </div>
  );
}
