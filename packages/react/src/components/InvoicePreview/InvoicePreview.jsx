import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, pixMono } from "../../internal/basics.jsx";
import { formatAmount } from "../../internal/money.js";

/** What an invoice adds up to. Discounts come off before tax. */
export function invoiceTotals({ items = [], discount = 0, taxRate = 0, paid = 0 } = {}) {
  const cents = (n) => Math.round(n * 100) / 100;
  const subtotal = cents(items.reduce((n, it) => n + (Number(it.quantity) || 0) * (Number(it.unitPrice) || 0), 0));
  const off = cents(Math.min(subtotal, Math.max(0, discount))), tax = cents((subtotal - off) * taxRate), total = cents(subtotal - off + tax);
  return { subtotal, discount: off, tax, total, due: cents(Math.max(0, total - paid)) };
}

const Party = ({ title, who }) => (
  <div style={{ minWidth: 0, flex: "1 1 160px" }}>
    <div style={{ font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{title}</div>
    <div style={{ marginTop: 2, font: `600 13px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)", overflowWrap: "anywhere" }}>{(who && who.name) || "Not chosen yet"}</div>
    {who ? [who.email, who.address].filter(Boolean).map((t, i) => <div key={i} style={{ font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)", whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{t}</div>) : null}
  </div>
);

/** An invoice as the customer will see it. It adds up the lines itself, so the preview and the total never disagree. */
export function InvoicePreview({ title = "Invoice", number, status, from, to, issued, due, items = [], discount = 0, discountLabel = "Discount", taxRate = 0, taxLabel = "Tax", paid = 0, currency = "USD", locale = "en-US", note, payment, logo, loading = false, style }) {
  if (loading) return <Skeleton.Panel lines={8} style={style} />;
  const sum = invoiceTotals({ items, discount, taxRate, paid }), money = (n) => formatAmount(n, { currency, locale });
  const cell = { padding: "10px 0", borderTop: "1px solid var(--divider, #f4f4f5)", font: `400 13px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)", verticalAlign: "top" };
  const num = { ...cell, textAlign: "right", fontFamily: pixMono, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", paddingLeft: 12 };
  const head = { padding: "0 0 8px", textAlign: "left", font: `500 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" };
  const line = (name, value, strong) => <div key={name} style={{ display: "flex", justifyContent: "space-between", gap: 24, padding: strong ? "10px 0 0" : "3px 0", marginTop: strong ? 6 : 0, borderTop: strong ? "1px solid var(--border-strong, #d4d4d8)" : 0, font: `${strong ? 600 : 400} ${strong ? 14 : 13}px/1.5 ${pixSans}`, color: strong ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)" }}><span>{name}</span><span style={{ fontFamily: pixMono, fontVariantNumeric: "tabular-nums", color: "var(--fg1, #18181b)" }}>{value}</span></div>;
  return (
    <section aria-label={[title, number].filter(Boolean).join(" ")} style={{ boxSizing: "border-box", padding: "clamp(16px, 5%, 32px)", background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))", fontFamily: pixSans, ...style }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "8px 16px" }}>
        {logo}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ font: `600 20px/1.3 ${pixSans}`, letterSpacing: "-0.01em", color: "var(--fg1, #18181b)" }}>{title}</div>
          {number ? <div style={{ marginTop: 2, font: `400 12px/1.5 ${pixMono}`, color: "var(--fg2, #52525b)" }}>{number}</div> : null}
        </div>
        {status}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 24px", margin: "24px 0" }}>
        <Party title="From" who={from} /><Party title="To" who={to} />
        <div style={{ flex: "1 1 120px" }}>
          {[["Issued", issued], ["Due", due]].filter((r) => r[1]).map(([k, v]) => <div key={k} style={{ marginBottom: 6 }}><div style={{ font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{k}</div><div style={{ font: `500 13px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{v}</div></div>)}
        </div>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead><tr><th scope="col" style={head}>Item</th><th scope="col" style={{ ...head, textAlign: "right" }}>Qty</th><th scope="col" style={{ ...head, textAlign: "right" }}>Amount</th></tr></thead>
        <tbody>
          {items.length ? items.map((it, i) => (
            <tr key={it.id || i}>
              <td style={{ ...cell, overflowWrap: "anywhere" }}>{it.description || <span style={{ color: "var(--fg3, #6f6f7a)" }}>No description</span>}<div style={{ font: `400 12px/1.5 ${pixMono}`, color: "var(--fg2, #52525b)" }}>{money(it.unitPrice || 0)} each</div></td>
              <td style={num}>{(Number(it.quantity) || 0).toLocaleString(locale)}</td><td style={num}>{money((it.quantity || 0) * (it.unitPrice || 0))}</td>
            </tr>
          )) : <tr><td colSpan={3} style={{ ...cell, color: "var(--fg2, #52525b)" }}>No items yet</td></tr>}
        </tbody>
      </table>
      <div style={{ width: "100%", maxWidth: 280, margin: "12px 0 0 auto", paddingTop: 10, borderTop: "1px solid var(--divider, #f4f4f5)" }}>
        {sum.discount || sum.tax || paid ? line("Subtotal", money(sum.subtotal)) : null}
        {sum.discount ? line(discountLabel, "\u2212" + money(sum.discount)) : null}
        {sum.tax ? line(taxLabel, money(sum.tax)) : null}
        {paid ? line("Paid", "\u2212" + money(paid)) : null}
        {line(paid ? "Left to pay" : "Total", money(paid ? sum.due : sum.total), true)}
      </div>
      {note ? <p style={{ margin: "24px 0 0", font: `400 13px/1.6 ${pixSans}`, color: "var(--fg2, #52525b)", whiteSpace: "pre-line" }}>{note}</p> : null}
      {payment ? <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--divider, #f4f4f5)" }}>{payment}</div> : null}
    </section>
  );
}
