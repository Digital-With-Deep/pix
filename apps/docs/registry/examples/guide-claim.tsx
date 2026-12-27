const row = { display: "grid", gridTemplateColumns: "88px minmax(0, 1fr)", gap: 12, padding: "12px 16px", fontSize: 14, lineHeight: 1.5 };

export default function Example() {
  return (
    <div style={{ width: "100%", maxWidth: 480, border: "1px solid var(--border)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
      <div style={{ ...row, borderBottom: "1px solid var(--border)" }}>
        <span style={{ fontWeight: 600, color: "var(--claim)" }}>Claimed</span>
        <span>All 52 invoices match their orders.</span>
      </div>
      <div style={row}>
        <span style={{ fontWeight: 600, color: "var(--truth)" }}>Checked</span>
        <span>50 match. Two have no order on file: <span style={{ fontFamily: "var(--font-mono)" }}>INV-20931</span> and <span style={{ fontFamily: "var(--font-mono)" }}>INV-20944</span>.</span>
      </div>
    </div>
  );
}
