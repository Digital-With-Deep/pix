"use client";
import * as React from "react";
import { TextField, Select } from "@pix-ui/react";
import { ensureIconStyles, ICON_ANIMATIONS, type IconAnimation } from "@pix-ui/icons";
import type { IconEntry } from "@pix-ui/icons/catalog";

const PAGE = 240;
const sans = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const mono = "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)";

type Filter = "all" | "pix" | "intent";
type AnimChoice = "none" | IconAnimation;

/** Rank: exact name, name prefix, name contains, then tags. Every word of the query must match. */
function search(icons: IconEntry[], query: string, filter: Filter): IconEntry[] {
  const pool = filter === "pix" ? icons.filter((i) => i.source === "pix") : filter === "intent" ? icons.filter((i) => i.intent) : icons;
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return filter !== "all" ? pool : [...pool.filter((i) => i.source === "pix"), ...pool.filter((i) => i.source !== "pix")];
  const q = words.join("-");
  const scored: { i: IconEntry; s: number }[] = [];
  for (const i of pool) {
    const hay = i.name + " " + i.tags.join(" ") + (i.intent ? " " + i.intent.toLowerCase() : "");
    if (!words.every((w) => hay.includes(w))) continue;
    const s = i.name === q ? 0 : i.name.startsWith(q) ? 1 : i.name.includes(q) ? 2 : words.every((w) => i.name.includes(w)) ? 3 : 4;
    scored.push({ i, s });
  }
  return scored.sort((a, b) => a.s - b.s || a.i.name.length - b.i.name.length || a.i.name.localeCompare(b.i.name)).map((x) => x.i);
}

