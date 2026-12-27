// The hover bar, reply quotes and reaction chips of Conversation. Internal: Conversation exposes them through props.
import * as React from "react";
import { Tooltip } from "../components/Tooltip/Tooltip.jsx";
import { FloatingMenu } from "./floating-menu.jsx";
import { copyToClipboard } from "./clipboard.js";
import { pixSans, pixMono } from "./basics.jsx";

const I_REACT = "M20.5 10.5A8.5 8.5 0 1113.5 3.6M8.5 14.5s1.3 1.8 3.5 1.8 3.5-1.8 3.5-1.8M9 9.5h.01M15 9.5h.01M19 2v6M16 5h6";
const I_REPLY = "M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11";
const I_MORE = "M5 12h.01M12 12h.01M19 12h.01";
const I_CHECK = "M5 13l4 4L19 7";
const I_ALERT = "M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z";
const I_CLOSE = "M6 6l12 12M18 6L6 18";

export const DEFAULT_REACTIONS = [
  { emoji: "👍", label: "Thumbs up" }, { emoji: "👎", label: "Thumbs down" }, { emoji: "✅", label: "Done" },
  { emoji: "👀", label: "Looking" }, { emoji: "❤️", label: "Heart" }, { emoji: "🎉", label: "Celebrate" },
];

export const DEFAULT_LABELS = {
  toolbar: "Message actions", react: "React", reply: "Reply", more: "More", copyPart: "Copy this part", copyMessage: "Copy message",
  copied: "Copied", copyFailed: "Couldn't copy", replyingTo: "Replying to", inReplyTo: "In reply to", cancelReply: "Cancel reply",
  reactions: "Reactions", you: "you", partHint: "Press Up or Down to choose one part of the message", part: "Part", wholeMessage: "Whole message",
};

// The bar floats beside the turn on wide threads and over its corner on narrow ones. Without hover it becomes a row under the turn.
// 560 is also MIN_GUTTER below: keep them the same.
export const MIN_GUTTER = 560;
export const BAR_CSS = `.pix-cv-bar{position:absolute;opacity:0;pointer-events:none;transition:opacity 120ms}
.pix-cv-bar[data-on],.pix-cv-bar:has(:focus-visible){opacity:1;pointer-events:auto;z-index:2}
.pix-cv-btn:hover,.pix-cv-btn[aria-expanded="true"]{background:var(--bg-muted,#f4f4f5)!important;color:var(--fg1,#18181b)!important}
[data-pix-active]{background:var(--bg-muted,#f4f4f5);box-shadow:0 0 0 5px var(--bg-muted,#f4f4f5);border-radius:1px}
:is(p,h3,h4,h5,h6,blockquote)[data-pix-active]{width:fit-content}
li[data-pix-active]{box-shadow:0 0 0 2px var(--bg-muted,#f4f4f5)}
[data-pix-flash]{animation:pix-cv-flash 1.8s ease-out}@keyframes pix-cv-flash{0%,55%{background:var(--accent-bg,#ecfdf5);box-shadow:0 0 0 5px var(--accent-bg,#ecfdf5)}100%{background:transparent;box-shadow:0 0 0 5px transparent}}
.pix-cv-quote:not(:disabled):hover{color:var(--fg1,#18181b)!important}
.pix-cv-chip:not(:disabled):hover{border-color:var(--border-field,#8b8b95)!important}
@media (hover:hover){@container pix-cv (min-width:560px){.pix-cv-turn[data-side="start"]{padding-right:112px}.pix-cv-turn[data-side="end"]>.pix-cv-col{max-width:min(80%,calc(100% - 146px))!important}}}
@media (hover:none){.pix-cv-bar{position:static!important;opacity:1;pointer-events:auto;margin:0 0 -10px -8px;border-color:transparent!important;background:transparent!important;box-shadow:none!important}
.pix-cv-turn[data-side="end"] .pix-cv-bar{margin:0 -8px -10px 0}.pix-cv-btn{width:40px!important;height:40px!important}.pix-cv-chip{min-height:32px}}
@media (prefers-reduced-motion:reduce){.pix-cv-bar{transition:none}[data-pix-flash]{animation:none;background:var(--accent-bg,#ecfdf5);box-shadow:0 0 0 5px var(--accent-bg,#ecfdf5)}}`;

const Icon = ({ d, size = 15, width = 2 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flexShrink: 0 }}><path d={d} /></svg>
);

