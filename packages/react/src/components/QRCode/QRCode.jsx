import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { encodeQR } from "../../internal/qr.js";
import { pixSans } from "../../internal/basics.jsx";

const QUIET = 4; // modules of clear space the standard asks for

/**
 * A QR code drawn as one SVG path, encoded on the device with no request to any service.
 * It stays dark on light in both themes, because many scanners fail on inverted codes.
 */
export function QRCode({ value = "", size = 160, level, label, logo, logoSize = 0.22, loading = false, style }) {
  // A logo covers modules, so it needs the strongest correction to stay readable.
  const lv = level || (logo ? "H" : "M");
  const m = React.useMemo(() => (value ? encodeQR(value, lv) : null), [value, lv]);
  if (loading) return <Skeleton width={size} height={size} label="Loading QR code" style={{ borderRadius: "var(--radius-xl, 8px)", ...style }} />;
  const box = { position: "relative", display: "inline-flex", alignItems: "center", justifyContent: "center", width: size, height: size, boxSizing: "border-box", borderRadius: "var(--radius-xl, 8px)",
    background: "var(--pix-qr-paper, #ffffff)", border: "1px solid var(--border, #e4e4e7)", overflow: "hidden", ...style };
  if (!m) return <span role="img" aria-label={label || "QR code unavailable"} style={{ ...box, padding: 12, textAlign: "center", font: `500 12px/1.4 ${pixSans}`, color: "var(--fg3, #6f6f7a)" }}>{value ? "Too long for a QR code" : "No link yet"}</span>;
  const n = m.length, full = n + QUIET * 2;
  let d = "";
  m.forEach((row, r) => { for (let c = 0; c < n; c++) if (row[c]) { let w = 1; while (c + w < n && row[c + w]) w++; d += `M${c + QUIET} ${r + QUIET}h${w}v1h-${w}z`; c += w - 1; } });
  return (
    <span style={box}>
      <svg role="img" aria-label={label || "QR code"} viewBox={`0 0 ${full} ${full}`} width="100%" height="100%" shapeRendering="crispEdges"><path d={d} fill="var(--pix-qr-ink, #18181b)" /></svg>
      {logo ? <span aria-hidden="true" style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", width: Math.round(size * logoSize), height: Math.round(size * logoSize), borderRadius: "var(--radius-xl, 8px)", background: "var(--pix-qr-paper, #ffffff)", color: "var(--pix-qr-ink, #18181b)", boxShadow: "0 0 0 3px var(--pix-qr-paper, #ffffff)" }}>{logo}</span> : null}
    </span>
  );
}
