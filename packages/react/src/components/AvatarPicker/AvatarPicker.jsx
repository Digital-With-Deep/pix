import * as React from "react";
import { AVATARS, AVATAR_COLORS, AVATAR_GROUPS, AVATAR_TONES, avatarSrc, avatarValue, findAvatars, parseAvatar } from "@pix-ui/css/avatars";
import { Avatar } from "../Avatar/Avatar.jsx";
import { Button } from "../Button/Button.jsx";
import { Dialog } from "../Dialog/Dialog.jsx";
import { FileUpload } from "../FileUpload/FileUpload.jsx";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Slider } from "../Slider/Slider.jsx";
import { CloseGlyph, ensureBasicsStyle, ensureStyle, pixSans, srOnly, usePixId, useControllable } from "../../internal/basics.jsx";
import { drawAvatar, openPicture, placePicture, scaleAt, zoomAt, zoomLimits } from "../../internal/avatar-crop.js";

export * from "@pix-ui/css/avatars";

const CSS = `.pix-ap-opt input:focus-visible+span,.pix-ap-swatch input:focus-visible+span{outline:2px solid var(--focus-ring,#047857);outline-offset:4px}
.pix-ap-opt>span{transition:transform 120ms var(--ease,cubic-bezier(.4,0,.2,1))}.pix-ap-opt:hover>span{transform:scale(1.06)}
.pix-ap-tab:hover{color:var(--fg1,#18181b)!important}.pix-ap-tabs{scrollbar-width:none}.pix-ap-tabs::-webkit-scrollbar{display:none}
.pix-ap-search::placeholder{color:var(--fg3,#6f6f7a);opacity:1}.pix-ap-search::-webkit-search-cancel-button{display:none}
.pix-ap-field:hover{border-color:var(--border-field-hover,#71717a)!important}.pix-ap-field:focus-within{border-color:var(--focus-ring,#047857)!important;box-shadow:0 0 0 1px var(--focus-ring,#047857)}
@media (prefers-reduced-motion:reduce){.pix-ap-opt>span{transition:none}.pix-ap-opt:hover>span{transform:none}}`;
const TYPES = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml";
const ALL = AVATAR_GROUPS.map((g) => g.id);
const hidden = { position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, opacity: 0, cursor: "inherit" };
const corner = (shape) => (shape === "square" ? "22%" : 999);
const picked = "0 0 0 2px var(--surface, #fff), 0 0 0 4px var(--fg1, #18181b)";
const text = (size, weight, ink) => ({ font: `${weight} ${size}px/1.45 ${pixSans}`, color: `var(--${ink})` });
const colorName = (c) => (AVATAR_COLORS[c] ? AVATAR_COLORS[c].label : `Brand color ${c.toUpperCase()}`);
const colorFill = (c) => (AVATAR_COLORS[c] ? AVATAR_COLORS[c].b : c);

function Swatches({ label, options, value, onChange }) {
  const name = usePixId("pix-ap-sw-");
  return (
    <div role="radiogroup" aria-label={label} style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {options.map((o) => (
        <label key={o.id} className="pix-ap-swatch" title={o.label} style={{ position: "relative", display: "block", width: 24, height: 24, cursor: "pointer" }}>
          <input type="radio" name={name} value={o.id} checked={o.id === value} onChange={() => onChange(o.id)} aria-label={o.label} style={hidden} />
          <span style={{ position: "absolute", inset: 3, borderRadius: 999, background: o.fill, boxShadow: o.id === value ? picked : "inset 0 0 0 1px rgba(24, 24, 27, 0.18)" }} />
        </label>
      ))}
    </div>
  );
}

function Presets({ list, chosen, tone, shape, onPick, label }) {
  const name = usePixId("pix-ap-");
  const grid = React.useRef(null);
  // Left and right are the browser's; up and down move a row instead of one picture.
  const onKeyDown = (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const all = Array.from(grid.current.querySelectorAll("input")), at = all.indexOf(e.target);
    const top = all[0].getBoundingClientRect().top, cols = all.filter((el) => Math.abs(el.getBoundingClientRect().top - top) < 4).length;
    const next = all[at + (e.key === "ArrowDown" ? cols : -cols)];
    if (next) { next.focus(); next.click(); }
  };
  return (
    <div ref={grid} role="radiogroup" aria-label={label} onKeyDown={onKeyDown} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(52px, 1fr))", gap: 10 }}>
      {list.map((a) => {
        const on = !!chosen && chosen.preset.id === a.id;
        const value = on ? avatarValue(a.id, chosen) : avatarValue(a.id, { tone });
        return (
          <label key={a.id} className="pix-ap-opt" title={a.name} style={{ position: "relative", display: "block", cursor: "pointer" }}>
            <input type="radio" name={name} value={a.id} checked={on} onChange={() => onPick(value, a)} aria-label={a.name} style={hidden} />
            <span style={{ display: "block", aspectRatio: "1", borderRadius: corner(shape), overflow: "hidden", boxShadow: on ? picked : undefined }}>
              <img src={avatarSrc(value)} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%" }} />
            </span>
            {on ? <span aria-hidden="true" style={{ position: "absolute", top: -2, right: -2, display: "flex", alignItems: "center", justifyContent: "center", width: 20, height: 20, borderRadius: 999, background: "var(--zinc-900, #18181b)", color: "var(--fg-inverse, #fff)", boxShadow: "0 0 0 2px var(--surface, #fff)" }}><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="M5 13l4 4L19 7" /></svg></span> : null}
          </label>
        );
      })}
    </div>
  );
}

