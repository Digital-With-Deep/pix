import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { IconButton, CopyButton } from "../IconButton/IconButton.jsx";
import { pixMono, srOnly, useControllable } from "../../internal/basics.jsx";

const EYE = "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 100-6 3 3 0 000 6z";
const EYE_OFF = "M4 4l16 16M9.8 5.8A9 9 0 0112 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 01-2.7 3.4M6.5 7.7A15 15 0 002.5 12S6 18.5 12 18.5a9 9 0 004.2-1M9.9 9.9a3 3 0 004.2 4.2";

/** A secret shown by its last characters, with a button to reveal it and one to copy it. It hides itself again after a while. */
export function MaskedValue({ value = "", last = 4, label = "value", revealed, defaultRevealed = false, onRevealedChange, hideAfter = 30, copy = true, reveal = true, loading = false, style }) {
  const [open, setOpen] = useControllable(revealed, defaultRevealed, onRevealedChange);
  React.useEffect(() => {
    if (!open || !hideAfter) return;
    const t = setTimeout(() => setOpen(false), hideAfter * 1000);
    return () => clearTimeout(t);
  }, [open, hideAfter]); // eslint-disable-line react-hooks/exhaustive-deps
  if (loading) return <Skeleton width={140} height={16} label={`Loading ${label}`} style={{ display: "inline-block", ...style }} />;
  const text = String(value), end = last > 0 ? text.replace(/\s/g, "").slice(-last) : "";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, maxWidth: "100%", ...style }}>
      <span role="status" style={{ minWidth: 0, overflowWrap: "anywhere", font: `500 13px/1.5 ${pixMono}`, color: "var(--fg1, #18181b)", marginRight: 4 }}>
        {open ? text : <><span aria-hidden="true">{"\u2022".repeat(4)}{end ? ` ${end}` : ""}</span><span style={srOnly}>{label} hidden{end ? `, ends in ${end}` : ""}</span></>}
      </span>
      {reveal ? <IconButton size="xs" label={open ? `Hide ${label}` : `Show ${label}`} iconPath={open ? EYE_OFF : EYE} onClick={() => setOpen(!open)} /> : null}
      {copy ? <CopyButton size="xs" text={text} label={`Copy ${label}`} /> : null}
    </span>
  );
}
