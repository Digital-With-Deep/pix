import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";

const trSans = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const trMono = "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)";
const trEase = "var(--ease, cubic-bezier(0.4, 0, 0.2, 1))";
const TR_DUR = 200;

const TR_SIZES = {
  md: { row: 32, font: 14, icon: 16, indent: 20, pad: 8 },
  sm: { row: 28, font: 13, icon: 14, indent: 18, pad: 6 },
};

const TR_PATHS = {
  add: "M12 5v14M5 12h14",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  chevron: "M6 9l6 6 6-6",
};

const TR_CSS = ".pix-tree-item{outline:none}"
  + ".pix-tree-item:focus-visible>.pix-tree-row{outline:2px solid var(--focus-ring, #047857);outline-offset:-2px}"
  + ".pix-tree-row:hover{background:var(--bg-subtle, #fafaf9)}"
  + ".pix-tree-item[aria-selected=\"true\"]>.pix-tree-row{background:var(--bg-muted, #f5f5f4)}"
  + ".pix-tree-item[aria-disabled=\"true\"]>.pix-tree-row:hover{background:transparent}"
  + ".pix-tree-actions{opacity:0;transition:opacity 120ms}"
  + ".pix-tree-row:hover .pix-tree-actions,.pix-tree-item:focus>.pix-tree-row .pix-tree-actions,.pix-tree-row:focus-within .pix-tree-actions,.pix-tree-actions[data-show=\"always\"]{opacity:1}"
  + ".pix-tree-action:hover{background:var(--bg-muted, #f5f5f4);color:var(--fg1, #1c1917)}"
  + ".pix-tree-action:focus-visible{outline:2px solid var(--focus-ring, #047857);outline-offset:-2px}"
  + ".pix-tree-chev:hover{color:var(--fg1, #1c1917)}"
  + "@media (hover:none){.pix-tree-actions{opacity:1}}"
  + "@media (prefers-reduced-motion:reduce){.pix-tree-sub,.pix-tree-chev svg,.pix-tree-actions{transition:none!important}}";
function trEnsureStyle() {
  if (typeof document === "undefined" || document.getElementById("__pix_tree")) return;
  const s = document.createElement("style"); s.id = "__pix_tree"; s.textContent = TR_CSS; document.head.appendChild(s);
}

const trHidden = { position: "absolute", width: 1, height: 1, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 };
const trText = (item) => item.textValue != null ? String(item.textValue)
  : (typeof item.label === "string" || typeof item.label === "number" ? String(item.label) : "");
const trKey = (item, fallback) => item.id != null ? String(item.id) : (typeof item.label === "string" ? item.label : fallback);
const trKids = (item) => (item.children && item.children.length ? item.children : null);
const trHasAdd = (item) => typeof item.onAdd === "function";
const trIsParent = (item) => !!(trKids(item) || trHasAdd(item));
const trCollapsible = (item) => trIsParent(item) && item.collapsible !== false;
const trSelectable = (item) => item.selectable != null ? !!item.selectable : !trCollapsible(item);
const trDomId = (uid, key) => uid + "-" + String(key).replace(/[^\w-]+/g, "_");

function TrGlyph({ path, size, strokeWidth = 1.8, style }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", flexShrink: 0, ...style }}>
      <path d={path} />
    </svg>
  );
}

function trInitialExpanded(items, defaultExpandedIds) {
  const set = new Set();
  const given = defaultExpandedIds ? new Set(defaultExpandedIds.map(String)) : null;
  const walk = (list, prefix) => list.forEach((it, i) => {
    const k = trKey(it, prefix + i);
    if (trCollapsible(it) && (given ? given.has(k) : it.defaultExpanded !== false)) set.add(k);
    const kids = trKids(it);
    if (kids) walk(kids, k + ".");
  });
  walk(items, "");
  return set;
}

