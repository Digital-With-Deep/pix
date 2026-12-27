import { refocus } from "./basics.jsx";

/** Writes `text` to the clipboard: the async Clipboard API first, then a hidden textarea and `execCommand("copy")`. */
export async function copyToClipboard(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* fall through to the legacy path */ }
  }
  if (typeof document === "undefined" || !document.body) return false;
  const active = document.activeElement;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.setAttribute("aria-hidden", "true");
  Object.assign(ta.style, { position: "fixed", top: "0", left: "-9999px", opacity: "0" });
  document.body.appendChild(ta);
  let ok = false;
  try { ta.select(); ok = document.execCommand("copy"); } catch (e) { ok = false; }
  document.body.removeChild(ta);
  refocus(active);
  return ok;
}
