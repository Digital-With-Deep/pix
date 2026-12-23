import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixSans, usePixId } from "../../internal/basics.jsx";

/** The heading of one part of a page: title, a line under it, a badge, actions, and tabs or filters below. Page has the heading of the page itself. */
export function SectionHeader({ title, description, badge, leading, actions, children, headingLevel = 2, size = "md", divider = true, id: idProp, loading = false, style }) {
  const id = usePixId("pix-sh-", idProp);
  if (loading) return <Skeleton label="Loading heading" style={{ paddingBottom: divider ? 16 : 0, borderBottom: divider ? "1px solid var(--border, #e4e4e7)" : undefined, ...style }}><Skeleton width={180} height={16} /><Skeleton width="55%" height={11} style={{ marginTop: 9 }} /></Skeleton>;
  const level = Math.min(6, Math.max(2, headingLevel | 0 || 2)), H = `h${level}`;
  return (
    <div style={{ borderBottom: divider ? "1px solid var(--border, #e4e4e7)" : undefined, paddingBottom: divider ? (children ? 0 : 16) : 0, fontFamily: pixSans, ...style }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "12px 16px" }}>
        {leading ? <span style={{ flexShrink: 0 }}>{leading}</span> : null}
        <div style={{ flex: "1 1 240px", minWidth: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <H id={id} style={{ margin: 0, font: `600 ${size === "sm" ? 15 : size === "lg" ? 20 : 17}px/1.35 ${pixSans}`, letterSpacing: "-0.01em", color: "var(--fg1, #18181b)" }}>{title}</H>{badge}
          </div>
          {description ? <p style={{ margin: "3px 0 0", maxWidth: "70ch", font: `400 14px/1.5 ${pixSans}`, color: "var(--fg2, #52525b)" }}>{description}</p> : null}
        </div>
        {actions ? <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>{actions}</div> : null}
      </div>
      {children ? <div style={{ marginTop: 14 }}>{children}</div> : null}
    </div>
  );
}
