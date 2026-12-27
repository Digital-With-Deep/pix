import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { ensureBasicsStyle, ensureStyle, pixSans, pixMono, srOnly, usePixId, useControllable, refocus } from "../../internal/basics.jsx";

// Literal fallbacks follow the zinc neutral, the default theme.
const C = {
  surface: "var(--surface, #fff)", fg1: "var(--fg1, #18181b)", fg2: "var(--fg2, #52525b)", fg3: "var(--fg3, #6f6f7a)",
  border: "var(--border, #e4e4e7)", field: "var(--border-field, #8b8580)", hover: "var(--bg-muted, #f4f4f5)",
  accent: "var(--accent, #10b981)", shadow: "var(--shadow-lg, 0 10px 30px rgb(0 0 0 / 0.12))",
};

const CSS = `.pix-gs-dialog{padding:0;border:1px solid var(--border,#e4e4e7);border-radius:var(--radius-2xl,10px);background:var(--surface,#fff);color:var(--fg1,#18181b);box-shadow:var(--shadow-lg,0 10px 30px rgb(0 0 0 / .12));width:min(640px,calc(100vw - 32px));max-height:min(560px,calc(100dvh - 96px));margin:12vh auto auto;overflow:hidden}
.pix-gs-dialog::backdrop{background:rgb(0 0 0 / .4)}
.pix-gs-dialog[open]{display:flex;flex-direction:column}
.pix-gs-trigger:hover{border-color:var(--fg3,#6f6f7a)}`;

const SearchGlyph = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
);
const Enter = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M9 10l-5 5 5 5" /><path d="M20 4v7a4 4 0 0 1-4 4H4" /></svg>
);

const kbdStyle = { display: "inline-flex", alignItems: "center", gap: 2, padding: "0 5px", minWidth: 18, height: 18, borderRadius: "var(--radius-md, 4px)", border: `1px solid ${C.border}`, background: C.surface,
  font: `500 11px/16px ${pixSans}`, color: C.fg3, whiteSpace: "nowrap" };

const tokenize = (q) => q.trim().toLowerCase().split(/\s+/).filter(Boolean);
const hay = (it) => [it.label, it.description, it.group, it.id, ...(it.keywords || [])].filter((s) => typeof s === "string").join(" ").toLowerCase();

