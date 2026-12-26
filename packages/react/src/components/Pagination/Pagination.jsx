import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, usePixId, useControllable } from "../../internal/basics.jsx";

const CSS = `.pix-pgn button:not(:disabled):not([aria-current]):hover{background:var(--bg-muted,#f4f4f5);color:var(--fg1,#18181b)}`;

/** Page numbers to show, with null where some are skipped. Always the first, the last and the current page's neighbours. */
function pageItems(page, count, around) {
  const span = around * 2 + 5;
  if (count <= span) return Array.from({ length: count }, (_, i) => i + 1);
  const from = Math.max(3, Math.min(page - around, count - around * 2 - 2)), to = Math.min(count - 2, Math.max(page + around, around * 2 + 3));
  const mid = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [1, from > 3 ? null : 2, ...mid, to < count - 2 ? null : count - 1, count];
}

/** Moves through a long list in pages, with page numbers, a range such as "21 to 40 of 312", and an optional choice of page size. */
export function Pagination({ page, defaultPage = 1, onChange, total, pageSize = 20, pageCount, pageSizes, onPageSizeChange, variant = "numbers", around = 1, itemName = "results", label = "Pages", disabled = false, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-pgn-css", CSS); }, []);
  const id = usePixId("pix-pgn-");
  const [current, setCurrent] = useControllable(page, defaultPage, onChange);
  if (loading) return <Skeleton height={34} label="Loading pages" style={style} />;
  const count = Math.max(1, pageCount != null ? pageCount : Math.ceil((total || 0) / pageSize));
  const now = Math.max(1, Math.min(count, current || 1));
  const go = (n) => { if (n !== now && n >= 1 && n <= count) setCurrent(n); };
  const fmt = (n) => n.toLocaleString("en-US");
  const range = total != null ? (total === 0 ? `No ${itemName}` : `${fmt((now - 1) * pageSize + 1)} to ${fmt(Math.min(total, now * pageSize))} of ${fmt(total)}`) : `Page ${fmt(now)} of ${fmt(count)}`;
  const base = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, minWidth: 34, height: 34, boxSizing: "border-box", padding: "0 8px", border: "1px solid transparent", borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg2, #52525b)", font: `500 13px/1 ${pixSans}`, fontVariantNumeric: "tabular-nums", cursor: "pointer" };
  const step = (dir) => {
    const off = disabled || (dir < 0 ? now === 1 : now === count);
    return <button type="button" onClick={() => go(now + dir)} disabled={off} aria-label={dir < 0 ? "Previous page" : "Next page"} className="pix-o-focus" style={{ ...base, border: "1px solid var(--border-strong, #d4d4d8)", color: "var(--fg1, #18181b)", opacity: off ? 0.45 : 1, cursor: off ? "not-allowed" : "pointer" }}>
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={dir < 0 ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} /></svg></button>;
  };
  return (
    <nav aria-label={label} className="pix-pgn" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "10px 16px", fontFamily: pixSans, ...style }}>
      <span aria-live="polite" style={{ font: `400 13px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)", fontVariantNumeric: "tabular-nums" }}>{range}</span>
      {pageSizes && pageSizes.length ? (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, font: `400 13px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>
          <label htmlFor={id + "-size"}>Rows</label>
          <select id={id + "-size"} value={pageSize} disabled={disabled} onChange={(e) => { if (onPageSizeChange) onPageSizeChange(Number(e.target.value)); setCurrent(1); }} className="pix-o-focus"
            style={{ height: 32, padding: "0 6px", border: "1px solid var(--border-field, #8b8b95)", borderRadius: "var(--radius-md, 4px)", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)", font: `500 13px ${pixSans}` }}>{pageSizes.map((n) => <option key={n} value={n}>{n}</option>)}</select>
        </span>
      ) : null}
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2, marginLeft: "auto" }}>
        {step(-1)}
        {variant === "numbers" ? pageItems(now, count, around).map((n, i) => (n == null
          ? <span key={"gap" + i} aria-hidden="true" style={{ ...base, cursor: "default", minWidth: 24, padding: 0 }}>…</span>
          : <button key={n} type="button" disabled={disabled} onClick={() => go(n)} aria-label={`Page ${n}`} aria-current={n === now ? "page" : undefined} className="pix-o-focus" style={{ ...base, ...(n === now ? { background: "var(--zinc-900, #18181b)", color: "var(--fg-inverse, #fff)", fontWeight: 600 } : null) }}>{n}</button>)) : null}
        {step(1)}
      </span>
    </nav>
  );
}
