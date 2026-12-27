import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, pixMono, srOnly } from "../../internal/basics.jsx";

const LOOKS = {
  dark: { background: "linear-gradient(135deg, var(--pix-card-a, #27272a), var(--pix-card-b, #09090b))", color: "var(--pix-card-ink, #ffffff)", border: "1px solid var(--pix-card-a, #27272a)", track: "rgba(255,255,255,0.2)" },
  accent: { background: "linear-gradient(135deg, var(--pix-card-accent-a, #065f46), var(--pix-card-accent-b, #022c22))", color: "var(--pix-card-ink, #ffffff)", border: "1px solid var(--pix-card-accent-a, #065f46)", track: "rgba(255,255,255,0.2)" },
  light: { background: "linear-gradient(135deg, var(--surface, #fff), var(--bg-muted, #f4f4f5))", color: "var(--fg1, #18181b)", border: "1px solid var(--border-strong, #d4d4d8)", track: "var(--zinc-200, #e4e4e7)" },
};
const STATUS = { active: null, frozen: "Frozen", canceled: "Canceled" };

/**
 * A payment card shown by its last four digits, for billing pages and for agents that may spend.
 * With `spent` and `limit` it carries its own spending limit. It never takes or shows a full number.
 */
export function PaymentCard({ label, name, last4, expiry, network, status = "active", spent, limit, currency = "USD", locale, look = "dark", width = 320, loading = false, style }) {
  if (loading) return <Skeleton width={width} height={Math.round(width * 0.62)} label="Loading card" style={{ borderRadius: 14 /* a real card, not a surface: mark-text */, maxWidth: "100%", ...style }} />;
  const s = LOOKS[look] || LOOKS.dark;
  const money = (n) => { try { return new Intl.NumberFormat(locale || "en-US", { style: "currency", currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n); } catch (e) { return `${n} ${currency}`; } };
  const digits = last4 != null ? String(last4).slice(-4) : null; // never more than four, whatever is passed
  const capped = limit != null && limit > 0;
  const share = capped ? Math.max(0, Math.min(1, (spent || 0) / limit)) : 0;
  const off = STATUS[status];
  return (
    <div role="group" aria-label={[label || "Card", digits ? "ending in " + digits : null, off].filter(Boolean).join(", ")}
      style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width, maxWidth: "100%", aspectRatio: "1.6", boxSizing: "border-box", padding: 20, borderRadius: 14 /* a real card, not a surface: mark-text */, overflow: "hidden",
        background: s.background, color: s.color, border: s.border, fontFamily: pixSans, ...style }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, opacity: off ? 0.6 : 1 }}>
        <span style={{ flex: 1, minWidth: 0, font: `600 16px/1.3 ${pixSans}`, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
        <svg viewBox="0 0 34 26" width="34" height="26" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" focusable="false" style={{ flexShrink: 0, opacity: 0.8 }}><rect x="1" y="1" width="32" height="24" rx="5" /><path d="M1 9h10v8H1M33 9H23v8h10M11 5v16M23 5v16" /></svg>
      </div>
      {off ? <span style={{ alignSelf: "flex-start", padding: "3px 10px", borderRadius: 999, background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", font: `600 12px/1.5 ${pixSans}` }}>{off}</span> : null}
      <div style={{ opacity: off ? 0.6 : 1 }}>
        {capped ? (
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, font: `500 12px/1.4 ${pixMono}` }}><span>{money(spent || 0)} spent</span><span>{money(limit)} limit</span></div>
            <div role="progressbar" aria-label="Spent of the limit" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={spent || 0} aria-valuetext={`${money(spent || 0)} of ${money(limit)}`} style={{ marginTop: 6, height: 4, borderRadius: "var(--radius-sm, 2px)", background: s.track, overflow: "hidden" }}>
              <div style={{ width: `${share * 100}%`, height: "100%", borderRadius: "var(--radius-sm, 2px)", background: share >= 0.9 ? "var(--warning, #f59e0b)" : "currentColor" }} />
            </div>
          </div>
        ) : null}
        {digits ? <div style={{ font: `500 18px/1.3 ${pixMono}`, letterSpacing: "0.08em" }}><span aria-hidden="true">•••• {digits}</span><span style={srOnly}>Ending in {digits}</span></div> : null}
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 6, font: `500 12px/1.4 ${pixSans}` }}>
          <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</span>
          {expiry ? <span style={{ fontFamily: pixMono }}>{expiry}</span> : null}{network ? <span style={{ fontWeight: 600 }}>{network}</span> : null}
        </div>
      </div>
    </div>
  );
}
