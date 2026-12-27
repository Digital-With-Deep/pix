import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, pixSans, pixMono, srOnly, usePixId, useControllable, refocus } from "../../internal/basics.jsx";

// Literal fallbacks follow the zinc neutral, the default theme.
const C = {
  surface: "var(--surface, #fff)", fg1: "var(--fg1, #18181b)", fg2: "var(--fg2, #52525b)", fg3: "var(--fg3, #6f6f7a)",
  muted: "var(--fg-muted, #8b8b95)", border: "var(--border, #e4e4e7)", field: "var(--border-field, #8b8580)", divider: "var(--divider, #f4f4f5)",
  hover: "var(--bg-muted, #f4f4f5)", pill: "var(--bg-muted, #f4f4f5)", ring: "var(--focus-ring, #047857)", accent: "var(--accent, #10b981)",
  inverse: "var(--fg-inverse, #fff)", shadow: "var(--shadow-lg, 0 10px 30px rgb(0 0 0 / 0.12))",
};
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

const Chevron = ({ size = 12 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}><path d="M19 9l-7 7-7-7" /></svg>
);
const Check = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M5 13l4 4L19 7" /></svg>
);
const SearchGlyph = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
);

/** Provider mark: an icon node, or a letter tile. Decorative. */
function Glyph({ model, size = 20 }) {
  if (!model) return null;
  if (model.icon) return <span aria-hidden="true" style={{ width: size, height: size, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", color: C.fg2 }}>{model.icon}</span>;
  if (model.tile) {
    const t = typeof model.tile === "string" ? { text: model.tile } : model.tile;
    return <span aria-hidden="true" style={{ width: size, height: size, flexShrink: 0, borderRadius: "var(--radius-md, 4px)", display: "inline-flex", alignItems: "center", justifyContent: "center",
      font: `700 ${t.text.length > 2 ? 7 : size > 16 ? 9 : 8}px ${pixSans}`, background: t.color || C.fg1, color: t.color ? "#fff" : C.inverse }}>{t.text}</span>;
  }
  return null;
}

function searchText(m) {
  return [m.name, m.id, m.description, m.meta, m.group, m.badge, m.detail, ...(m.tags || []), ...(m.keywords || [])]
    .filter((s) => typeof s === "string").join(" ").toLowerCase();
}
const tokenize = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);

/** The name with each search word's first match in bold, underlined in the accent. */
function Highlight({ text, tokens }) {
  if (!tokens.length || typeof text !== "string") return text;
  const lower = text.toLowerCase();
  const ranges = [];
  tokens.forEach((t) => { const at = lower.indexOf(t); if (at >= 0) ranges.push([at, at + t.length]); });
  if (!ranges.length) return text;
  ranges.sort((a, b) => a[0] - b[0]);
  const merged = [ranges[0].slice()];
  ranges.slice(1).forEach(([s, e]) => { const last = merged[merged.length - 1]; if (s <= last[1]) last[1] = Math.max(last[1], e); else merged.push([s, e]); });
  const out = [];
  let i = 0;
  merged.forEach(([s, e], k) => {
    if (s > i) out.push(text.slice(i, s));
    out.push(<mark key={k} style={{ background: "transparent", color: "inherit", fontWeight: 700, textDecoration: "underline", textDecorationColor: C.accent, textDecorationThickness: 2, textUnderlineOffset: 2 }}>{text.slice(s, e)}</mark>);
    i = e;
  });
  if (i < text.length) out.push(text.slice(i));
  return out;
}

const pillStyle = { display: "inline-flex", alignItems: "center", padding: "1px 6px", borderRadius: "var(--radius-md, 4px)", background: C.pill, color: C.fg2, font: `500 11px/16px ${pixSans}`, whiteSpace: "nowrap" };

function Row({ m, i, id, on, hot, off, tokens, compact, onPick, onHover }) {
  const desc = m.description || m.meta;
  const tags = m.tags || [];
  const extra = off && m.disabledReason ? m.disabledReason : null;
  return (
    <div id={`${id}-o${i}`} data-i={i} role="option" aria-selected={on} aria-disabled={off || undefined}
      onMouseMove={() => { if (!off && !hot) onHover(i); }} onMouseDown={(e) => e.preventDefault()} onClick={() => !off && onPick(m)}
      style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: compact ? "6px 10px" : "8px 10px", borderRadius: "var(--radius-md, 4px)", cursor: off ? "default" : "pointer",
        opacity: off ? 0.55 : 1, background: hot && !off ? C.hover : "transparent", scrollMarginTop: 30, scrollMarginBottom: 6 }}>
      {(m.icon || m.tile) && <span style={{ paddingTop: 1, display: "flex" }}><Glyph model={m} /></span>}
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          <span title={typeof m.name === "string" ? m.name : undefined} style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `${on ? 600 : 500} 13px/1.4 ${pixSans}`, color: C.fg1 }}>
            <Highlight text={m.name} tokens={tokens} />
          </span>
          {m.badge && <span style={{ ...pillStyle, flexShrink: 0, background: "transparent", border: `1px solid ${C.border}`, padding: "0 5px", color: C.fg2 }}>{m.badge}</span>}
        </span>
        {!compact && desc && (
          <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", marginTop: 2, font: `400 12px/1.45 ${pixSans}`, color: C.fg3 }}>{desc}</span>
        )}
        {!compact && (tags.length > 0 || m.detail || extra) && (
          <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 4, marginTop: 6 }}>
            {extra ? <span style={{ font: `500 11px ${pixSans}`, color: C.fg2 }}>{extra}</span> : tags.map((t) => <span key={t} style={pillStyle}>{t}</span>)}
            {m.detail && <span style={{ font: `400 11px/16px ${pixMono}`, color: C.fg3, marginLeft: tags.length || extra ? 2 : 0, whiteSpace: "nowrap" }}>{m.detail}</span>}
          </span>
        )}
      </span>
      <span style={{ display: "flex", paddingTop: 2, color: C.fg1, visibility: on ? "visible" : "hidden" }}><Check /></span>
    </div>
  );
}

