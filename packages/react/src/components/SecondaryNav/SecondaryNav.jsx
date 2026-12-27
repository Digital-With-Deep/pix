import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { NavRail } from "../NavRail/NavRail.jsx";

const snSans = "var(--font-sans, ui-sans-serif, system-ui, sans-serif)";
const snMono = "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)";

const SN_CSS = ".pix-snav-row{outline:none;background:transparent;color:var(--fg2, #52525b);font-weight:500}"
  + ".pix-snav-icon{color:var(--fg3, #6f6f7a)}"
  + ".pix-snav-action{background:transparent;color:var(--fg2, #52525b)}"
  + ".pix-snav-row:hover:not([aria-disabled=\"true\"]){background:var(--bg-subtle, #fafafa);color:var(--fg1, #18181b)}"
  + ".pix-snav-row[aria-current=\"page\"],.pix-snav-row[aria-current=\"page\"]:hover{background:var(--bg-muted, #f4f4f5);color:var(--fg1, #18181b);font-weight:600}"
  + ".pix-snav-row[aria-current=\"page\"] .pix-snav-icon{color:var(--fg1, #18181b)}"
  + ".pix-snav-row:focus-visible,.pix-snav-action:focus-visible{outline:2px solid var(--focus-ring, #047857);outline-offset:-2px}"
  + ".pix-snav-action:hover{background:var(--bg-muted, #f4f4f5);color:var(--fg1, #18181b)}"
  + "@media (prefers-reduced-motion:reduce){.pix-snav-row,.pix-snav-action{transition:none!important}}";
function snEnsureStyle() {
  if (typeof document === "undefined" || document.getElementById("__pix_snav")) return;
  const s = document.createElement("style"); s.id = "__pix_snav"; s.textContent = SN_CSS; document.head.appendChild(s);
}

const SN_PATHS = {
  settings: "M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.559.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.894.149c-.424.07-.764.383-.929.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.398.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.272-.806.108-1.204-.165-.397-.506-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.108-1.204l-.526-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894zM15 12a3 3 0 11-6 0 3 3 0 016 0z",
  add: "M12 5v14M5 12h14",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};

const snKey = (item, fallback) => item.key != null ? String(item.key) : (typeof item.label === "string" ? item.label : fallback);
const snText = (node) => typeof node === "string" || typeof node === "number" ? String(node) : undefined;
const snClip = { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

function SnGlyph({ path, size = 18, strokeWidth = 1.8 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
      <path d={path} />
    </svg>
  );
}

function SnRow({ item, k, active, onPick, linkAs }) {
  const disabled = !!item.disabled;
  const icon = item.icon != null ? item.icon : item.iconPath ? <SnGlyph path={item.iconPath} /> : null;
  const props = {
    className: "pix-snav-row",
    "aria-current": active ? "page" : undefined,
    "aria-disabled": disabled || undefined,
    "data-key": k,
    onClick: (e) => { if (disabled) { e.preventDefault(); return; } onPick(k, item); },
    style: {
      display: "flex", alignItems: "center", gap: 10, width: "100%", minHeight: 34, boxSizing: "border-box",
      padding: "6px 8px 6px 10px", border: 0, borderRadius: "var(--radius-lg, 6px)", textAlign: "left",
      fontSize: 14, lineHeight: 1.3, fontFamily: snSans, margin: 0, cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.5 : 1,
      textDecoration: "none", transition: "background 120ms, color 120ms",
    },
  };
  const inner = (
    <>
      {icon != null && <span className="pix-snav-icon" aria-hidden="true" style={{ display: "inline-flex", flexShrink: 0, width: 18, height: 18, alignItems: "center", justifyContent: "center", color: item.iconColor }}>{icon}</span>}
      <span title={snText(item.label)} style={{ ...snClip, flex: 1 }}>{item.label}</span>
      {item.tag != null && (
        <span style={{ flexShrink: 0, padding: "1px 6px", borderRadius: 999, background: "var(--violet-50, #f5f3ff)", color: "var(--violet-700, #6d28d9)", font: "600 11px/16px " + snSans }}>{item.tag}</span>
      )}
      {item.badge != null && (
        <span style={{ flexShrink: 0, minWidth: 20, padding: "0 6px", boxSizing: "border-box", borderRadius: 999, textAlign: "center", background: active ? "var(--surface, #fff)" : "var(--bg-muted, #f4f4f5)", color: "var(--fg2, #52525b)", font: "500 11px/18px " + snMono }}>{item.badge}</span>
      )}
    </>
  );
  if (item.href && !disabled) return React.createElement(linkAs || "a", { href: item.href, ...props }, inner);
  return <button type="button" {...props}>{inner}</button>;
}

function SnAction({ action }) {
  const icon = action.icon != null && typeof action.icon !== "string" ? action.icon
    : <SnGlyph path={SN_PATHS[action.icon] || action.icon || SN_PATHS.more} size={18} strokeWidth={action.icon === "more" || !action.icon ? 2.6 : 1.8} />;
  return (
    <button type="button" className="pix-snav-action" aria-label={action.label} title={action.label} disabled={action.disabled}
      onClick={action.onSelect}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, padding: 0, border: 0, borderRadius: "var(--radius-md, 4px)", cursor: action.disabled ? "default" : "pointer", opacity: action.disabled ? 0.5 : 1, transition: "background 120ms, color 120ms" }}>
      {icon}
    </button>
  );
}

