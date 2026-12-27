const runs = [["Invoice batch 214", "#10b981"], ["Invoice batch 189", "#f59e0b"], ["Invoice batch 231", "#ef4444"]];

export default function Example() {
  return (
    <div style={{ width: "100%", display: "grid", gap: 16, fontSize: 14 }}>
      {runs.map(([name, color]) => (
        <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {name}
          <span style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
        </div>
      ))}
    </div>
  );
}