/** Move and zoom an own picture inside the shape it will be cut to. */
function Crop({ own, setOwn, shape, colors, onReplace }) {
  const drag = React.useRef(null);
  const { picture: p } = own, limits = zoomLimits(p.w, p.h, shape === "circle"), scale = scaleAt(own.zoom, limits);
  const spot = placePicture({ w: p.w, h: p.h, scale, x: own.x, y: own.y });
  const move = (x, y) => { const at = placePicture({ w: p.w, h: p.h, scale, x, y }); setOwn({ ...own, x: at.x, y: at.y }); };
  const share = (e) => { const r = e.currentTarget.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const onKeyDown = (e) => {
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!by) return;
    e.preventDefault();
    const far = (e.shiftKey ? 0.1 : 0.02) / scale;
    move(spot.x + by[0] * far, spot.y + by[1] * far);
  };
  const pct = (n) => `${n * 100}%`;
  const bare = p.clear || spot.width < 0.999 || spot.height < 0.999;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 16 }}>
      <div tabIndex={0} role="group" aria-label="Position. Drag the picture, press a point to center it, or use the arrow keys." className="pix-o-focus" onKeyDown={onKeyDown}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); drag.current = { ...share(e), px: spot.x, py: spot.y, moved: false }; }}
        onPointerMove={(e) => { const d = drag.current; if (!d) return; const at = share(e); if (Math.abs(at.x - d.x) + Math.abs(at.y - d.y) > 0.015) d.moved = true; if (d.moved) move(d.px - (at.x - d.x) / scale, d.py - (at.y - d.y) / scale); }}
        onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && !d.moved) { const at = share(e); move(spot.x + (at.x - 0.5) / scale, spot.y + (at.y - 0.5) / scale); } }}
        onPointerCancel={() => { drag.current = null; }}
        style={{ position: "relative", flex: "0 0 clamp(140px, 45%, 200px)", aspectRatio: "1", overflow: "hidden", borderRadius: "var(--radius-lg, 6px)", background: own.background, cursor: "grab", touchAction: "none", userSelect: "none" }}>
        <img src={p.url} alt="" draggable={false} style={{ position: "absolute", maxWidth: "none", left: pct(spot.left), top: pct(spot.top), width: pct(spot.width), height: pct(spot.height) }} />
        <span aria-hidden="true" style={{ position: "absolute", inset: 0, borderRadius: corner(shape), boxShadow: "0 0 0 200px var(--pix-overlay, rgba(12, 10, 9, 0.55)), inset 0 0 0 1px rgba(255, 255, 255, 0.5)", pointerEvents: "none" }} />
      </div>
      <div style={{ flex: "1 1 120px", minWidth: 0, display: "grid", gap: 16 }}>
        <Slider label="Zoom" showValue={false} value={own.zoom} step={0.5} onChange={(zoom) => { const at = placePicture({ w: p.w, h: p.h, scale: scaleAt(zoom, limits), x: spot.x, y: spot.y }); setOwn({ ...own, zoom, x: at.x, y: at.y }); }} />
        {bare ? <div style={{ display: "grid", gap: 6 }}>
          <span style={text(13, 500, "fg1, #18181b")}>Background</span>
          <Swatches label="Background" value={own.background} onChange={(background) => setOwn({ ...own, background })}
            options={[["#ffffff", "White"], ["#18181b", "Black"], ...colors.map((c) => [c, colorName(c)]), ...["yellow", "sky", "teal", "violet", "pink"].map((c) => [AVATAR_COLORS[c].b, AVATAR_COLORS[c].label])].map(([id, l]) => ({ id, label: l, fill: id }))} />
        </div> : null}
        <div><Button variant="outline" size="sm" onClick={onReplace}>Change file</Button></div>
      </div>
    </div>
  );
}

