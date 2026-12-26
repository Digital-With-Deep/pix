import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { IconButton } from "../IconButton/IconButton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans } from "../../internal/basics.jsx";

const CSS = `.pix-cr{scrollbar-width:none;scroll-behavior:smooth}.pix-cr::-webkit-scrollbar{display:none}@media (prefers-reduced-motion:reduce){.pix-cr{scroll-behavior:auto}}`;

/** A row of slides that scrolls and snaps, for a few versions or screens to look through. It never moves on its own. */
export function Carousel({ children, label = "Slides", perView = 1, gap = 16, index, defaultIndex = 0, onIndexChange, controls = "bottom", itemLabel, loading = false, style }) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-cr-css", CSS); }, []);
  const slides = React.Children.toArray(children), n = slides.length;
  const track = React.useRef(null), frame = React.useRef(0);
  const [at, setAt] = React.useState(index != null ? index : defaultIndex);
  const pages = Math.max(1, n - Math.floor(perView) + 1);
  const to = React.useCallback((i, how) => {
    const el = track.current, s = el && el.children[i];
    if (s) el.scrollTo({ left: s.offsetLeft - el.offsetLeft, behavior: how });
  }, []);
  React.useEffect(() => { const i = index != null ? index : defaultIndex; if (i) to(i, "instant"); }, []);
  React.useEffect(() => { if (index != null && index !== at) { setAt(index); to(index); } }, [index]);
  if (loading) return <Skeleton label="Loading slides" style={{ display: "flex", gap, ...style }}>{Array.from({ length: Math.ceil(perView) }, (_, i) => <span key={i} style={{ flex: 1 }}><Skeleton height={180} /></span>)}</Skeleton>;
  const go = (i) => { const next = Math.max(0, Math.min(pages - 1, i)); setAt(next); to(next); if (onIndexChange) onIndexChange(next); };
  const onScroll = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = track.current; if (!el) return;
      const near = Array.from(el.children).reduce((b, c, i) => (Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft) < b[1] ? [i, Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft)] : b), [0, Infinity])[0];
      const next = Math.min(near, pages - 1);
      if (next !== at) { setAt(next); if (onIndexChange) onIndexChange(next); }
    });
  };
  const prev = <IconButton variant="outline" size="sm" tooltip={false} label="Previous slide" iconPath="M15 6l-6 6 6 6" disabled={at === 0} onClick={() => go(at - 1)} />;
  const next = <IconButton variant="outline" size="sm" tooltip={false} label="Next slide" iconPath="M9 6l6 6-6 6" disabled={at >= pages - 1} onClick={() => go(at + 1)} />;
  const bar = (
    <div style={{ display: "flex", alignItems: "center", gap: 10, [controls === "top" ? "marginBottom" : "marginTop"]: 12 }}>
      {pages <= 10 ? <div style={{ display: "flex", gap: 2, flex: 1 }}>{Array.from({ length: pages }, (_, i) => (
        <button key={i} type="button" onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === at ? "true" : undefined} className="pix-o-focus" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: i === at ? 30 : 20, height: 24, padding: 0, border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", cursor: "pointer" }}>
          <span style={{ width: i === at ? 20 : 8, height: 8, borderRadius: 999, background: i === at ? "var(--fg1, #18181b)" : "var(--border-field, #8b8b95)", transition: "width 150ms" }} /></button>))}</div>
        : <span style={{ flex: 1, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{at + 1} of {pages}</span>}
      {prev}{next}
    </div>
  );
  return (
    <section aria-roledescription="carousel" aria-label={label} style={{ minWidth: 0, fontFamily: pixSans, ...style }}>
      {controls === "top" && pages > 1 ? bar : null}
      <div ref={track} onScroll={onScroll} tabIndex={0} role="group" aria-label={`${label}, scrollable`} className="pix-cr pix-o-focus" onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === "ArrowRight") { e.preventDefault(); go(at + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(at - 1); } }}
        style={{ display: "flex", gap, overflowX: "auto", scrollSnapType: "x mandatory", borderRadius: "var(--radius-lg, 6px)" }}>
        {slides.map((s, i) => <div key={s.key || i} role="group" aria-roledescription="slide" aria-label={itemLabel ? itemLabel(i, n) : `${i + 1} of ${n}`} style={{ flex: `0 0 calc((100% - ${gap * (perView - 1)}px) / ${perView})`, minWidth: 0, scrollSnapAlign: "start" }}>{s}</div>)}
      </div>
      {controls === "bottom" && pages > 1 ? bar : null}
    </section>
  );
}
