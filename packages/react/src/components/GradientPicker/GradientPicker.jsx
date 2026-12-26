import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ColorPicker } from "../ColorPicker/ColorPicker.jsx";
import { Slider } from "../Slider/Slider.jsx";
import { IconButton } from "../IconButton/IconButton.jsx";
import { ensureBasicsStyle, pixSans, useControllable } from "../../internal/basics.jsx";

const START = { angle: 135, stops: [{ color: "#3b82f6", at: 0 }, { color: "#0d9488", at: 100 }] };
const gradientCss = (g) => `linear-gradient(${g.angle}deg, ${[...g.stops].sort((a, b) => a.at - b.at).map((s) => `${s.color} ${s.at}%`).join(", ")})`;

/** Build a straight gradient from two to five colours, for an agent's avatar or a card cover. `onChange` also gets the CSS. */
export function GradientPicker({ value, defaultValue = START, onChange, presets, label, maxStops = 5, loading = false, style }) {
  React.useEffect(ensureBasicsStyle, []);
  const report = React.useCallback((g) => { if (onChange) onChange(g, gradientCss(g)); }, [onChange]);
  const [g, setG] = useControllable(value, defaultValue, report);
  const [pick, setPick] = React.useState(0);
  if (loading) return <Skeleton label="Loading gradient" style={{ width: 280, maxWidth: "100%", ...style }}><Skeleton height={80} /><Skeleton height={36} style={{ marginTop: 12 }} /></Skeleton>;
  const i = Math.min(pick, g.stops.length - 1), stop = g.stops[i];
  const edit = (patch) => setG({ ...g, stops: g.stops.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const add = () => { setG({ ...g, stops: [...g.stops, { color: stop.color, at: Math.round((stop.at + (stop.at > 50 ? 0 : 100)) / 2) }] }); setPick(g.stops.length); };
  return (
    <div role="group" aria-label={typeof label === "string" ? label : "Gradient"} style={{ width: 280, maxWidth: "100%", fontFamily: pixSans, ...style }}>
      {label ? <div style={{ marginBottom: 8, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}</div> : null}
      <div aria-hidden="true" style={{ height: 80, borderRadius: "var(--radius-lg, 6px)", border: "1px solid var(--border, #e4e4e7)", background: gradientCss(g) }} />
      {presets && presets.length ? <div role="group" aria-label="Ready-made gradients" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>{presets.map((p) => <button key={p.label} type="button" aria-label={p.label} title={p.label} onClick={() => { setG(p.value); setPick(0); }} className="pix-o-focus" style={{ width: 34, height: 26, padding: 0, borderRadius: "var(--radius-md, 4px)", border: "1px solid var(--border-strong, #d4d4d8)", background: gradientCss(p.value), cursor: "pointer" }} />)}</div> : null}
      <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "12px 0" }}>
        <div role="group" aria-label="Colours" style={{ display: "flex", flex: 1, gap: 8 }}>
          {g.stops.map((s, j) => <button key={j} type="button" aria-pressed={j === i} aria-label={`Colour ${j + 1}, ${s.color}, at ${s.at}%`} onClick={() => setPick(j)} className="pix-o-focus" style={{ width: 28, height: 28, padding: 0, borderRadius: 999, border: "1px solid rgba(0,0,0,0.15)", background: s.color, boxShadow: j === i ? "0 0 0 2px var(--surface, #fff), 0 0 0 4px var(--fg1, #18181b)" : "none", cursor: "pointer" }} />)}
        </div>
        <IconButton size="sm" label="Add a colour" iconPath="M12 5v14M5 12h14" disabled={g.stops.length >= maxStops} onClick={add} />
        <IconButton size="sm" label="Remove this colour" iconPath="M5 12h14" disabled={g.stops.length <= 2} onClick={() => { setG({ ...g, stops: g.stops.filter((_, j) => j !== i) }); setPick(0); }} />
      </div>
      <ColorPicker value={stop.color} onChange={(color) => edit({ color })} style={{ width: "100%" }} />
      <Slider label="Position" value={stop.at} min={0} max={100} onChange={(at) => edit({ at })} formatValue={(n) => `${n}%`} style={{ marginTop: 16 }} />
      <Slider label="Angle" value={g.angle} min={0} max={360} step={5} onChange={(angle) => setG({ ...g, angle })} formatValue={(n) => `${n}°`} style={{ marginTop: 10 }} />
    </div>
  );
}
