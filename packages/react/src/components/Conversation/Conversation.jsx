import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { Markdown } from "../Markdown/Markdown.jsx";
import { ensureBasicsStyle, ensureStyle, refocus, srOnly, useIsClient, usePixId } from "../../internal/basics.jsx";
import { BAR_CSS, DEFAULT_LABELS, DEFAULT_REACTIONS, MIN_GUTTER, MessageBar, ReactionChips, ReplyDraft, ReplyQuote, oneLine, partsOf, textOf } from "../../internal/message-bar.jsx";
const { useRef, useState, useEffect, useLayoutEffect } = React;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const cSans = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const cMono = "var(--font-mono, ui-monospace, Menlo, monospace)";
const NEAR = 48;

function Mark({ role, avatar, author }) {
  if (avatar) return typeof avatar === "string"
    ? <img src={avatar} alt="" width={24} height={24} style={{ borderRadius: 999, flexShrink: 0, objectFit: "cover" }} />
    : <span style={{ flexShrink: 0 }}>{avatar}</span>;
  const assistant = role !== "user";
  const initials = (author || (assistant ? "AI" : "You")).split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <span aria-hidden="true" style={{ width: 24, height: 24, borderRadius: assistant ? 3 : 999, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
      background: assistant ? "var(--zinc-900, #18181b)" : "var(--zinc-200, #e4e4e7)", color: assistant ? "var(--fg-inverse, #fff)" : "var(--fg1, #18181b)", font: `600 11px ${cSans}` }}>{initials}</span>
  );
}

