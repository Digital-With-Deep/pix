import * as React from "react";
import { Button, Illustration, PromptInput } from "@pix-ui/react";

// Page not found, with a way on: ask the assistant, or go to a likely place.
// Send the question to your own search or agent in ask.
const PLACES = [["Runs", "Everything your agents did", "#runs"], ["Approvals", "2 waiting for you", "#approvals"], ["Agents", "Instructions, tools and limits", "#agents"]];

export default function NotFound() {
  const [asked, setAsked] = React.useState("");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", placeItems: "center", minHeight: 640, padding: "40px 24px", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
      <div style={{ width: "100%", maxWidth: 560, display: "grid", justifyItems: "center", gap: 12, textAlign: "center" }}>
        <Illustration name="missing" size={190} />
        <div style={{ font: "600 14px var(--font-mono)", color: "var(--fg2, #52525b)" }}>404</div>
        <h1 style={{ margin: 0, font: "600 clamp(24px, 4vw, 36px)/1.2 var(--font-sans)", letterSpacing: "-0.02em" }}>We can’t find that page</h1>
        <p style={{ margin: 0, maxWidth: 420, fontSize: 16, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>The link may be old, or the run it pointed to was deleted. Say what you were looking for and we’ll look.</p>
        <div style={{ width: "100%", marginTop: 12, textAlign: "left" }}>
          <PromptInput placeholder="The invoice run from last Friday" label="What were you looking for?" showModelSelector={false} showPlusMenu={false} allowFiles={false} onSubmit={({ text }) => setAsked(text)} />
          <p role="status" style={{ margin: "8px 0 0", minHeight: 20, fontSize: 13, color: "var(--fg2, #52525b)" }}>{asked ? `Looking for "${asked}".` : ""}</p>
        </div>
        <nav aria-label="Likely places" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, width: "100%", textAlign: "left" }}>
          {PLACES.map(([name, text, href]) => <a key={name} href={href} style={{ padding: "13px 15px", borderRadius: 8, border: "1px solid var(--border, #e4e4e7)", color: "inherit", textDecoration: "none" }}><b style={{ display: "block", fontSize: 14, fontWeight: 600 }}>{name}</b><span style={{ fontSize: 13, color: "var(--fg2, #52525b)" }}>{text}</span></a>)}
        </nav>
        <Button variant="ghost" onClick={() => {}}>Go back</Button>
      </div>
    </div>
  );
}