/**
 * The list half of the selector: an optional search field, grouped options and an empty state.
 * Shared by the popover and the `inline` panel.
 */
function Panel({ id, models, selectedId, onPick, canSearch, q, setQ, active, setActive, recent, recentLabel, allLabel, label, heading, searchPlaceholder,
  emptyMessage, listMax, compact, inline, footer, inputRef, listRef, onKey, autoFocusTarget, countLabel }) {
  const tokens = tokenize(q);
  const searching = tokens.length > 0;

  // Sections: recent first (when not searching), then groups in the order they first appear.
  const byId = new Map(models.map((m) => [m.id, m]));
  const sections = [];
  if (!searching && recent && recent.length) {
    const items = recent.map((rid) => byId.get(rid)).filter(Boolean);
    if (items.length) sections.push({ key: "__recent", label: recentLabel, items });
  }
  const groups = new Map();
  models.forEach((m) => {
    if (searching && !tokens.every((t) => searchText(m).includes(t))) return;
    const g = m.group || "";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(m);
  });
  groups.forEach((items, g) => sections.push({ key: "g:" + g, label: g || (sections.length ? allLabel : ""), items }));

  const flat = [];
  sections.forEach((s) => s.items.forEach((m) => flat.push(m)));
  const matchCount = searching ? flat.length : models.length;
  const activeId = flat[active] ? `${id}-o${active}` : undefined;
  let n = -1;

  return (
    <div onKeyDown={onKey} style={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
      {canSearch ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderBottom: `1px solid ${C.border}`, color: C.fg3 }}>
          <SearchGlyph />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder}
            role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={activeId}
            className="pix-f-control" autoComplete="off" spellCheck={false} data-autofocus={autoFocusTarget === "input" ? "" : undefined}
            style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", padding: 0, font: `400 13px ${pixSans}`, color: C.fg1 }} />
          {q ? (
            <button type="button" onClick={() => { setQ(""); refocus(inputRef.current); }} onMouseDown={(e) => e.preventDefault()} aria-label="Clear search" className="pix-o-focus"
              style={{ border: 0, background: "transparent", padding: "0 2px", cursor: "pointer", font: `400 11px ${pixMono}`, color: C.fg3, borderRadius: "var(--radius-sm, 2px)" }}>
              {matchCount}/{models.length}
            </button>
          ) : <span aria-hidden="true" style={{ font: `400 11px ${pixMono}`, color: C.fg3 }}>{models.length}</span>}
        </div>
      ) : heading ? (
        <div style={{ display: "flex", alignItems: "center", padding: "8px 12px 4px", font: `600 11px ${pixSans}`, textTransform: "uppercase", letterSpacing: "0.06em", color: C.fg3 }}>{heading}</div>
      ) : null}

      <div ref={listRef} id={`${id}-list`} role="listbox" aria-label={label} tabIndex={canSearch ? -1 : 0}
        aria-activedescendant={canSearch ? undefined : activeId} className={canSearch ? undefined : "pix-o-focus"} data-autofocus={autoFocusTarget === "list" ? "" : undefined}
        style={{ maxHeight: listMax, overflowY: "auto", overscrollBehavior: "contain", padding: "0 4px 4px", outline: "none", position: "relative", scrollbarWidth: "thin" }}>
        {flat.length === 0 && (
          <div style={{ padding: "18px 12px", font: `400 12px/1.5 ${pixSans}`, color: C.fg3, textAlign: "center" }}>
            {emptyMessage}{q ? <> for <span style={{ color: C.fg1, fontWeight: 500 }}>“{q.trim()}”</span></> : null}
          </div>
        )}
        {sections.map((s) => {
          const headId = `${id}-h-${s.key.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
          const rows = s.items.map((m) => {
            n += 1;
            const i = n;
            return <Row key={`${s.key}:${m.id}`} m={m} i={i} id={id} on={m.id === selectedId} hot={i === active} off={!!m.disabled}
              tokens={tokens} compact={compact} onPick={onPick} onHover={setActive} />;
          });
          if (!s.label) return <div key={s.key} role="group" aria-label={label} style={{ paddingTop: 4 }}>{rows}</div>;
          return (
            <div key={s.key} role="group" aria-labelledby={headId}>
              <div id={headId} role="presentation" style={{ position: "sticky", top: 0, zIndex: 1, display: "flex", alignItems: "center", gap: 6, margin: "0 -4px", padding: "8px 14px 4px",
                background: C.surface, font: `600 11px ${pixSans}`, textTransform: "uppercase", letterSpacing: "0.06em", color: C.fg3 }}>
                <span style={{ flex: 1 }}>{s.label}</span>
                <span aria-hidden="true" style={{ font: `400 11px ${pixMono}`, letterSpacing: 0, textTransform: "none" }}>{s.items.length}</span>
              </div>
              {rows}
            </div>
          );
        })}
      </div>
      {footer && <div style={{ borderTop: `1px solid ${C.divider}`, padding: "6px 8px", font: `400 12px ${pixSans}`, color: C.fg2 }}>{footer}</div>}
      <span aria-live="polite" style={srOnly}>{searching ? countLabel(matchCount) : ""}</span>
    </div>
  );
}

/** Flatten the shown options the same way Panel does, for keyboard movement outside it. */
function shownList(models, q, recent) {
  const tokens = tokenize(q);
  const searching = tokens.length > 0;
  const byId = new Map(models.map((m) => [m.id, m]));
  const out = [];
  if (!searching && recent && recent.length) recent.forEach((rid) => { const m = byId.get(rid); if (m) out.push(m); });
  const groups = new Map();
  models.forEach((m) => {
    if (searching && !tokens.every((t) => searchText(m).includes(t))) return;
    const g = m.group || "";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(m);
  });
  groups.forEach((items) => items.forEach((m) => out.push(m)));
  return out;
}

function ModelSelectorBase({
  models = [], value, defaultValue, onChange, open, defaultOpen = false, onOpenChange,
  searchable = "auto", searchThreshold = 8, searchPlaceholder, emptyMessage = "No models match",
  recent, recentLabel = "Recent", allLabel = "All models", label = "Model", heading, footer,
  placement = "auto", align = "start", menuWidth = 340, maxHeight = 380, size = "md", width,
  compact = false, inline = false, disabled = false, style,
}) {
  React.useEffect(ensureBasicsStyle, []);
  const id = usePixId("pix-model-");
  const first = models.find((m) => !m.disabled) || models[0];
  const [selectedId, setSelected] = useControllable(value, defaultValue !== undefined ? defaultValue : first && first.id, onChange);
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const showPanel = inline || isOpen;
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [pos, setPos] = React.useState(null);
  const room = pos ? pos.room : null;
  const host = React.useRef(null), trigger = React.useRef(null), pop = React.useRef(null), inputRef = React.useRef(null), listRef = React.useRef(null);
  const userOpened = React.useRef(false);
  const typed = React.useRef({ text: "", at: 0 });

  const canSearch = searchable === true || (searchable === "auto" && models.length > searchThreshold);
  const selected = models.find((m) => m.id === selectedId) || first;
  const shown = shownList(models, q, recent);
  const firstEnabled = (from, dir) => {
    for (let k = 0, i = from; k < shown.length; k++, i = (i + dir + shown.length) % shown.length) if (shown[i] && !shown[i].disabled) return i;
    return -1;
  };
  const startIndex = () => {
    const at = shown.findIndex((m) => m.id === selectedId);
    return at >= 0 ? at : Math.max(0, firstEnabled(0, 1));
  };

  const close = (back) => { setOpen(false); setQ(""); if (back) refocus(trigger.current); };
  const openMenu = (seed) => {
    if (disabled || !models.length) return;
    userOpened.current = true;
    if (typeof seed === "string" && canSearch) setQ(seed);
    setOpen(true);
  };
  const pick = (m) => {
    if (!m || m.disabled) return;
    if (m.id !== selectedId) setSelected(m.id, m);
    if (!inline) close(true);
  };

  // The open list sits in the top layer (the popover API) with fixed coordinates taken from the trigger,
  // so a card with overflow: hidden, a scroll area or a z-index stack around it can never clip it.
  // Pick the side with more room, shrink the list to fit it, and keep the list inside the viewport.
  const place = () => {
    if (typeof window === "undefined" || !trigger.current) return;
    const r = trigger.current.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight;
    const below = vh - r.bottom - 12, above = r.top - 12;
    const want = maxHeight + (canSearch ? 50 : 34) + (footer ? 36 : 0);
    const s = placement === "top" || placement === "bottom" ? placement : below >= Math.min(want, 280) || below >= above ? "bottom" : "top";
    const w = (pop.current && pop.current.offsetWidth) || 0;
    const next = {
      side: s, room: s === "bottom" ? below : above,
      left: Math.round(Math.max(16, Math.min(align === "end" ? r.right - w : r.left, vw - w - 16))),
      top: s === "bottom" ? Math.round(r.bottom + 6) : "auto", bottom: s === "top" ? Math.round(vh - r.top + 6) : "auto",
    };
    setPos((p) => (p && p.side === next.side && p.room === next.room && p.left === next.left && p.top === next.top && p.bottom === next.bottom ? p : next));
  };

  // When the popover opens: lift it into the top layer, place it, and move focus in.
  useIsoLayoutEffect(() => {
    if (inline) return;
    if (!isOpen) { setPos(null); return; }
    setActive(startIndex());
    const el = pop.current;
    if (el && typeof el.showPopover === "function") try { if (!el.matches(":popover-open")) el.showPopover(); } catch (e) { /* not connected yet, or no top layer: fixed position still applies */ }
    place();
    if (userOpened.current) {
      userOpened.current = false;
      const target = canSearch ? inputRef.current : listRef.current;
      if (target) try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    }
  }, [isOpen]);
  React.useEffect(() => {
    if (inline || !isOpen) return;
    const away = (e) => { if (host.current && !host.current.contains(e.target)) close(false); };
    // Follow the trigger when anything scrolls or the window resizes, once per frame.
    let frame = 0;
    const follow = (e) => {
      if (e && e.type === "scroll" && pop.current && e.target instanceof Node && pop.current.contains(e.target)) return;
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; place(); });
    };
    document.addEventListener("pointerdown", away);
    window.addEventListener("scroll", follow, { capture: true, passive: true });
    window.addEventListener("resize", follow, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("scroll", follow, { capture: true });
      window.removeEventListener("resize", follow);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [isOpen, inline]);
  React.useEffect(() => { if (showPanel) setActive(q ? Math.max(0, firstEnabled(0, 1)) : startIndex()); }, [q]);
  React.useEffect(() => {
    if (!showPanel || !listRef.current) return;
    // Scroll only the list (never the page or a card around it), keeping the row clear of the sticky group heading.
    const list = listRef.current, el = list.querySelector(`[data-i="${active}"]`);
    if (!el) return;
    const lr = list.getBoundingClientRect(), er = el.getBoundingClientRect();
    if (er.top < lr.top + 30) list.scrollTop -= lr.top + 30 - er.top;
    else if (er.bottom > lr.bottom - 6) list.scrollTop += er.bottom - (lr.bottom - 6);
  }, [active, showPanel]);

  const move = (to) => { if (to >= 0) setActive(to); };
  const onKey = (e) => {
    const len = shown.length;
    if (e.key === "ArrowDown") { e.preventDefault(); move(firstEnabled((active + 1) % Math.max(1, len), 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(firstEnabled((active - 1 + len) % Math.max(1, len), -1)); }
    else if (e.key === "PageDown") { e.preventDefault(); move(firstEnabled(Math.min(len - 1, active + 8), 1)); }
    else if (e.key === "PageUp") { e.preventDefault(); move(firstEnabled(Math.max(0, active - 8), -1)); }
    else if ((e.key === "Home" || e.key === "End") && (!canSearch || !q)) { e.preventDefault(); move(e.key === "Home" ? firstEnabled(0, 1) : firstEnabled(len - 1, -1)); }
    else if (e.key === "Enter" || (e.key === " " && !canSearch)) { e.preventDefault(); pick(shown[active]); }
    else if (e.key === "Escape" && !inline) {
      e.preventDefault(); e.stopPropagation();
      if (canSearch && q) setQ(""); else close(true);
    }
    else if (e.key === "Tab" && !inline) close(false);
    else if (!canSearch && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Typeahead on short lists: jump to the next model whose name starts with what was typed.
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const t = typed.current.text;
      const from = t.length > 1 ? active : active + 1;
      for (let k = 0; k < len; k++) {
        const i = (from + k) % len;
        const m = shown[i];
        if (m && !m.disabled && String(m.name).toLowerCase().startsWith(t)) { setActive(i); break; }
      }
    }
  };

  const countLabel = (count) => `${count} ${count === 1 ? "model" : "models"}`;
  const placeholder = searchPlaceholder || `Search ${models.length} models`;
  const listMax = room ? Math.max(140, Math.min(maxHeight, room - (canSearch ? 50 : 34) - (footer ? 36 : 0))) : maxHeight;
  const panelProps = {
    id, models, selectedId, onPick: pick, canSearch, q, setQ, active, setActive, recent, recentLabel, allLabel, label,
    heading: heading === undefined ? label : heading, searchPlaceholder: placeholder, emptyMessage, compact, inline, footer, inputRef, listRef, onKey, countLabel,
  };

  if (inline) {
    return (
      <div style={{ width: width || "100%", maxWidth: "100%", boxSizing: "border-box", background: C.surface, border: `1px solid ${C.border}`, borderRadius: "var(--radius-lg, 6px)", overflow: "hidden", fontFamily: pixSans, ...style }}>
        <Panel {...panelProps} listMax={maxHeight} />
      </div>
    );
  }
  if (!models.length) return null;

  const sm = size === "sm";
  const triggerStyle = sm
    ? { display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 8px", minHeight: 28, boxSizing: "border-box", border: `1px solid ${C.border}`, borderRadius: "var(--radius-md, 4px)", background: C.surface,
        cursor: disabled ? "not-allowed" : "pointer", font: `500 11px ${pixSans}`, color: C.fg2, maxWidth: width || 220 }
    : { display: "flex", alignItems: "center", gap: 8, width: width || "100%", minWidth: 200, height: 36, padding: "0 10px", boxSizing: "border-box", border: `1px solid ${isOpen ? C.ring : C.field}`,
        boxShadow: isOpen ? `0 0 0 1px ${C.ring}` : "none", borderRadius: "var(--radius-md, 4px)", background: C.surface, cursor: disabled ? "not-allowed" : "pointer", font: `500 13px ${pixSans}`, color: C.fg1, textAlign: "left" };

  return (
    <div ref={host} style={{ position: "relative", display: sm || !width ? "inline-block" : "block", width: sm ? undefined : width, fontFamily: pixSans, ...style }}>
      <button ref={trigger} type="button" className="pix-o-focus" disabled={disabled}
        aria-haspopup="listbox" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-list` : undefined} aria-label={selected ? `${label}: ${selected.name}` : label}
        onClick={() => (isOpen ? close(false) : openMenu())}
        onKeyDown={(e) => {
          if (isOpen) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openMenu(); }
          else if (canSearch && e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); openMenu(e.key); }
        }}
        style={{ ...triggerStyle, opacity: disabled ? 0.6 : 1 }}>
        {selected && (selected.icon || selected.tile) && <Glyph model={selected} size={sm ? 14 : 18} />}
        <span style={{ flex: sm ? undefined : 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{selected ? selected.name : label}</span>
        <span style={{ color: C.muted, display: "flex", transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 150ms" }}><Chevron size={sm ? 12 : 14} /></span>
      </button>
      {isOpen && (
        <div ref={pop} popover="manual" className="pix-o-fade" style={{ position: "fixed", zIndex: 1000, top: pos ? pos.top : 0, bottom: pos ? pos.bottom : "auto", left: pos ? pos.left : 0, right: "auto",
          margin: 0, padding: 0, width: menuWidth, height: "auto", maxWidth: "calc(100vw - 32px)", boxSizing: "border-box", color: C.fg1, background: C.surface,
          border: `1px solid ${C.border}`, borderRadius: "var(--radius-lg, 6px)", boxShadow: C.shadow, overflow: "hidden" }}>
          <Panel {...panelProps} listMax={listMax} autoFocusTarget={canSearch ? "input" : "list"} />
        </div>
      )}
    </div>
  );
}

/** With `loading`, renders a skeleton in this component's own footprint instead of its content. */
export function ModelSelector(props) {
  if (props.loading) {
    if (props.inline) {
      return <Skeleton.List rows={5} glyph twoLine style={{ width: props.width || "100%", ...props.style }} />;
    }
    const sm = props.size === "sm";
    return <Skeleton label="Loading models" width={sm ? 120 : props.width || 220} height={sm ? 28 : 36} style={props.style} />;
  }
  return <ModelSelectorBase {...props} />;
}