function iconClass(entry: IconEntry, anim: AnimChoice, trigger: string) {
  // Icons without an intent of their own bounce instead, as the React icons do.
  const a = anim === "intent" && !entry.intent ? "bounce" : anim;
  return "pix-icon pix-icon-" + entry.name + (a === "none" ? "" : ` pix-icon--${a} pix-icon--${trigger}`);
}
function innerSvg(entry: IconEntry, anim: AnimChoice) {
  return anim === "draw" || anim === "intent" ? entry.svg.replace(/\/>/g, ' pathLength="1"/>') : entry.svg;
}
function fullSvg(entry: IconEntry, size: number, stroke: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${entry.svg}</svg>`;
}

function Glyph({ entry, size, stroke, anim, trigger, replay = 0 }: { entry: IconEntry; size: number; stroke: number; anim: AnimChoice; trigger: string; replay?: number }) {
  return (
    <svg key={replay} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
      className={iconClass(entry, anim, trigger)} dangerouslySetInnerHTML={{ __html: innerSvg(entry, anim) }} />
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = React.useState(false);
  return (
    <button type="button" className="pix-icon-gallery-btn" onClick={async () => {
      try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked: leave the text selectable below */ }
      setDone(true); setTimeout(() => setDone(false), 1400);
    }}>
      {done ? "Copied" : label}
    </button>
  );
}

const GALLERY_CSS = `
.pix-icon-gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px}
.pix-icon-gallery-cell{content-visibility:auto;contain-intrinsic-size:auto 88px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;height:88px;padding:8px 4px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--fg1,#1c1917);cursor:pointer;font:400 11px/1.3 ${mono}}
.pix-icon-gallery-cell span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--fg2,#57534e)}
.pix-icon-gallery-cell:hover{background:var(--bg-subtle,#fafaf9);border-color:var(--border,#e4e4e7)}
.pix-icon-gallery-cell[aria-pressed=true]{background:var(--bg-muted,#f4f4f5);border-color:var(--border-strong,#d6d3d1)}
.pix-icon-gallery-cell:focus-visible,.pix-icon-gallery-btn:focus-visible{outline:2px solid var(--focus-ring,#047857);outline-offset:2px}
.pix-icon-gallery-btn{font:500 12px/1 ${sans};padding:7px 10px;border-radius:6px;border:1px solid var(--border-field,#8b8580);background:var(--surface,#fff);color:var(--fg1,#1c1917);cursor:pointer}
.pix-icon-gallery-btn:hover{background:var(--bg-subtle,#fafaf9)}
`;

export function IconGallery() {
  const [icons, setIcons] = React.useState<IconEntry[] | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [anim, setAnim] = React.useState<AnimChoice>("none");
  const [size, setSize] = React.useState(24);
  const [stroke, setStroke] = React.useState(1.75);
  const [limit, setLimit] = React.useState(PAGE);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [replay, setReplay] = React.useState(0);
  const deferredQuery = React.useDeferredValue(query);

  React.useEffect(() => {
    ensureIconStyles();
    let live = true;
    // The catalog is its own chunk, fetched after the page is up, so the docs page stays light.
    import("@pix-ui/icons/catalog").then((m) => { if (live) setIcons(m.icons); }, () => { if (live) setFailed(true); });
    // Every icon's own animation, for the "Its own" choice. Loaded here, not on every docs page.
    import("@pix-ui/icons/intents").then((m) => {
      if (document.getElementById("pix-icon-gallery-intents")) return;
      const s = document.createElement("style");
      s.id = "pix-icon-gallery-intents";
      s.textContent = Object.values(m.intentStyles).join("");
      document.head.appendChild(s);
    }, () => {});
    return () => { live = false; };
  }, []);
  React.useEffect(() => { setLimit(PAGE); }, [deferredQuery, filter]);

  const results = React.useMemo(() => (icons ? search(icons, deferredQuery, filter) : []), [icons, deferredQuery, filter]);
  const current = (selected && icons?.find((i) => i.name === selected)) || null;
  const gridTrigger = "hover";

  const animOptions = [{ value: "none", label: "No animation" }, ...Object.keys(ICON_ANIMATIONS).map((a) => ({ value: a, label: a === "intent" ? "Its own (intent)" : a[0].toUpperCase() + a.slice(1), description: a === "intent" ? "What the icon means, acted out" : `Default: ${ICON_ANIMATIONS[a as IconAnimation]}` }))];
  const jsxProps = [size !== 20 ? ` size={${size}}` : "", stroke !== 1.75 ? ` strokeWidth={${stroke}}` : "", anim !== "none" ? ` animation="${anim}"` : ""].join("");

  return (
    <div style={{ fontFamily: sans, margin: "16px 0", border: "1px solid var(--border, #e4e4e7)", borderRadius: 8, background: "var(--surface, #fff)", color: "var(--fg1, #1c1917)" }}>
      <style>{GALLERY_CSS}</style>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) repeat(auto-fit, minmax(130px, 1fr))", gap: 12, padding: 16, borderBottom: "1px solid var(--border, #e4e4e7)", alignItems: "end" }}>
        <TextField label="Search icons" type="search" placeholder="Try arrow, agent, loader, chart" value={query} onChange={(v: string) => setQuery(v)} />
        <Select label="Show" value={filter} onChange={(v) => setFilter(v as Filter)} options={[{ value: "all", label: "All icons" }, { value: "pix", label: "PIX originals" }, { value: "intent", label: "With their own animation" }]} />
        <Select label="Animation on hover" value={anim} onChange={(v) => { setAnim(v as AnimChoice); setReplay((r) => r + 1); }} options={animOptions} />
        <Select label="Size" value={String(size)} onChange={(v) => setSize(Number(v))} options={[16, 20, 24, 32].map((s) => ({ value: String(s), label: `${s}px` }))} />
        <Select label="Stroke" value={String(stroke)} onChange={(v) => setStroke(Number(v))} options={[1.25, 1.5, 1.75, 2].map((s) => ({ value: String(s), label: String(s) }))} />
      </div>

      {current ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center", padding: 16, borderBottom: "1px solid var(--border, #e4e4e7)", background: "var(--bg-subtle, #fafaf9)" }}>
          <div style={{ width: 96, height: 96, display: "grid", placeItems: "center", borderRadius: 8, border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)" }}>
            <Glyph entry={current} size={48} stroke={stroke} anim={anim} trigger="loop" replay={replay} />
          </div>
          <div style={{ flex: "1 1 260px", minWidth: 0 }}>
            <div style={{ font: `600 15px/1.3 ${mono}` }}>{current.component}</div>
            <div style={{ font: `400 13px/1.5 ${sans}`, color: "var(--fg2, #57534e)", marginTop: 2 }}>
              <span style={{ fontFamily: mono }}>{current.name}</span> · {current.source === "pix" ? "PIX original" : "Lucide"}{current.intent ? " · Its own animation: " + current.intent.toLowerCase() : ""}{current.tags.length ? " · " + current.tags.slice(0, 6).join(", ") : ""}
            </div>
            <code style={{ display: "block", marginTop: 10, font: `400 12px/1.5 ${mono}`, color: "var(--fg1, #1c1917)", overflowX: "auto", whiteSpace: "nowrap" }}>
              {`import { ${current.component} } from "@pix-ui/icons";`}<br />{`<${current.component}${jsxProps} />`}
            </code>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <CopyButton label="Copy import" text={`import { ${current.component} } from "@pix-ui/icons";`} />
            <CopyButton label="Copy JSX" text={`<${current.component}${jsxProps} />`} />
            <CopyButton label="Copy SVG" text={fullSvg(current, size, stroke)} />
            {anim !== "none" ? <button type="button" className="pix-icon-gallery-btn" onClick={() => setReplay((r) => r + 1)}>Replay</button> : null}
          </div>
        </div>
      ) : null}

      <div style={{ padding: 16 }}>
        <div aria-live="polite" style={{ font: `400 13px/1.4 ${sans}`, color: "var(--fg2, #57534e)", marginBottom: 12 }}>
          {failed ? "The icon catalog didn't load. Reload the page to try again."
            : !icons ? "Loading icons…"
            : `${results.length.toLocaleString("en-US")} ${results.length === 1 ? "icon" : "icons"}${deferredQuery ? ` for “${deferredQuery}”` : ""}. Select one for its import and SVG.`}
        </div>
        {!icons && !failed ? (
          <div className="pix-icon-gallery-grid" aria-hidden="true">
            {Array.from({ length: 24 }, (_, k) => <div key={k} style={{ height: 88, borderRadius: 8, background: "var(--bg-muted, #f4f4f5)" }} />)}
          </div>
        ) : (
          <div className="pix-icon-gallery-grid">
            {results.slice(0, limit).map((i) => (
              <button key={i.name} type="button" className="pix-icon-gallery-cell" aria-pressed={selected === i.name} aria-label={i.name}
                title={i.name} onClick={() => { setSelected(selected === i.name ? null : i.name); setReplay((r) => r + 1); }}>
                <Glyph entry={i} size={size} stroke={stroke} anim={anim} trigger={gridTrigger} />
                <span aria-hidden="true">{i.name}</span>
              </button>
            ))}
          </div>
        )}
        {results.length > limit ? (
          <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
            <button type="button" className="pix-icon-gallery-btn" onClick={() => setLimit((l) => l + PAGE * 2)}>
              Show more ({(results.length - limit).toLocaleString("en-US")} left)
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