/** The label with each search word's first match in bold, underlined in the accent. */
function Highlight({ text, tokens }) {
  if (!tokens.length || typeof text !== "string") return text;
  const lower = text.toLowerCase();
  const ranges = tokens.map((t) => [lower.indexOf(t), t]).filter(([at]) => at >= 0).map(([at, t]) => [at, at + t.length]).sort((a, b) => a[0] - b[0]);
  if (!ranges.length) return text;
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

/** Sections to show for a query: recent items first when the query is empty, then groups in first-seen order. */
function sectionsFor(items, q, recent, recentLabel, maxResults) {
  const tokens = tokenize(q);
  const out = [];
  if (!tokens.length && recent && recent.length) {
    const byId = new Map(items.map((it) => [it.id, it]));
    const r = recent.map((id) => byId.get(id)).filter(Boolean);
    if (r.length) out.push({ key: "__recent", label: recentLabel, items: r });
  }
  const groups = new Map();
  let n = 0;
  for (const it of items) {
    if (tokens.length && !tokens.every((t) => hay(it).includes(t))) continue;
    if (n >= maxResults) break;
    const g = it.group || "";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(it);
    n += 1;
  }
  groups.forEach((list, g) => out.push({ key: "g:" + g, label: g, items: list }));
  return { tokens, sections: out, flat: out.flatMap((s) => s.items) };
}

function useIsMac() {
  const [mac, setMac] = React.useState(true);
  React.useEffect(() => {
    const p = (typeof navigator !== "undefined" && (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent)) || "";
    setMac(/mac|iphone|ipad|ipod/i.test(p));
  }, []);
  return mac;
}

/**
 * A search for the whole app, opened from a field-like trigger or a keyboard shortcut (Cmd+K or
 * Ctrl+K by default). It opens a modal panel with a search box and grouped results, recent items
 * first, and follows the combobox pattern: arrow keys move, Enter opens, Escape closes.
 */
export function GlobalSearch({
  items = [], onSelect, onQueryChange, recent, recentLabel = "Recent", placeholder = "Search", label = "Search",
  emptyMessage = "No results", shortcut = "k", open, defaultOpen = false, onOpenChange, maxResults = 50,
  variant = "field", width, footer, loading = false, disabled = false, style,
}) {
  React.useEffect(() => { ensureBasicsStyle(); ensureStyle("pix-gs-css", CSS); }, []);
  const id = usePixId("pix-gs-");
  const mac = useIsMac();
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [q, setQState] = React.useState("");
  const [active, setActive] = React.useState(0);
  const dialog = React.useRef(null), trigger = React.useRef(null), input = React.useRef(null), list = React.useRef(null);
  const setQ = (v) => { setQState(v); if (onQueryChange) onQueryChange(v); };

  const { tokens, sections, flat } = sectionsFor(items, q, recent, recentLabel, maxResults);
  const enabledFrom = (from, dir) => {
    for (let k = 0, i = from; k < flat.length; k++, i = (i + dir + flat.length) % flat.length) if (flat[i] && !flat[i].disabled) return i;
    return -1;
  };

  const close = () => setOpen(false);
  const show = () => { if (!disabled) setOpen(true); };

  // The global shortcut: Cmd+K on a Mac, Ctrl+K elsewhere. Pass `shortcut={false}` to turn it off.
  React.useEffect(() => {
    if (!shortcut || disabled) return;
    const onKey = (e) => {
      if (e.key && e.key.toLowerCase() === String(shortcut).toLowerCase() && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, disabled, isOpen, setOpen]);

  // A native modal dialog: the top layer, a backdrop, focus kept inside and the page made inert.
  const wasOpen = React.useRef(false);
  React.useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (isOpen && !d.open) {
      try { d.showModal(); } catch (e) { d.setAttribute("open", ""); }
      setActive(Math.max(0, enabledFrom(0, 1)));
      requestAnimationFrame(() => refocus(input.current));
    } else if (!isOpen && d.open) {
      d.close();
    }
    // Give focus back to the trigger only when the panel closes, never on first render.
    if (!isOpen && wasOpen.current) { setQState(""); refocus(trigger.current); }
    wasOpen.current = isOpen;
  }, [isOpen]);
  React.useEffect(() => { setActive(Math.max(0, enabledFrom(0, 1))); }, [q]);
  React.useEffect(() => {
    if (!isOpen || !list.current) return;
    const el = list.current.querySelector(`[data-i="${active}"]`);
    if (!el) return;
    const lr = list.current.getBoundingClientRect(), er = el.getBoundingClientRect();
    if (er.top < lr.top + 28) list.current.scrollTop -= lr.top + 28 - er.top;
    else if (er.bottom > lr.bottom - 6) list.current.scrollTop += er.bottom - (lr.bottom - 6);
  }, [active, isOpen]);

  const pick = (it) => {
    if (!it || it.disabled) return;
    close();
    if (it.onSelect) it.onSelect(it);
    if (onSelect) onSelect(it);
    if (!it.onSelect && !onSelect && it.href && typeof window !== "undefined") window.location.assign(it.href);
  };

  const onKey = (e) => {
    const len = flat.length;
    if (e.key === "ArrowDown") { e.preventDefault(); const i = enabledFrom((active + 1) % Math.max(1, len), 1); if (i >= 0) setActive(i); }
    else if (e.key === "ArrowUp") { e.preventDefault(); const i = enabledFrom((active - 1 + len) % Math.max(1, len), -1); if (i >= 0) setActive(i); }
    else if (e.key === "Enter") { e.preventDefault(); pick(flat[active]); }
  };

  if (loading) {
    return variant === "icon"
      ? <Skeleton variant="block" width={36} height={36} label="Loading search" style={style} />
      : <Skeleton variant="block" width={width || 240} height={36} label="Loading search" style={{ maxWidth: "100%", ...style }} />;
  }

  const keys = shortcut ? (mac ? ["⌘", String(shortcut).toUpperCase()] : ["Ctrl", String(shortcut).toUpperCase()]) : null;
  const shortcutText = shortcut ? `${mac ? "Command" : "Control"}+${String(shortcut).toUpperCase()}` : undefined;
  const activeId = flat[active] ? `${id}-o${active}` : undefined;
  let n = -1;

  return (
    <>
      {variant === "icon" ? (
        <button ref={trigger} type="button" onClick={show} disabled={disabled} aria-haspopup="dialog" aria-label={label} aria-keyshortcuts={shortcutText}
          title={keys ? `${label} (${keys.join(mac ? "" : "+")})` : label} className="pix-o-focus"
          style={{ display: "inline-grid", placeItems: "center", width: 36, height: 36, border: 0, borderRadius: "var(--radius-lg, 6px)", background: "transparent", color: C.fg2, cursor: disabled ? "not-allowed" : "pointer", ...style }}>
          <SearchGlyph size={18} />
        </button>
      ) : (
        <button ref={trigger} type="button" onClick={show} disabled={disabled} aria-haspopup="dialog" aria-keyshortcuts={shortcutText} className="pix-o-focus pix-gs-trigger"
          style={{ display: "flex", alignItems: "center", gap: 8, width: width || 240, maxWidth: "100%", height: 36, padding: "0 8px 0 10px", boxSizing: "border-box",
            border: `1px solid ${C.field}`, borderRadius: "var(--radius-lg, 6px)", background: C.surface, color: C.fg3, cursor: disabled ? "not-allowed" : "pointer", font: `400 13px ${pixSans}`, textAlign: "left", ...style }}>
          <SearchGlyph />
          <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{placeholder}</span>
          {keys ? <span aria-hidden="true" style={{ display: "inline-flex", gap: 4 }}>{keys.map((k) => <kbd key={k} style={kbdStyle}>{k}</kbd>)}</span> : null}
        </button>
      )}

      <dialog ref={dialog} className="pix-gs-dialog" aria-label={label}
        onCancel={(e) => { e.preventDefault(); if (q) setQ(""); else close(); }}
        onClick={(e) => { if (e.target === dialog.current) close(); }}
        onClose={() => { if (isOpen) close(); }}>
        {isOpen ? (
          <div onKeyDown={onKey} style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1, fontFamily: pixSans }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderBottom: `1px solid ${C.border}`, color: C.fg3 }}>
              <SearchGlyph size={18} />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label={label}
                role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={activeId}
                autoComplete="off" spellCheck={false} className="pix-f-control"
                style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", padding: 0, font: `400 16px ${pixSans}`, color: C.fg1 }} />
              <kbd aria-hidden="true" style={kbdStyle}>Esc</kbd>
            </div>
            <div ref={list} id={`${id}-list`} role="listbox" aria-label={label}
              style={{ flex: 1, minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "0 6px 6px", position: "relative" }}>
              {flat.length === 0 ? (
                <div style={{ padding: "28px 12px", textAlign: "center", font: `400 13px/1.5 ${pixSans}`, color: C.fg3 }}>
                  {emptyMessage}{q.trim() ? <> for <span style={{ color: C.fg1, fontWeight: 500 }}>“{q.trim()}”</span></> : null}
                </div>
              ) : sections.map((s) => {
                const headId = `${id}-h-${s.key.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
                return (
                  <div key={s.key} role="group" aria-labelledby={s.label ? headId : undefined} aria-label={s.label ? undefined : label}>
                    {s.label ? (
                      <div id={headId} role="presentation" style={{ position: "sticky", top: 0, zIndex: 1, margin: "0 -6px", padding: "10px 16px 4px", background: C.surface,
                        font: `600 11px ${pixSans}`, color: C.fg3 }}>{s.label}</div>
                    ) : <div style={{ height: 6 }} />}
                    {s.items.map((it) => {
                      n += 1;
                      const i = n, hot = i === active;
                      return (
                        <div key={`${s.key}:${it.id}`} id={`${id}-o${i}`} data-i={i} role="option" aria-selected={hot} aria-disabled={it.disabled || undefined}
                          onMouseMove={() => { if (!hot && !it.disabled) setActive(i); }} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(it)}
                          style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: "var(--radius-lg, 6px)", cursor: it.disabled ? "default" : "pointer",
                            opacity: it.disabled ? 0.55 : 1, background: hot ? C.hover : "transparent", scrollMarginTop: 28 }}>
                          {it.icon ? <span aria-hidden="true" style={{ display: "inline-flex", width: 20, justifyContent: "center", color: C.fg2, flexShrink: 0 }}>{it.icon}</span> : null}
                          <span style={{ flex: 1, minWidth: 0 }}>
                            <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `500 14px/1.4 ${it.mono ? pixMono : pixSans}`, color: C.fg1 }}>
                              <Highlight text={it.label} tokens={tokens} />
                            </span>
                            {it.description ? <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", font: `400 12px/1.45 ${pixSans}`, color: C.fg3 }}>{it.description}</span> : null}
                          </span>
                          {it.shortcut ? <kbd aria-hidden="true" style={kbdStyle}>{it.shortcut}</kbd> : null}
                          <span aria-hidden="true" style={{ display: "inline-flex", color: C.fg3, visibility: hot ? "visible" : "hidden" }}><Enter /></span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "8px 14px", borderTop: `1px solid ${C.border}`, font: `400 12px ${pixSans}`, color: C.fg3 }}>
              {footer || (
                <>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><kbd style={kbdStyle}>↑</kbd><kbd style={kbdStyle}>↓</kbd> to move</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><kbd style={kbdStyle}><Enter /></kbd> to open</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><kbd style={kbdStyle}>Esc</kbd> to close</span>
                </>
              )}
            </div>
            <span aria-live="polite" style={srOnly}>{tokens.length ? `${flat.length} ${flat.length === 1 ? "result" : "results"}` : ""}</span>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
