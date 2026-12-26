import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
const metricDeltaColors = { good: "var(--success-fg, #047857)", bad: "var(--red-700, #b91c1c)", neutral: "var(--fg2, #52525b)" };
// A rise reads as good and a fall as bad unless deltaTone says otherwise (churn, latency, cost).
const metricDeltaTone = { up: "good", down: "bad", neutral: "neutral" };

const metricValueColors = { default: "var(--fg1, #18181b)", danger: "var(--red-700, #b91c1c)", warning: "var(--amber-700, #b45309)", success: "var(--success-fg, #047857)" };

function MetricCardBase({ label, value, delta, deltaType = "neutral", deltaTone, hint, valueTone = "default", progress, footer, style }) {
  const h = React.createElement;
  const arrow = deltaType === "up" ? "\u25B2" : deltaType === "down" ? "\u25BC" : "";
  return h("div", { style: { background: "var(--surface, #fff)", border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-card, var(--radius-md, 4px))", padding: 20, fontFamily: "var(--font-sans, ui-sans-serif, system-ui, sans-serif)", ...style } },
    h("div", { style: { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 } },
      h("span", { style: { font: "600 11px/1.4 var(--font-sans, ui-sans-serif, system-ui, sans-serif)", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--fg3, #6f6f7a)" } }, label),
      hint && delta && h("span", { style: { flexShrink: 0, fontSize: 12, lineHeight: 1, color: "var(--fg3, #6f6f7a)" } }, hint)
    ),
    h("div", { style: { fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em", color: metricValueColors[valueTone] || metricValueColors.default, marginTop: 8, lineHeight: 1.1 } }, value),
    progress != null && h("div", { style: { marginTop: 10, height: 3, background: "var(--zinc-100, #f4f4f5)", borderRadius: "var(--radius-sm, 2px)", overflow: "hidden" } },
      h("div", { style: { width: Math.max(0, Math.min(1, progress)) * 100 + "%", height: "100%", background: "var(--success, #10b981)" } })
    ),
    delta && h("div", { style: { fontSize: 12, fontWeight: 600, lineHeight: 1.5, marginTop: 4, color: metricDeltaColors[deltaTone || metricDeltaTone[deltaType]] || metricDeltaColors.neutral } }, arrow ? arrow + " " + delta : delta),
    // With no delta the qualifier takes its line, so it never squeezes the label and the numbers of a row stay level.
    hint && !delta && h("div", { style: { fontSize: 12, lineHeight: 1.5, marginTop: 4, color: "var(--fg3, #6f6f7a)" } }, hint),
    footer && h("div", { style: { marginTop: 8 } }, footer)
  );
}

/** With `loading`, renders a skeleton in this component's own footprint instead of its content. */
export function MetricCard(props) {
  if (props.loading) return <Skeleton.Metric style={props.style} />;
  return <MetricCardBase {...props} />;
}