function Message({ m, id, showAvatars, bar, onJump }) {
  const user = m.role === "user";
  const turn = useRef(null), head = useRef(null), body = useRef(null), float = useRef(null);
  const touch = useRef(false), over = useRef(false);
  const [on, setOn] = useState(false);
  const [part, setPart] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasParts, setHasParts] = useState(false);
  const [tooltipSide, setTooltipSide] = useState("top");
  const active = !!bar && m.role !== "system" && !m.streaming && m.hoverActions !== false;

  useEffect(() => { if (active) setHasParts(partsOf(body.current).length > 0); }, [active, m.content]);

  // Mark the chosen part, and put the bar beside it.
  useIsoLayoutEffect(() => {
    if (!active || !(on || part !== null)) return undefined;
    const el = part !== null ? partsOf(body.current)[part] : null;
    if (el) el.setAttribute("data-pix-active", "");
    const t = turn.current.getBoundingClientRect(), b = body.current.getBoundingClientRect(), scroller = bar.scroller.current;
    const view = scroller.getBoundingClientRect(), f = float.current;
    const wide = bar.wide;
    const set = (top, left, right) => { Object.assign(f.style, { top: `${top}px`, left, right }); setTooltipSide(t.top + top - view.top < 36 ? "bottom" : "top"); };
    if (user) {
      const roomAbove = !wide && b.width >= 210;
      if (roomAbove) set(b.top - t.top - 30, `${b.left - t.left}px`, "auto");
      else set(b.top - t.top, "auto", `${t.right - b.left + 8}px`);
    } else {
      const r = el ? el.getBoundingClientRect() : t;
      // A long part can start above the visible area; keep the bar where it can be seen.
      const top = Math.max(r.top - (wide || !el ? 7 : 30), Math.min(view.top + 2, r.bottom - 34));
      set(top - t.top, "auto", "0px");
    }
    return () => { if (el) el.removeAttribute("data-pix-active"); };
  }, [active, on, part, m.content, user, bar && bar.wide]); // eslint-disable-line react-hooks/exhaustive-deps

  // On touch, a tap outside the turn lets go of the chosen part.
  useEffect(() => {
    if (part === null || !touch.current) return undefined;
    const away = (e) => { if (!turn.current.contains(e.target) && !(e.target.closest && e.target.closest("[data-pix-menu]"))) setPart(null); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [part]);

  if (m.role === "system") {
    return <div role="note" style={{ alignSelf: "center", padding: "3px 10px", borderRadius: 999, background: "var(--zinc-100, #f4f4f5)", font: `400 11px ${cSans}`, color: "var(--fg3, #6f6f7a)" }}>{m.content}</div>;
  }
  const name = m.author || (user ? "You" : "Assistant");
  const target = (whole) => {
    const el = whole || part === null ? null : partsOf(body.current)[part];
    return el ? { message: m, text: textOf(el), part } : { message: m, text: m.text || (user && typeof m.content === "string" ? m.content : textOf(body.current)) };
  };
  const partAt = (node) => partsOf(body.current).findIndex((el) => el.contains(node));
  const handlers = !active ? null : {
    onPointerDown: (e) => { touch.current = e.pointerType === "touch"; },
    onPointerOver: (e) => {
      if (e.pointerType === "touch") return;
      touch.current = false;
      over.current = true;
      setOn(true);
      if (menuOpen || (float.current && float.current.contains(e.target))) return;
      const i = body.current.contains(e.target) ? partAt(e.target) : -1;
      if (i !== -1) setPart(i);
      else if (head.current && head.current.contains(e.target)) setPart(null);
    },
    onPointerLeave: (e) => { if (e.pointerType === "touch") return; over.current = false; if (!menuOpen) { setOn(false); setPart(null); } },
    onClick: (e) => {
      if (!touch.current || !body.current.contains(e.target) || e.target.closest("a,button,input,textarea,select,summary,[role=button]")) return;
      const i = partAt(e.target);
      setPart(i === -1 || i === part ? null : i);
    },
  };
  const step = (by) => {
    const all = partsOf(body.current);
    const next = by === 0 || !all.length ? null : part === null ? (by > 0 ? 0 : all.length - 1) : part + by;
    const to = next !== null && next >= 0 && next < all.length ? next : null;
    setPart(to);
    bar.say(to === null ? bar.labels.wholeMessage : `${bar.labels.part} ${to + 1} / ${all.length}: ${oneLine(textOf(all[to])).slice(0, 160)}`);
    if (to !== null) all[to].scrollIntoView({ block: "nearest" });
  };
  const menuChange = (open) => { setMenuOpen(open); if (!open && !over.current && !touch.current) { setOn(false); setPart(null); } };

  const content = typeof m.content === "string"
    ? (user
      ? <div style={{ padding: "8px 12px", borderRadius: "var(--radius-xl, 8px)", borderTopRightRadius: 2, background: "var(--zinc-100, #f4f4f5)", font: `400 13px/1.6 ${cSans}`, color: "var(--fg1, #18181b)", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{m.content}</div>
      : <Markdown text={m.content} streaming={!!m.streaming} />)
    : m.content;
  return (
    <article ref={turn} aria-label={`${name}${m.time ? `, ${m.time}` : ""}`} tabIndex={-1} data-pix-turn={id} className={active ? "pix-cv-turn" : undefined} data-side={user ? "end" : "start"} {...handlers}
      style={{ position: "relative", display: "flex", flexDirection: user ? "row-reverse" : "row", alignItems: "flex-start", gap: 10, maxWidth: "100%", outline: "none" }}>
      {showAvatars && <Mark role={m.role} avatar={m.avatar} author={m.author} />}
      <div className={active ? "pix-cv-col" : undefined} style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: user ? "flex-end" : "stretch", minWidth: 0, maxWidth: user ? "80%" : "100%", flex: user ? "0 1 auto" : 1 }}>
        {(m.author || m.time) && (
          <div ref={head} style={{ display: "flex", gap: 6, font: `400 11px ${cSans}`, color: "var(--fg3, #6f6f7a)" }}>
            {m.author && <span style={{ fontWeight: 600, color: "var(--fg2, #52525b)" }}>{m.author}</span>}
            {m.time && <span style={{ fontFamily: cMono }}>{m.time}</span>}
          </div>
        )}
        {m.replyTo && <ReplyQuote reply={m.replyTo} labels={bar ? bar.labels : DEFAULT_LABELS} onJump={onJump && onJump(m.replyTo)} />}
        <div ref={body} style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: user ? "flex-end" : "stretch", minWidth: 0, maxWidth: "100%" }}>{content}</div>
        {m.reactions && <ReactionChips message={m} target={() => target(true)} reactionOptions={bar ? bar.reactionOptions : DEFAULT_REACTIONS} onReact={bar && bar.onReact} labels={bar ? bar.labels : DEFAULT_LABELS} />}
        {active && bar.ready && (
          <div ref={float} className="pix-cv-bar" data-on={on || menuOpen ? "" : undefined}
            style={{ padding: 2, border: "1px solid var(--border, #e4e4e7)", borderRadius: "var(--radius-lg, 6px)", background: "var(--surface, #fff)", boxShadow: "var(--shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05))" }}>
            <MessageBar target={target} copyText={() => m.text || (typeof m.content === "string" ? m.content : textOf(body.current))} hintId={bar.hintId} hasParts={hasParts} onStep={step} tooltipSide={tooltipSide}
              onOpenChange={menuChange} onBlurOut={() => { if (!over.current && !touch.current) setPart(null); }} say={bar.say} labels={bar.labels}
              onReact={bar.onReact} reactionOptions={bar.reactionOptions} canReply={bar.canReply} onReply={(t) => { bar.reply(t, id, m.author || (user ? bar.labels.you : "Assistant")); setPart(null); }} menuItems={bar.menuItems} copyItems={bar.copyItems} />
          </div>
        )}
        {m.actions && !m.streaming && <div style={{ display: "flex", justifyContent: user ? "flex-end" : "flex-start" }}>{m.actions}</div>}
      </div>
    </article>
  );
}