/**
 * Choose a picture from the 80 PIX avatars, find one by a word, change its color, or use a picture of your own.
 * The value is one short string to store, such as "fox" or "orbit:teal"; `avatarSrc` turns it into an image.
 */
export function AvatarPicker({ value, defaultValue = null, onChange, groups = ALL, colors = [], shape = "circle", name, upload = true, maxSize = 10485760, label = "Picture", loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-ap-css", CSS); }, []);
  const id = usePixId("pix-ap-");
  const [current, setCurrent] = useControllable(value, defaultValue, onChange);
  const chosen = parseAvatar(current), group = chosen && AVATAR_GROUPS.find((g) => g.id === chosen.preset.group);
  const open = AVATAR_GROUPS.filter((g) => groups.includes(g.id)).sort((a, b) => groups.indexOf(a.id) - groups.indexOf(b.id));
  const tabs = [...open.map((g) => ({ id: g.id, label: g.label })), ...(upload ? [{ id: "own", label: "Your picture" }] : [])];
  const [tab, setTab] = React.useState(() => (chosen && groups.includes(chosen.preset.group) ? chosen.preset.group : tabs.length ? tabs[0].id : "own"));
  const [query, setQuery] = React.useState("");
  const [tone, setTone] = React.useState(() => (chosen && chosen.tone !== chosen.preset.tone ? chosen.tone : undefined));
  const [own, setOwn] = React.useState(null);
  const [problem, setProblem] = React.useState("");
  const rootRef = React.useRef(null), searchRef = React.useRef(null), bodyRef = React.useRef(null), files = React.useRef(null), turn = React.useRef(0), report = React.useRef(setCurrent);
  report.current = setCurrent;
  const q = query.trim(), results = q ? findAvatars(q, { groups }) : null;

  React.useEffect(() => () => { if (own) URL.revokeObjectURL(own.picture.url); }, [own && own.picture]);
  // An own picture is drawn again a moment after it moves, and handed over as a finished file.
  React.useEffect(() => {
    const mine = ++turn.current;
    if (!own) return undefined;
    const p = own.picture, scale = scaleAt(own.zoom, zoomLimits(p.w, p.h, shape === "circle"));
    const wait = setTimeout(() => {
      drawAvatar(p, placePicture({ w: p.w, h: p.h, scale, x: own.x, y: own.y }), own.background).then(
        ({ blob, src }) => { if (turn.current === mine) report.current(src, { kind: "own", name: p.name, src, blob }); },
        () => { if (turn.current === mine) setProblem("That picture couldn't be used. Try a PNG or JPG."); });
    }, own.fresh ? 0 : 120);
    return () => clearTimeout(wait);
  }, [own, shape]);
  React.useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = 0; }, [tab, q]);

  if (loading) return (
    <Skeleton label="Loading pictures" style={{ display: "grid", gap: 16, ...style }}>
      <Skeleton height={36} /><Skeleton height={14} width="60%" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(52px, 1fr))", gap: 10 }}>{Array.from({ length: 16 }, (_, i) => <Skeleton key={i} style={{ aspectRatio: "1", height: "auto", borderRadius: corner(shape) }} />)}</div>
    </Skeleton>
  );

  const choose = (next) => { const at = parseAvatar(next); setOwn(null); setProblem(""); setCurrent(next, { kind: "preset", name: at.preset.name, src: avatarSrc(next) }); };
  const take = (list) => {
    const mine = ++turn.current;
    setProblem("");
    openPicture(list[0]).then((picture) => {
      if (turn.current !== mine) { URL.revokeObjectURL(picture.url); return; }
      const limits = zoomLimits(picture.w, picture.h, shape === "circle");
      // A logo with a see-through edge starts whole, with room around it. A photo starts filling the shape.
      setOwn({ picture, zoom: picture.clear ? 0 : zoomAt(limits.cover, limits), x: picture.w / 2, y: picture.h / 2, background: "#ffffff", fresh: true });
    }, () => setProblem("That file couldn't be opened as a picture. Try a PNG or JPG."));
  };
  // The Remove button goes away with the picture, so focus moves to the open tab.
  const remove = () => {
    turn.current++;
    setOwn(null);
    setCurrent(null, null);
    const next = rootRef.current && rootRef.current.querySelector('[role="tab"][aria-selected="true"]');
    (next || searchRef.current)?.focus();
  };
  const goTo = (next) => { setQuery(""); setTab(next); };
  const onTabKey = (e) => {
    const at = tabs.findIndex((t) => t.id === tab), to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = tabs[(to + tabs.length) % tabs.length];
    setTab(next.id);
    const el = e.currentTarget.querySelector(`[data-tab="${next.id}"]`);
    if (el) { el.focus(); el.scrollIntoView?.({ block: "nearest", inline: "nearest" }); }
  };
  const colorIds = [...colors.filter((c) => /^#[0-9a-f]{6}$/i.test(c)).map((c) => c.toLowerCase()), ...Object.keys(AVATAR_COLORS)];
  const title = chosen ? chosen.preset.name : current ? (own ? own.picture.name : "Your picture") : name ? "Initials" : "No picture yet";
  const quiet = text(13, 400, "fg2, #52525b");

  return (
    <div ref={rootRef} role="group" aria-label={label} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", fontFamily: pixSans, color: "var(--fg1, #18181b)", ...style }}>
      <div className="pix-ap-field" style={{ display: "flex", alignItems: "center", gap: 8, height: 36, boxSizing: "border-box", padding: "0 4px 0 10px", background: "var(--surface, #fff)", border: "1px solid var(--border-field, #8b8b95)", borderRadius: "var(--radius-md, 4px)" }}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0, color: "var(--fg-muted, #8b8b95)" }}><path d="M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z" /></svg>
        <input ref={searchRef} type="search" className="pix-ap-search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search pictures" placeholder="Search, such as curls, fox or star" autoComplete="off"
          onKeyDown={(e) => {
            if (e.key === "Escape" && query) { e.stopPropagation(); setQuery(""); }
            if (e.key === "Enter") { e.preventDefault(); if (results && results[0]) choose(avatarValue(results[0].id, { tone })); }
          }}
          style={{ flex: 1, minWidth: 0, height: "100%", padding: 0, border: 0, outline: "none", background: "transparent", ...text(14, 400, "fg1, #18181b") }} />
        {query ? <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); if (searchRef.current) searchRef.current.focus(); }} className="pix-o-focus" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, padding: 0, border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg2, #52525b)", cursor: "pointer" }}><CloseGlyph /></button> : null}
      </div>
      <div style={{ height: 40, marginTop: 6, borderBottom: "1px solid var(--border, #e4e4e7)" }}>
        {results ? <div style={{ display: "flex", alignItems: "center", height: "100%", ...quiet }}>{results.length ? `${results.length} ${results.length === 1 ? "picture" : "pictures"} for “${q}”` : `Nothing for “${q}”`}</div> : (
          <div role="tablist" aria-label="Kinds of picture" onKeyDown={onTabKey} className="pix-ap-tabs" style={{ display: "flex", height: 41, overflowX: "auto" }}>
            {tabs.map((t) => {
              const on = t.id === tab;
              return <button key={t.id} type="button" role="tab" id={`${id}-t-${t.id}`} data-tab={t.id} aria-selected={on} aria-controls={id + "-panel"} tabIndex={on ? 0 : -1} onClick={() => goTo(t.id)} className="pix-ap-tab pix-o-focus"
                style={{ flexShrink: 0, padding: "0 10px", border: 0, borderBottom: `2px solid ${on ? "var(--fg1, #18181b)" : "transparent"}`, background: "transparent", outlineOffset: -2, whiteSpace: "nowrap", cursor: "pointer", ...text(13, on ? 600 : 500, on ? "fg1, #18181b" : "fg3, #6f6f7a") }}>{t.label}</button>;
            })}
          </div>
        )}
      </div>
      <span role="status" style={srOnly}>{results ? `${results.length} found` : ""}</span>
      <div ref={bodyRef} id={id + "-panel"} role={results ? undefined : "tabpanel"} aria-labelledby={results ? undefined : `${id}-t-${tab}`} style={{ position: "relative", height: 248, overflowY: "auto", margin: "0 -6px", padding: "14px 6px", boxSizing: "border-box" }}>
        {results && !results.length ? (
          <div style={{ display: "grid", justifyItems: "start", gap: 10 }}>
            <p style={{ margin: 0, ...quiet }}>Try one plain word for what you want to see: glasses, bear, coffee, wave.</p>
            {upload ? <Button variant="outline" size="sm" onClick={() => goTo("own")}>Use your own picture</Button> : null}
          </div>
        ) : results || tab !== "own" ? (
          <Presets label={results ? "Search results" : AVATAR_GROUPS.find((g) => g.id === tab).label} list={results || AVATARS.filter((a) => a.group === tab)} chosen={chosen} tone={tone} shape={shape} onPick={choose} />
        ) : own ? <Crop own={own} setOwn={(next) => setOwn({ ...next, fresh: false })} shape={shape} colors={colorIds.filter((c) => c[0] === "#")} onReplace={() => files.current && files.current.click()} /> : (
          <FileUpload multiple={false} accept={TYPES} maxSize={maxSize} onAdd={take} title="Drop a picture here" buttonLabel="Choose a file" hint={`PNG, JPG, WebP, GIF or SVG, up to ${Math.round(maxSize / 1048576)} MB. You can move and zoom it next.`} />
        )}
        {upload ? <input ref={files} type="file" accept={TYPES} hidden tabIndex={-1} aria-hidden="true" onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; if (f && f.size > maxSize) setProblem(`${f.name} is over ${Math.round(maxSize / 1048576)} MB.`); else if (f) take([f]); }} /> : null}
        <div role="alert">{problem ? <p style={{ margin: "10px 0 0", ...text(13, 500, "claim, #b91c1c") }}>{problem}</p> : null}</div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 16, minHeight: group && group.color ? undefined : 64, paddingTop: 14, borderTop: "1px solid var(--border, #e4e4e7)" }}>
        <Avatar src={avatarSrc(current)} name={name} title="" size={64} square={shape === "square"} />
        <div style={{ flex: 1, minWidth: 0, display: "grid", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 28 }}>
            <Avatar src={avatarSrc(current)} name={name} title="" size={24} square={shape === "square"} />
            <span role={own ? "status" : undefined} style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", ...text(14, 500, "fg1, #18181b") }}>{title}</span>
            {current ? <Button variant="ghost" size="sm" onClick={remove}>Remove</Button> : null}
          </div>
          {group && group.color ? <Swatches label="Color" value={chosen.color} onChange={(color) => choose(avatarValue(chosen.preset.id, { color, tone: chosen.tone }))} options={colorIds.map((c) => ({ id: c, label: colorName(c), fill: colorFill(c) }))} /> : null}
          {group && group.tone ? <Swatches label="Skin tone" value={chosen.tone} onChange={(next) => { setTone(next); choose(avatarValue(chosen.preset.id, { color: chosen.color, tone: next })); }} options={AVATAR_TONES.map(([fill], i) => ({ id: i + 1, label: `Skin tone ${i + 1} of 6`, fill }))} /> : null}
        </div>
      </div>
    </div>
  );
}