function SecondaryNavPanel({
  title, subtitle, actions, items = [], activeKey, defaultActiveKey, onNavigate, children, footer,
  label, linkAs, width = 240, style,
}) {
  React.useEffect(snEnsureStyle, []);
  const uid = "pix-snav" + React.useId().replace(/:/g, "");
  const [own, setOwn] = React.useState(defaultActiveKey != null ? String(defaultActiveKey) : undefined);
  const active = activeKey !== undefined ? (activeKey == null ? undefined : String(activeKey)) : own;
  const pick = (k, it) => {
    if (activeKey === undefined) setOwn(k);
    if (it.onSelect) it.onSelect(it);
    if (onNavigate) onNavigate(k, it);
  };
  const name = label || snText(title) || "Section";

  // Split items into sections at each heading so every group is its own list.
  const sections = [];
  items.forEach((it, i) => {
    if (it.heading || !sections.length) sections.push({ heading: it.heading ? it : null, key: it.heading ? snKey(it, "h" + i) : "s" + i, rows: [] });
    if (!it.heading) sections[sections.length - 1].rows.push({ it, k: snKey(it, String(i)) });
  });

  return (
    <nav aria-label={name} style={{
      display: "flex", flexDirection: "column", width, flexShrink: 0, boxSizing: "border-box", height: "100%",
      background: "var(--surface, #fff)", borderRight: "1px solid var(--border, #e4e4e7)", fontFamily: snSans, ...style,
    }}>
      {(title != null || subtitle != null || (actions && actions.length)) && (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "16px 12px 12px 18px", flexShrink: 0 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {title != null && <div title={snText(title)} style={{ ...snClip, font: "600 16px/1.35 " + snSans, color: "var(--fg1, #18181b)" }}>{title}</div>}
            {subtitle != null && <div title={snText(subtitle)} style={{ ...snClip, marginTop: 2, font: "400 12px/1.4 " + snSans, color: "var(--fg2, #52525b)" }}>{subtitle}</div>}
          </div>
          {actions && actions.length > 0 && (
            <div style={{ display: "inline-flex", gap: 2, flexShrink: 0, marginTop: -3 }}>
              {actions.map((a, i) => <SnAction key={a.id != null ? a.id : i} action={a} />)}
            </div>
          )}
        </div>
      )}
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "0 10px 10px" }}>
        {sections.map((sec, si) => {
          const headId = sec.heading ? uid + "-h-" + String(sec.key).replace(/[^\w-]+/g, "_") : undefined;
          return (
            <div key={sec.key} style={{ marginTop: si && !sec.heading ? 8 : 0 }}>
              {sec.heading && (
                <div id={headId} style={{ padding: si ? "14px 10px 4px" : "4px 10px", font: "600 11px/1.4 " + snSans, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--fg2, #52525b)" }}>{sec.heading.label}</div>
              )}
              <ul aria-labelledby={headId} style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                {sec.rows.map(({ it, k }) => <li key={k} style={{ margin: 0, padding: 0 }}><SnRow item={it} k={k} active={active === k} onPick={pick} linkAs={linkAs} /></li>)}
              </ul>
            </div>
          );
        })}
        {children != null && <div style={{ marginTop: items.length ? 12 : 0 }}>{children}</div>}
      </div>
      {footer != null && <div style={{ flexShrink: 0, padding: 10, borderTop: "1px solid var(--divider, #f4f4f5)" }}>{footer}</div>}
    </nav>
  );
}

function SnSkeleton({ width = 240, rows, style }) {
  const bar = (w, h, extra) => <span className="ds-sk" style={{ display: "block", width: w, height: h, ...extra }} />;
  return (
    <div style={{ width, flexShrink: 0, boxSizing: "border-box", height: "100%", background: "var(--surface, #fff)", borderRight: "1px solid var(--border, #e4e4e7)", ...style }}>
      <Skeleton label="Loading navigation">
        <div style={{ padding: "18px 18px 14px" }}>{bar(110, 14)}{bar(150, 10, { marginTop: 8 })}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, padding: "6px 20px" }}>
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {bar(18, 18, { borderRadius: "var(--radius-md, 4px)", flexShrink: 0 })}{bar(50 + (i * 23) % 40 + "%", 11)}<span style={{ flex: 1 }} />{bar(18, 14, { borderRadius: 999 })}
            </div>
          ))}
        </div>
      </Skeleton>
    </div>
  );
}

/**
 * A second level of navigation: a titled panel listing the views inside one area of an app,
 * with icons, counts and tags, next to an optional icon rail for the top-level areas.
 * With `loading`, renders a skeleton in its own footprint.
 */
export function SecondaryNav(props) {
  const { rail, loading, loadingRows } = props;
  const panel = loading
    ? <SnSkeleton width={props.width} rows={loadingRows || (props.items && props.items.length) || 6} style={rail ? undefined : props.style} />
    : <SecondaryNavPanel {...props} style={rail ? undefined : props.style} />;
  if (!rail) return panel;
  return (
    <div style={{ display: "flex", height: "100%", minHeight: 0, ...props.style }}>
      <NavRail loading={loading} {...rail} />
      {panel}
    </div>
  );
}