/** Visible rows in display order, for keyboard movement and typeahead. */
function trFlatten(items, expanded) {
  const out = [];
  const walk = (list, depth, parentKey, prefix) => list.forEach((it, i) => {
    const key = trKey(it, prefix + i);
    out.push({ key, item: it, depth, parentKey, kind: "item" });
    if (!trIsParent(it) || (trCollapsible(it) && !expanded.has(key))) return;
    const kids = trKids(it);
    if (kids) walk(kids, depth + 1, key, key + ".");
    if (trHasAdd(it)) out.push({ key: key + "::add", item: it, depth: depth + 1, parentKey: key, kind: "add" });
  });
  walk(items, 1, null, "");
  return out;
}

function TreeBase({
  items = [], label = "Navigation", selectedId, defaultSelectedId, onSelect,
  expandedIds, defaultExpandedIds, onExpandedChange,
  size = "md", guides = true, showActions = "hover", linkAs, unreadLabel = "Unread",
  emptyLabel = "Nothing here yet.", style,
}) {
  React.useEffect(trEnsureStyle, []);
  const s = TR_SIZES[size] || TR_SIZES.md;
  const uid = "pix-tree" + React.useId().replace(/:/g, "");

  const [ownExpanded, setOwnExpanded] = React.useState(() => trInitialExpanded(items, defaultExpandedIds));
  const expanded = expandedIds != null ? new Set(expandedIds.map(String)) : ownExpanded;
  const [ownSelected, setOwnSelected] = React.useState(defaultSelectedId != null ? String(defaultSelectedId) : undefined);
  const selected = selectedId !== undefined ? (selectedId == null ? undefined : String(selectedId)) : ownSelected;
  const [focusKey, setFocusKey] = React.useState(null);
  const nodes = React.useRef(new Map());
  const typed = React.useRef({ text: "", at: 0 });

  const flat = trFlatten(items, expanded);
  const visible = new Set(flat.map((f) => f.key));
  const tabKey = focusKey != null && visible.has(focusKey) ? focusKey
    : selected != null && visible.has(selected) ? selected
    : flat.length ? flat[0].key : null;

  const setOpen = (key, item, open) => {
    if (expanded.has(key) === open) return;
    const next = new Set(expanded);
    if (open) next.add(key); else next.delete(key);
    if (expandedIds == null) setOwnExpanded(next);
    if (onExpandedChange) onExpandedChange(Array.from(next), { id: key, item, expanded: open });
  };
  const select = (key, item) => {
    if (selectedId === undefined) setOwnSelected(key);
    if (item.onSelect) item.onSelect(item);
    if (onSelect) onSelect(key, item);
  };
  const focusRow = (key) => {
    setFocusKey(key);
    const el = nodes.current.get(key);
    if (el) el.focus();
  };
  const rowAnchor = (key) => {
    const el = nodes.current.get(key);
    return el ? el.querySelector(":scope > .pix-tree-row a") : null;
  };
  const activate = (f) => {
    if (f.item.disabled) return;
    if (f.kind === "add") { f.item.onAdd(f.item); return; }
    if (trSelectable(f.item)) {
      const a = f.item.href ? rowAnchor(f.key) : null;
      if (a) a.click(); else select(f.key, f.item);
    } else if (trCollapsible(f.item)) {
      setOpen(f.key, f.item, !expanded.has(f.key));
    }
  };

  const onKeyDown = (e) => {
    const li = e.target;
    if (!li || li.getAttribute("role") !== "treeitem" || e.altKey || e.ctrlKey || e.metaKey) return;
    const idx = flat.findIndex((f) => f.key === li.getAttribute("data-key"));
    if (idx < 0) return;
    const f = flat[idx];
    const isItem = f.kind === "item";
    const open = isItem && trIsParent(f.item) && (!trCollapsible(f.item) || expanded.has(f.key));
    let handled = true;
    switch (e.key) {
      case "ArrowDown": if (idx < flat.length - 1) focusRow(flat[idx + 1].key); break;
      case "ArrowUp": if (idx > 0) focusRow(flat[idx - 1].key); break;
      case "Home": focusRow(flat[0].key); break;
      case "End": focusRow(flat[flat.length - 1].key); break;
      case "ArrowRight":
        if (isItem && trCollapsible(f.item) && !expanded.has(f.key)) setOpen(f.key, f.item, true);
        else if (open && flat[idx + 1] && flat[idx + 1].parentKey === f.key) focusRow(flat[idx + 1].key);
        break;
      case "ArrowLeft":
        if (isItem && trCollapsible(f.item) && expanded.has(f.key)) setOpen(f.key, f.item, false);
        else if (f.parentKey != null) focusRow(f.parentKey);
        break;
      case "Enter": case " ": activate(f); break;
      case "*": {
        const next = new Set(expanded);
        flat.forEach((g) => { if (g.kind === "item" && g.parentKey === f.parentKey && trCollapsible(g.item)) next.add(g.key); });
        if (next.size !== expanded.size) {
          if (expandedIds == null) setOwnExpanded(next);
          if (onExpandedChange) onExpandedChange(Array.from(next), { id: f.key, item: f.item, expanded: true });
        }
        break;
      }
      default: {
        if (e.key.length !== 1 || e.key === " ") { handled = false; break; }
        const now = Date.now();
        const t = typed.current;
        t.text = (now - t.at > 600 ? "" : t.text) + e.key.toLowerCase();
        t.at = now;
        const order = flat.slice(idx + (t.text.length === 1 ? 1 : 0)).concat(flat.slice(0, idx + (t.text.length === 1 ? 1 : 0)));
        const hit = order.find((g) => (g.kind === "add" ? trText({ label: g.item.addLabel }) : trText(g.item)).toLowerCase().startsWith(t.text));
        if (hit) focusRow(hit.key); else handled = false;
      }
    }
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  };

  const renderRow = (f, ctx) => {
    const { item, key, depth, kind } = f;
    const isAdd = kind === "add";
    const parent = !isAdd && trIsParent(item);
    const collapsible = !isAdd && trCollapsible(item);
    const selectable = !isAdd && trSelectable(item);
    const open = parent && (!collapsible || expanded.has(key));
    const isSelected = selectable && selected === key;
    const disabled = !!item.disabled;
    const unread = !isAdd && !!item.unread;
    const pl = s.pad + (depth - 1) * s.indent;
    const labelId = trDomId(uid, key) + "-l";
    const badgeId = trDomId(uid, key) + "-b";
    const unreadId = trDomId(uid, key) + "-u";
    const subId = trDomId(uid, key) + "-g";
    const strong = isSelected || unread || depth === 1;
    const text = isAdd ? trText({ label: item.addLabel }) : trText(item);
    const labelNode = isAdd ? (item.addLabel != null ? item.addLabel : "Add") : item.label;
    const labelledBy = [labelId];
    if (!isAdd && item.badge != null) labelledBy.push(badgeId);
    if (unread) labelledBy.push(unreadId);

    const onClick = (e) => {
      if (disabled) return;
      if (e.target.closest && e.target.closest(".pix-tree-actions")) return;
      setFocusKey(key);
      if (isAdd) { item.onAdd(item); return; }
      const onChev = !!(e.target.closest && e.target.closest(".pix-tree-chev"));
      if (collapsible && (onChev || !selectable)) setOpen(key, item, !open);
      if (selectable && !onChev) {
        const inAnchor = !!(e.target.closest && e.target.closest("a"));
        const a = item.href && !inAnchor ? rowAnchor(key) : null;
        if (a) { a.click(); return; }
        select(key, item);
      }
    };

    const icon = isAdd ? <TrGlyph path={TR_PATHS.add} size={s.icon} />
      : item.icon != null ? item.icon
      : item.iconPath ? <TrGlyph path={item.iconPath} size={s.icon} /> : null;
    const iconColor = isAdd ? "var(--fg3, #6f6f7a)" : item.iconColor || (isSelected ? "var(--fg1, #1c1917)" : "var(--fg3, #6f6f7a)");

    const labelStyle = {
      minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
      fontFamily: item.mono && !isAdd ? trMono : trSans, fontSize: item.mono && !isAdd ? s.font - 1 : s.font,
    };
    const labelInner = !isAdd && item.href && !disabled
      ? React.createElement(linkAs || "a", {
        href: item.href, tabIndex: -1, "aria-current": isSelected ? "page" : undefined,
        style: { color: "inherit", textDecoration: "none", outline: "none" },
      }, labelNode)
      : labelNode;

    const actions = !isAdd && item.actions && item.actions.length ? item.actions : null;

    return (
      <li key={key} ref={(el) => { if (el) nodes.current.set(key, el); else nodes.current.delete(key); }}
        role="treeitem" data-key={key} className="pix-tree-item"
        aria-level={depth} aria-labelledby={labelledBy.join(" ")}
        aria-expanded={collapsible ? open : undefined}
        aria-selected={selectable ? isSelected : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={key === tabKey ? 0 : -1}
        onFocus={(e) => { if (e.target === e.currentTarget) setFocusKey(key); }}
        style={{ position: "relative", marginTop: ctx.gapTop ? 8 : 0, marginBottom: 0, padding: 0, listStyle: "none" }}>
        <div className="pix-tree-row" onClick={onClick} style={{
          position: "relative", display: "flex", alignItems: "center", gap: 8, minHeight: s.row, boxSizing: "border-box",
          padding: "0 " + (s.pad - 2) + "px 0 " + pl + "px", borderRadius: "var(--radius-md, 4px)",
          color: isAdd ? "var(--fg2, #57534e)" : strong ? "var(--fg1, #1c1917)" : "var(--fg2, #57534e)",
          fontWeight: !isAdd && strong ? 500 : 400, lineHeight: 1.3, cursor: disabled ? "default" : "pointer",
          opacity: disabled ? 0.55 : 1, userSelect: "none", transition: "background 120ms, color 120ms",
        }}>
          {guides && depth > 1 && !isAdd && (
            <span aria-hidden="true" style={{
              position: "absolute", left: pl - s.indent + s.icon / 2 - 0.5, top: 3,
              width: s.indent - s.icon / 2 - 3, height: s.row / 2 - 3, boxSizing: "border-box",
              borderLeft: "1px solid var(--border-strong, #d6d3d1)", borderBottom: "1px solid var(--border-strong, #d6d3d1)",
              borderBottomLeftRadius: 2, pointerEvents: "none",
            }} />
          )}
          {icon != null && <span aria-hidden="true" style={{ display: "inline-flex", flexShrink: 0, width: s.icon, height: s.icon, alignItems: "center", justifyContent: "center", color: iconColor }}>{icon}</span>}
          <span id={labelId} title={text || undefined} style={labelStyle}>{labelInner}</span>
          {collapsible && (
            <span className="pix-tree-chev" aria-hidden="true" style={{ display: "inline-flex", flexShrink: 0, padding: 2, margin: "0 -2px", borderRadius: "var(--radius-md, 4px)", color: "var(--fg3, #6f6f7a)" }}>
              <TrGlyph path={TR_PATHS.chevron} size={s.icon - 2} strokeWidth={2}
                style={{ transform: open ? "none" : "rotate(-90deg)", transition: "transform " + TR_DUR + "ms " + trEase }} />
            </span>
          )}
          <span style={{ flex: 1, minWidth: 4 }} />
          {!isAdd && item.badge != null && (
            <span id={badgeId} style={{ flexShrink: 0, font: "500 11px/1.5 " + trMono, padding: "0 6px", borderRadius: 999, background: "var(--bg-muted, #f5f5f4)", color: "var(--fg2, #57534e)" }}>{item.badge}</span>
          )}
          {unread && (
            <>
              <span aria-hidden="true" style={{ flexShrink: 0, width: 8, height: 8, margin: "0 4px", borderRadius: 999, background: "var(--blue-700, #1d4ed8)" }} />
              <span id={unreadId} style={trHidden}>{unreadLabel}</span>
            </>
          )}
          {actions && (
            <span className="pix-tree-actions" data-show={showActions} style={{ display: "inline-flex", gap: 2, flexShrink: 0, marginRight: -2 }}>
              {actions.map((a, i) => (
                <button key={a.id != null ? a.id : i} type="button" className="pix-tree-action"
                  aria-label={a.label} aria-describedby={labelId} title={a.label} disabled={disabled || a.disabled}
                  tabIndex={key === tabKey ? 0 : -1}
                  onClick={(e) => { e.stopPropagation(); if (a.onSelect) a.onSelect(item); }}
                  onKeyDown={(e) => e.stopPropagation()}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: s.row - 8, height: s.row - 8, padding: 0, border: 0, borderRadius: "var(--radius-md, 4px)", background: "transparent", color: "var(--fg2, #57534e)", cursor: "pointer" }}>
                  {a.icon != null && typeof a.icon !== "string" ? a.icon
                    : <TrGlyph path={TR_PATHS[a.icon] || (a.icon ? a.icon : TR_PATHS.more)} size={s.icon} strokeWidth={a.icon === "more" || !a.icon ? 2.6 : 1.8} />}
                </button>
              ))}
            </span>
          )}
        </div>
        {parent && renderGroup(item, key, depth + 1, open, subId)}
      </li>
    );
  };

  const renderGroup = (item, key, depth, open, subId) => {
    const kids = trKids(item) || [];
    const inner = (
      <ul role="group" id={subId} style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {kids.map((it, i) => renderRow({ key: trKey(it, key + "." + i), item: it, depth, parentKey: key, kind: "item" }, {}))}
        {trHasAdd(item) && renderRow({ key: key + "::add", item, depth, parentKey: key, kind: "add" }, {})}
      </ul>
    );
    if (!trCollapsible(item)) return inner;
    // grid-template-rows 0fr -> 1fr animates the group's height; hidden once closed so it leaves the tab order and the accessibility tree.
    return (
      <div className="pix-tree-sub" style={{
        display: "grid", gridTemplateRows: open ? "1fr" : "0fr", visibility: open ? "visible" : "hidden",
        transition: "grid-template-rows " + TR_DUR + "ms " + trEase + ", visibility 0s linear " + (open ? "0s" : TR_DUR + "ms"),
      }}>
        <div style={{ overflow: "hidden", minHeight: 0 }}>{inner}</div>
      </div>
    );
  };

  if (!items.length) {
    return <p style={{ margin: 0, padding: "8px " + s.pad + "px", font: "400 " + s.font + "px " + trSans, color: "var(--fg2, #57534e)", ...style }}>{emptyLabel}</p>;
  }

  return (
    <ul role="tree" aria-label={label} onKeyDown={onKeyDown}
      style={{ listStyle: "none", margin: 0, padding: 0, fontFamily: trSans, fontSize: s.font, color: "var(--fg1, #1c1917)", ...style }}>
      {items.map((it, i) => {
        const prev = i > 0 ? items[i - 1] : null;
        const gapTop = !!prev && (trIsParent(it) || trIsParent(prev));
        return renderRow({ key: trKey(it, String(i)), item: it, depth: 1, parentKey: null, kind: "item" }, { gapTop });
      })}
    </ul>
  );
}

/** A navigable tree of nested items, such as projects and subprojects or groups of channels. With `loading`, renders a skeleton in its own footprint. */
export function Tree(props) {
  if (props.loading) return <Skeleton.List rows={props.loadingRows || 6} glyph twoLine={false} style={props.style} />;
  return <TreeBase {...props} />;
}