/** A form field: the picture in use, and a button that opens the picker in a dialog. Nothing changes until Save. */
export function AvatarField({ value, defaultValue = null, onChange, label = "Picture", hint, buttonLabel, title = "Choose a picture", saveLabel = "Save picture", disabled = false, loading = false, style, ...picker }) {
  const id = usePixId("pix-af-");
  const [current, setCurrent] = useControllable(value, defaultValue, onChange);
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState({ value: null, picture: null });
  const wrap = React.useRef(null);
  // Start on the open tab, not in the search box, so a phone doesn't raise its keyboard.
  const start = React.useMemo(() => ({ get current() { return wrap.current && wrap.current.querySelector('[role="tab"][aria-selected="true"]'); } }), []);
  const square = picker.shape === "square";
  if (loading) return <Skeleton label="Loading picture" style={{ display: "flex", alignItems: "center", gap: 16, ...style }}><Skeleton width={64} height={64} style={{ borderRadius: corner(picker.shape) }} /><Skeleton width={120} height={32} /></Skeleton>;
  const show = (next) => { if (next) setDraft({ value: current || null, picture: null }); setOpen(next); };
  return (
    <div role="group" aria-labelledby={id + "-l"} aria-describedby={hint ? id + "-h" : undefined} style={{ fontFamily: pixSans, minWidth: 0, ...style }}>
      <div id={id + "-l"} style={{ marginBottom: 8, ...text(13, 500, "fg1, #18181b") }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Avatar src={avatarSrc(current)} name={picker.name} size={64} square={square} />
        <div style={{ minWidth: 0 }}>
          <Dialog open={open} onOpenChange={show} title={title} initialFocusRef={start}
            trigger={<Button variant="outline" size="sm" disabled={disabled}>{buttonLabel || (current ? "Change picture" : "Choose a picture")}</Button>}
            footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button disabled={(draft.value || null) === (current || null)} onClick={() => { setCurrent(draft.value, draft.picture); setOpen(false); }}>{saveLabel}</Button></>}>
            <div ref={wrap}><AvatarPicker {...picker} label={title} value={draft.value} onChange={(next, picture) => setDraft({ value: next, picture })} /></div>
          </Dialog>
          {hint ? <p id={id + "-h"} style={{ margin: "6px 0 0", ...text(12, 400, "fg2, #52525b") }}>{hint}</p> : null}
        </div>
      </div>
    </div>
  );
}