/** The parts of a turn a person can point at: Markdown blocks (each item of a list) and anything marked `data-pix-part`. */
export function partsOf(body) {
  if (!body) return [];
  const all = Array.from(body.querySelectorAll("[data-pix-markdown] > :not(hr):not(ul):not(ol), [data-pix-markdown] > ul > li, [data-pix-markdown] > ol > li, [data-pix-part]"));
  return all.length > 1 ? all : [];
}

export const textOf = (el) => (el ? (el.innerText !== undefined ? el.innerText : el.textContent) || "" : "").trim();
export const oneLine = (text) => String(text || "").replace(/\s+/g, " ").trim();

/** React, reply and more, as one toolbar with one tab stop. Up and Down choose a part of the message. */
export function MessageBar({ target, copyText, reactionOptions, onReact, canReply, onReply, menuItems, copyItems, labels, hintId, hasParts, onStep, onOpenChange, onBlurOut, say, tooltipSide }) {
  const bar = React.useRef(null);
  const [stop, setStop] = React.useState(0);
  const [open, setOpenState] = React.useState(null); // { kind, anchor, target }
  const [copied, setCopied] = React.useState(null);
  const timer = React.useRef(0);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const setOpen = (next) => { setOpenState(next); onOpenChange(!!next); };

  const copy = async (text) => {
    const ok = await copyToClipboard(text);
    setCopied(ok ? "ok" : "failed");
    say(ok ? labels.copied : labels.copyFailed);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 2000);
  };
  const itemsFor = (t) => {
    const own = (typeof menuItems === "function" ? menuItems(t) : menuItems) || [];
    const ours = copyItems ? [t.part !== undefined && { label: labels.copyPart, onSelect: () => copy(t.text) }, { label: labels.copyMessage, onSelect: () => copy(copyText()) }].filter(Boolean) : [];
    return ours.length && own.length ? [...ours, { separator: true }, ...own] : [...ours, ...own];
  };
  const toggle = (kind) => (e) => setOpen(open && open.kind === kind ? null : { kind, anchor: e.currentTarget, target: target() });

  const more = copied === "ok" ? [labels.copied, I_CHECK] : copied ? [labels.copyFailed, I_ALERT] : [labels.more, I_MORE];
  const buttons = [
    onReact && { key: "react", label: labels.react, icon: I_REACT, onClick: toggle("react"), menu: true },
    canReply && { key: "reply", label: labels.reply, icon: I_REPLY, onClick: () => onReply(target()) },
    (copyItems || menuItems) && { key: "more", label: labels.more, tip: more[0], icon: more[1], onClick: toggle("more"), menu: true },
  ].filter(Boolean);
  const current = Math.min(stop, buttons.length - 1);

  const onKey = (e) => {
    const list = Array.from(bar.current.querySelectorAll("button"));
    const i = list.indexOf(document.activeElement);
    const to = e.key === "ArrowRight" ? (i + 1) % list.length : e.key === "ArrowLeft" ? (i - 1 + list.length) % list.length : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : -1;
    if (to !== -1) { e.preventDefault(); setStop(to); list[to].focus(); }
    else if (hasParts && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); onStep(e.key === "ArrowDown" ? 1 : -1); }
    else if (e.key === "Escape" && target().part !== undefined) { e.preventDefault(); e.stopPropagation(); onStep(0); }
  };

  return (
    <React.Fragment>
      <div ref={bar} role="toolbar" aria-label={labels.toolbar} aria-describedby={hasParts ? hintId : undefined} onKeyDown={onKey}
        onBlur={(e) => { if (!open && !(bar.current && bar.current.contains(e.relatedTarget))) onBlurOut(); }} style={{ display: "flex", gap: 2 }}>
        {buttons.map((b, i) => (
          <Tooltip key={b.key} content={b.tip || b.label} placement={tooltipSide} disabled={!!open}>
            <button type="button" className="pix-cv-btn pix-o-focus" aria-label={b.label} aria-haspopup={b.menu ? "menu" : undefined} aria-expanded={b.menu ? !!(open && open.kind === b.key) : undefined}
              tabIndex={i === current ? 0 : -1} onFocus={() => setStop(i)} onClick={b.onClick}
              style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, padding: 0, border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg2, #52525b)", cursor: "pointer" }}>
              <Icon d={b.icon} width={b.icon === I_MORE ? 3 : 2} />
            </button>
          </Tooltip>
        ))}
      </div>
      {open && open.kind === "more" && <FloatingMenu anchor={open.anchor} items={itemsFor(open.target)} arg={open.target} label={labels.more} onClose={() => setOpen(null)} />}
      {open && open.kind === "react" && (
        <FloatingMenu row anchor={open.anchor} label={labels.react} onClose={() => setOpen(null)}
          items={reactionOptions.map((o) => ({ label: o.label || o.emoji, glyph: o.emoji, checked: (open.target.message.reactions || []).some((r) => r.emoji === o.emoji && r.mine), onSelect: () => onReact(open.target, o.emoji) }))} />
      )}
    </React.Fragment>
  );
}

