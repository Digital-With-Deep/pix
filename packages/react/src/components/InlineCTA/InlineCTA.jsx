import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { CloseButton } from "../IconButton/IconButton.jsx";
import { pixSans, usePixId } from "../../internal/basics.jsx";

/** One offer inside a page: what it is, why it helps now, and the button to do it. For something that needs attention, use Alert or Callout. */
export function InlineCTA({ title, children, icon, media, actions, layout = "row", tone = "surface", onDismiss, dismissLabel = "Dismiss", loading = false, style }) {
  const id = usePixId("pix-cta-");
  if (loading) return <Skeleton height={layout === "row" ? 88 : 170} label="Loading" style={{ borderRadius: "var(--radius-xl, 8px)", ...style }} />;
  const muted = tone === "muted", col = layout === "column";
  return (
    <section aria-labelledby={title ? id : undefined} style={{ position: "relative", display: "flex", flexDirection: col ? "column" : "row", flexWrap: col ? "nowrap" : "wrap", alignItems: col ? "stretch" : "center", gap: 16, boxSizing: "border-box", padding: 20,
      paddingRight: onDismiss ? 48 : 20, borderRadius: "var(--radius-xl, 8px)", border: "1px solid var(--border, #e4e4e7)", background: muted ? "var(--bg-subtle, #fafafa)" : "var(--surface, #fff)", fontFamily: pixSans, ...style }}>
      {media ? <div style={{ flexShrink: 0 }}>{media}</div> : null}
      {icon ? <div style={{ flexShrink: 0, alignSelf: "flex-start" }}>{icon}</div> : null}
      <div style={{ flex: "1 1 220px", minWidth: 0 }}>
        {title ? <h3 id={id} style={{ margin: 0, font: `600 16px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" }}>{title}</h3> : null}
        {children ? <div style={{ marginTop: title ? 3 : 0, maxWidth: "65ch", font: `400 14px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{children}</div> : null}
      </div>
      {actions ? <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>{actions}</div> : null}
      {onDismiss ? <CloseButton label={dismissLabel} onClick={onDismiss} style={{ position: "absolute", top: 10, right: 10 }} /> : null}
    </section>
  );
}