function ConversationBase({ messages = [], children, empty, height, maxHeight, showAvatars = true, follow = true, label = "Conversation", footer, style,
  onReact, reactionOptions = DEFAULT_REACTIONS, replyTo, onReplyToChange, menuItems, copyItems = true, labels: labelsProp }) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const hoverBar = !!(onReact || onReplyToChange || menuItems);
  const styled = hoverBar || !!replyTo || messages.some((m) => m.replyTo || m.reactions);
  const ready = useIsClient();
  const hintId = usePixId("pix-cv-hint-");
  const foot = useRef(null);
  const [said, setSaid] = useState("");
  useEffect(() => { if (styled) { ensureBasicsStyle(); ensureStyle("pix-conversation-css", BAR_CSS); } }, [styled]);
  const scroller = useRef(null);
  const content = useRef(null);
  const pinned = useRef(true);
  const seen = useRef(messages.length);
  const lastTop = useRef(0);
  const [away, setAway] = useState(false);
  const [unseen, setUnseen] = useState(false);
  // Wide threads keep a margin beside each turn for the hover bar. Measured, because a container query would collapse a thread that sizes to its content.
  const [wide, setWide] = useState(false);
  useIsoLayoutEffect(() => {
    const el = scroller.current;
    if (!hoverBar || !el) return undefined;
    const measure = () => setWide(el.clientWidth - 28 >= MIN_GUTTER);
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hoverBar]);

  const toBottom = (smooth) => {
    const el = scroller.current;
    if (!el) return;
    const reduce = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth && !reduce ? "smooth" : "auto" });
  };
  // Someone filling in a form inside the thread keeps their place, even at the bottom, until they leave the field.
  const typing = () => {
    const el = document.activeElement;
    return !!el && scroller.current.contains(el) && el.matches('input, textarea, select, [role="combobox"], [contenteditable="true"]');
  };
  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR;
    // Only the reader moving up lets go of the bottom; new content below does not.
    if (near) pinned.current = true;
    else if (el.scrollTop < lastTop.current) pinned.current = false;
    lastTop.current = el.scrollTop;
    setAway(!pinned.current);
    if (near) setUnseen(false);
  };
  useIsoLayoutEffect(() => {
    if (!follow) return undefined;
    const newest = messages[messages.length - 1];
    if (newest && newest.role === "user" && newest.replyTo && messages.length > seen.current) pinned.current = true;
    seen.current = messages.length;
    if (pinned.current && !typing()) toBottom(false);
    else { pinned.current = false; setAway(true); setUnseen(true); }
    const node = content.current;
    if (!node || typeof ResizeObserver === "undefined") return undefined;
    // Only the newest turn growing counts as new; a reaction added further up does not.
    let last = 0;
    const ro = new ResizeObserver(() => {
      const now = node.lastElementChild ? node.lastElementChild.offsetHeight : 0;
      if (pinned.current && !typing()) toBottom(false);
      // A form the reader opened for editing grows too, and that is not a new message.
      else if (now > last && !pinned.current && !(typing() && node.lastElementChild.contains(document.activeElement))) setUnseen(true);
      last = now;
    });
    ro.observe(node);
    ro.observe(scroller.current);
    return () => ro.disconnect();
  }, [messages.length, follow]); // eslint-disable-line react-hooks/exhaustive-deps

  const keyOf = (m, i) => m.id || String(i);
  const reply = (t, id, author) => {
    onReplyToChange(t.part === undefined ? { id, author, text: t.text } : { id, author, text: t.text, part: t.part });
    setSaid(`${labels.replyingTo} ${author}: ${oneLine(t.text).slice(0, 160)}`);
    refocus(composer());
  };
  // Back to the turn a quote came from: scroll to it, move focus there and light up the quoted part for a moment.
  const jumpTo = (r) => {
    if (r.id === undefined || !messages.some((m, i) => keyOf(m, i) === r.id)) return undefined;
    return () => {
      const el = Array.from(scroller.current.querySelectorAll("[data-pix-turn]")).find((n) => n.getAttribute("data-pix-turn") === r.id);
      if (!el) return;
      const spot = (r.part !== undefined && partsOf(el)[r.part]) || el;
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      pinned.current = false;
      const box = scroller.current;
      box.scrollTo({ top: box.scrollTop + spot.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 4, behavior: reduce ? "auto" : "smooth" });
      refocus(el);
      spot.removeAttribute("data-pix-flash");
      void spot.offsetWidth; // restart the animation when the same quote is pressed twice
      spot.setAttribute("data-pix-flash", "");
      setTimeout(() => spot.removeAttribute("data-pix-flash"), 1800);
    };
  };
  const composer = () => foot.current && foot.current.querySelector('textarea, input:not([type="file"]):not([type="hidden"]), [contenteditable="true"]');
  const cancelReply = () => { onReplyToChange(null); refocus(composer()); };
  const bar = hoverBar ? { ready, wide, scroller, hintId, labels, reactionOptions, onReact, canReply: !!onReplyToChange, reply, menuItems, copyItems, say: setSaid } : null;

  const isEmpty = messages.length === 0 && !children;
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", minHeight: 0, height, maxHeight, fontFamily: cSans, ...style }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", flex: "1 1 auto", minHeight: 0 }}>
        <div ref={scroller} onScroll={onScroll} role="log" aria-label={label} aria-live="polite" tabIndex={0}
          style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "16px 14px", outline: "none" }}>
          <div ref={content} style={{ display: "flex", flexDirection: "column", gap: 20 }} data-pix-wide={hoverBar && wide ? "" : undefined}>
            {isEmpty && (empty || <div style={{ padding: "32px 0", textAlign: "center", font: `400 13px ${cSans}`, color: "var(--fg3, #6f6f7a)" }}>No messages yet.</div>)}
            {messages.map((m, i) => <Message key={m.id || i} id={keyOf(m, i)} m={m} showAvatars={showAvatars} bar={bar} onJump={jumpTo} />)}
            {children}
          </div>
        </div>
        {away && (
          <button type="button" onClick={() => { pinned.current = true; setAway(false); setUnseen(false); toBottom(true); }}
            style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", bottom: 12, zIndex: 3, display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 11px",
              borderRadius: 999, border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)", boxShadow: "var(--shadow-md, 0 4px 12px rgba(0,0,0,.08))",
              font: `500 12px ${cSans}`, color: "var(--fg1, #18181b)", cursor: "pointer" }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" /></svg>
            {unseen ? "New messages" : "Jump to latest"}
          </button>
        )}
      </div>
      {(footer || replyTo) && (
        <div ref={foot} style={{ padding: "10px 14px", borderTop: "1px solid var(--divider, #f4f4f5)" }}
          onKeyDown={replyTo && onReplyToChange ? (e) => { if (e.key === "Escape" && !e.defaultPrevented && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) { e.preventDefault(); cancelReply(); } } : undefined}>
          {replyTo && <ReplyDraft reply={replyTo} labels={labels} onCancel={onReplyToChange && cancelReply} />}
          {footer}
        </div>
      )}
      {hoverBar && <span id={hintId} hidden>{labels.partHint}</span>}
      {hoverBar && <span role="status" style={srOnly}>{said}</span>}
    </div>
  );
}

