import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, usePixId, useControllable } from "../../internal/basics.jsx";

const CSS = `.pix-ip input:focus-visible+span{outline:2px solid var(--focus-ring,#047857);outline-offset:3px}.pix-ip-act:hover{background:var(--bg-subtle,#fafafa)!important;border-color:var(--fg2,#52525b)!important}`;

/** Choose one picture from a grid, upload one, or ask for new ones to be made. For avatars, covers and picking a generated image. */
export function ImagePicker({ images = [], value, defaultValue = null, onChange, onUpload, onGenerate, generating = false, generateLabel = "Make new ones", uploadLabel = "Upload", label, hint, tile = 84, aspect = "1", shape = "square", name, disabled = false, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-ip-css", CSS); }, []);
  const id = usePixId("pix-ip-");
  const [current, setCurrent] = useControllable(value, defaultValue, onChange);
  const cols = { display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${tile}px, 1fr))`, gap: 12 }, round = shape === "circle" ? 999 : 8;
  if (loading) return <Skeleton label="Loading pictures" style={{ ...cols, ...style }}>{Array.from({ length: images.length || 6 }, (_, i) => <Skeleton key={i} style={{ aspectRatio: aspect, height: "auto", borderRadius: round }} />)}</Skeleton>;
  const act = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, width: "100%", aspectRatio: aspect, boxSizing: "border-box", padding: 6, border: "1.5px dashed var(--border-field, #8b8b95)", borderRadius: round, background: "transparent", color: "var(--fg2, #52525b)", font: `500 12px/1.3 ${pixSans}`, textAlign: "center", cursor: disabled || generating ? "not-allowed" : "pointer" };
  const Icon = ({ d }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>;
  return (
    <fieldset disabled={disabled} className="pix-ip" aria-describedby={hint ? id + "-h" : undefined} style={{ margin: 0, padding: 0, border: 0, minWidth: 0, fontFamily: pixSans, opacity: disabled ? 0.55 : 1, ...style }}>
      {label ? <legend style={{ padding: 0, marginBottom: 8, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{label}</legend> : null}
      <div style={cols}>
        {images.map((im) => {
          const on = im.id === current;
          return (
            <label key={im.id} style={{ position: "relative", display: "block", cursor: "pointer" }}>
              <input type="radio" name={name || id} value={im.id} checked={on} onChange={() => setCurrent(im.id, im)} aria-label={im.alt} style={{ position: "absolute", inset: 0, opacity: 0, margin: 0, cursor: "inherit" }} />
              <span style={{ position: "relative", display: "block", aspectRatio: aspect, borderRadius: round, boxShadow: on ? "0 0 0 2px var(--surface, #fff), 0 0 0 4px var(--fg1, #18181b)" : "0 0 0 1px var(--border-strong, #d4d4d8)", overflow: "hidden", background: im.background || "var(--bg-muted, #f4f4f5)" }}>
                {im.src ? <img src={im.src} alt="" loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : im.node || null}
              </span>
              {on ? <span aria-hidden="true" style={{ position: "absolute", top: shape === "circle" ? 0 : 6, right: shape === "circle" ? 0 : 6, display: "flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: 999, background: "var(--zinc-900, #18181b)", color: "var(--fg-inverse, #fff)", boxShadow: "0 0 0 2px var(--surface, #fff)" }}><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="M5 13l4 4L19 7" /></svg></span> : null}
            </label>
          );
        })}
        {onGenerate ? <button type="button" onClick={onGenerate} disabled={disabled || generating} aria-busy={generating || undefined} className="pix-ip-act pix-o-focus" style={act}><Icon d="M12 4l1.8 4.7L18.5 10.5l-4.7 1.8L12 17l-1.8-4.7L5.5 10.5l4.7-1.8zM18.5 16v4M16.5 18h4" />{generating ? "Making them" : generateLabel}</button> : null}
        {onUpload ? <label className="pix-ip-act" style={{ ...act, position: "relative" }}><input type="file" accept="image/*" disabled={disabled} aria-label={uploadLabel} onChange={(e) => { if (e.target.files && e.target.files[0]) onUpload(e.target.files[0]); e.target.value = ""; }} className="pix-o-focus" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "inherit" }} /><Icon d="M12 15V5M8 9l4-4 4 4M5 19h14" />{uploadLabel}</label> : null}
      </div>
      {hint ? <p id={id + "-h"} style={{ margin: "10px 0 0", font: `400 12px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{hint}</p> : null}
    </fieldset>
  );
}
