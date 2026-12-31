import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, srOnly } from "../../internal/basics.jsx";
import { useWidth } from "../../internal/chart.jsx";

const WORD = { done: "Done", current: "Now", upcoming: "Later", failed: "Stopped" };
const DOT = {
  done: { background: "var(--accent-solid, #047857)", border: "2px solid var(--accent-solid, #047857)", color: "var(--on-accent, #fff)" },
  current: { background: "var(--surface, #fff)", border: "2px solid var(--accent-solid, #047857)", color: "var(--accent-solid, #047857)" },
  upcoming: { background: "var(--surface, #fff)", border: "2px solid var(--border-field, #8b8b95)", color: "transparent" },
  failed: { background: "var(--red-600, #dc2626)", border: "2px solid var(--red-600, #dc2626)", color: "var(--pix-milestone-ink, #fff)" },
};

/** Dated steps something passes through on its own: a payment on its way, a pay period, an order. It runs across, and turns to run down when there is little room. */
export function MilestoneTrack({ steps = [], orientation = "auto", label = "Progress", loading = false, style }) {
  const [box, width] = useWidth(720);
  if (loading) return <Skeleton label="Loading progress" style={{ display: "flex", gap: 16, ...style }}>{(steps.length ? steps : [1, 2, 3]).map((s, i) => <span key={i} style={{ flex: 1 }}><Skeleton variant="circle" width={18} height={18} /><Skeleton width="70%" height={12} style={{ marginTop: 10 }} /></span>)}</Skeleton>;
  const across = orientation === "horizontal" || (orientation === "auto" && width >= steps.length * 150);
  return (
    <ol ref={box} aria-label={label} style={{ display: "flex", flexDirection: across ? "row" : "column", listStyle: "none", margin: 0, padding: 0, fontFamily: pixSans, ...style }}>
      {steps.map((s, i) => {
        const status = s.status || "upcoming", passed = status === "done", last = i === steps.length - 1;
        return (
          <li key={s.key || i} aria-current={status === "current" ? "step" : undefined} style={{ position: "relative", flex: across ? 1 : undefined, minWidth: 0, display: across ? "block" : "flex", gap: 12, padding: across ? (last ? 0 : "0 16px 0 0") : last ? 0 : "0 0 20px" }}>
            {!last ? <span aria-hidden="true" style={{ position: "absolute", background: passed ? "var(--accent-solid, #047857)" : "var(--border-strong, #d4d4d8)", ...(across ? { left: 18, right: 0, top: 8, height: 2 } : { left: 8, top: 18, bottom: 0, width: 2 }) }} /> : null}
            <span aria-hidden="true" style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: 18, height: 18, boxSizing: "border-box", borderRadius: 999, ...(DOT[status] || DOT.upcoming) }}>
              {status === "done" ? <svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
                : status === "failed" ? <svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                  : status === "current" ? <span style={{ width: 6, height: 6, borderRadius: 999, background: "currentColor" }} /> : null}
            </span>
            <span style={{ display: "block", minWidth: 0, marginTop: across ? 10 : -1 }}>
              <span style={{ display: "block", font: `${status === "current" || status === "failed" ? 600 : 500} 13px/1.5 ${pixSans}`, color: status === "failed" ? "var(--claim, #b91c1c)" : status === "upcoming" ? "var(--fg2, #52525b)" : "var(--fg1, #18181b)" }}>{s.label}<span style={srOnly}>, {WORD[status]}</span></span>
              {s.date ? <span style={{ display: "block", font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{s.date}</span> : null}
              {s.note ? <span style={{ display: "block", marginTop: 2, font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{s.note}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