/**
 * A chat thread: user and assistant turns in a scrolling log that keeps the latest message in view while text streams,
 * stops following when the reader scrolls up, and offers a jump back. Turns can hold any PIX component (AIResponse,
 * ToolCall, ApprovalCard). With `onReact`, `onReplyToChange` or `menuItems`, hovering a turn shows a bar to react, reply to it or
 * to one part of it, and open a menu. With `loading`, renders a skeleton in its own footprint.
 */
export function Conversation(props) {
  if (props.loading) return <Skeleton.List rows={4} glyph twoLine style={props.style} />;
  return <ConversationBase {...props} />;
}

/**
 * The next `reactions` for a turn after someone presses `emoji`: adds the reader's own reaction or takes it back.
 * Pass `name` to keep the list of names up to date.
 */
export function toggleReaction(reactions = [], emoji, name) {
  const at = reactions.findIndex((r) => r.emoji === emoji);
  if (at === -1) return [...reactions, name ? { emoji, mine: true, by: [name] } : { emoji, mine: true, count: 1 }];
  const r = reactions[at], add = !r.mine;
  const next = { ...r, mine: add };
  if (r.by) next.by = add ? [...r.by, ...(name ? [name] : [])] : r.by.filter((n) => n !== name);
  if (r.count !== undefined || !r.by) next.count = Math.max(0, (r.count !== undefined ? r.count : 1) + (add ? 1 : -1));
  const empty = next.count !== undefined ? next.count === 0 : next.by.length === 0;
  return empty ? reactions.filter((_, i) => i !== at) : reactions.map((x, i) => (i === at ? next : x));
}