/** Reaction chips under a turn. Pressing one adds or takes back the reader's own reaction. */
export function ReactionChips({ message, target, reactionOptions, onReact, labels, tooltipSide }) {
  const list = (message.reactions || []).filter((r) => r.count !== 0);
  if (!list.length) return null;
  return (
    <div role="group" aria-label={labels.reactions} style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
      {list.map((r) => {
        const known = reactionOptions.concat(DEFAULT_REACTIONS).find((o) => o.emoji === r.emoji);
        const name = r.label || (known && known.label) || r.emoji;
        const count = r.count !== undefined ? r.count : (r.by || []).length || 1;
        const who = (r.by || []).join(", ");
        const Tag = onReact ? "button" : "span";
        const chip = (
          <Tag key={r.emoji} {...(onReact ? { type: "button", "aria-pressed": !!r.mine, onClick: () => onReact(target(), r.emoji) } : { role: "img" })}
            className={onReact ? "pix-cv-chip pix-o-focus" : undefined} aria-label={`${name}, ${count}${who ? `, ${who}` : r.mine ? `, ${labels.you}` : ""}`}
            style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 999, boxSizing: "border-box", cursor: onReact ? "pointer" : "default",
              border: `1px solid ${r.mine ? "var(--accent-fg, #047857)" : "var(--border, #e4e4e7)"}`, background: r.mine ? "var(--accent-bg, #ecfdf5)" : "var(--surface, #fff)", color: "var(--fg1, #18181b)", font: `500 12px/1.5 ${pixSans}` }}>
            <span aria-hidden="true">{r.emoji}</span><span aria-hidden="true" style={{ fontFamily: pixMono, fontSize: 11 }}>{count}</span>
          </Tag>
        );
        return who ? <Tooltip key={r.emoji} content={who} placement={tooltipSide}>{chip}</Tooltip> : chip;
      })}
    </div>
  );
}

const clamp = (lines) => ({ display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: lines, overflow: "hidden", overflowWrap: "anywhere" });

/** What a sent turn answers. With `onJump`, a button that goes back to it. */
export function ReplyQuote({ reply, labels, onJump }) {
  const Tag = onJump ? "button" : "div";
  return (
    <Tag {...(onJump ? { type: "button", onClick: onJump } : null)} className={onJump ? "pix-cv-quote pix-o-focus" : undefined}
      style={{ display: "block", maxWidth: "100%", boxSizing: "border-box", margin: 0, padding: "2px 0 2px 10px", border: 0, borderLeft: "2px solid var(--border-field, #8b8b95)", borderRadius: 0, background: "transparent",
        textAlign: "left", font: `400 12px/1.5 ${pixSans}`, color: "var(--fg3, #6f6f7a)", cursor: onJump ? "pointer" : "default" }}>
      <span style={{ display: "block", font: `500 11px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{labels.inReplyTo}{reply.author ? ` ${reply.author}` : ""}</span>
      <span style={clamp(2)}>{oneLine(reply.text)}</span>
    </Tag>
  );
}

/** The quote pinned over the composer while a reply is being written. */
export function ReplyDraft({ reply, labels, onCancel }) {
  return (
    <div role="group" aria-label={`${labels.replyingTo}${reply.author ? ` ${reply.author}` : ""}`} className="pix-o-fade" style={{ display: "flex", alignItems: "flex-start", gap: 8, paddingBottom: 10, color: "var(--fg3, #6f6f7a)" }}>
      <span style={{ display: "flex", marginTop: 2 }}><Icon d={I_REPLY} size={14} /></span>
      <div style={{ flex: 1, minWidth: 0, font: `400 12px/1.5 ${pixSans}` }}>
        <span style={{ display: "block", fontWeight: 500, color: "var(--fg1, #18181b)" }}>{labels.replyingTo}{reply.author ? ` ${reply.author}` : ""}</span>
        <span style={clamp(2)}>{oneLine(reply.text)}</span>
      </div>
      {onCancel && (
        <button type="button" className="pix-cv-btn pix-o-focus" aria-label={labels.cancelReply} title={labels.cancelReply} onClick={onCancel}
          style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, width: 28, height: 28, padding: 0, border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg2, #52525b)", cursor: "pointer" }}>
          <Icon d={I_CLOSE} size={14} />
        </button>
      )}
    </div>
  );
}
