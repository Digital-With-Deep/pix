import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Button } from "../Button/Button.jsx";
import { CloseGlyph, pixSans, srOnly, ensureBasicsStyle } from "../../internal/basics.jsx";

/** What to do with the rows a person selected. It appears with the first one, says how many there are, and leaves when none is left. */
export function BulkActionBar({ count = 0, noun = "row", nounPlural, detail, actions = [], onClear, sticky = true, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  if (loading) return <Skeleton height={48} label="Loading actions" style={style} />;
  const said = `${count} ${count === 1 ? noun : nounPlural || noun + "s"} selected`;
  if (!count) return <span role="status" style={srOnly} />;
  return (
    <div role="region" aria-label="Actions for the selection" className="pix-o-rise"
      style={{ position: sticky ? "sticky" : "static", bottom: sticky ? 16 : undefined, zIndex: 20, display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 12px", padding: "8px 8px 8px 14px", boxSizing: "border-box",
        background: "var(--surface, #fff)", border: "1px solid var(--border-strong, #d4d4d8)", borderRadius: "var(--radius-xl, 8px)", boxShadow: "var(--shadow-xl, 0 20px 40px -8px rgb(0 0 0 / 0.16))", fontFamily: pixSans, ...style }}>
      <span role="status" style={{ font: `600 13px/1.5 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{said}</span>
      {detail != null ? <span style={{ font: `400 13px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{detail}</span> : null}
      <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginLeft: "auto" }}>
        {actions.map((a) => <Button key={a.label} size="sm" variant={a.variant || (a.tone === "danger" ? "destructive" : "outline")} iconPath={a.iconPath} disabled={a.disabled} loading={a.loading} onClick={a.onSelect}>{a.label}</Button>)}
        {onClear ? <button type="button" aria-label="Clear the selection" className="pix-o-focus" onClick={onClear} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, padding: 0, border: 0, background: "transparent", color: "var(--fg2, #52525b)", cursor: "pointer", borderRadius: "var(--radius-md, 4px)" }}><CloseGlyph /></button> : null}
      </span>
    </div>
  );
}
