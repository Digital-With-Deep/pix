import * as React from "react";
import { Avatar, Button, Illustration, Textarea } from "@pix-ui/react";

// No access: who can give it, and a request that says why. Send the request in ask.
export default function NoAccess() {
  const [why, setWhy] = React.useState("");
  const [sent, setSent] = React.useState(false);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "28px 56px", minHeight: 560, padding: "40px 24px", boxSizing: "border-box", background: "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
      <Illustration name="secure" size={230} />
      <div style={{ flex: "0 1 400px", minWidth: 0, display: "grid", gap: 16 }}>
        <div><h1 style={{ margin: 0, font: "650 28px/1.2 var(--font-sans)", letterSpacing: "-0.02em" }}>You need access to this agent</h1>
          <p style={{ margin: "8px 0 0", fontSize: 15, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>The Payroll agent reads salaries, so only people its owner chose can open it.</p></div>
        <div style={{ display: "flex", alignItems: "center", gap: 11, fontSize: 14 }}><Avatar name="Priya Nair" size={36} /><span><b style={{ display: "block", fontWeight: 600 }}>Priya Nair</b><span style={{ color: "var(--fg2, #52525b)" }}>Owner, usually answers in a day</span></span></div>
        {sent ? <p role="status" style={{ margin: 0, fontSize: 14 }}>Request sent. We’ll email you when Priya answers.</p> : (
          <><Textarea label="Why do you need it?" rows={3} value={why} onChange={setWhy} placeholder="I'm covering payroll questions this week." />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}><Button disabled={!why.trim()} onClick={() => setSent(true)}>Ask for access</Button><Button variant="outline" onClick={() => {}}>Back to agents</Button></div></>
        )}
      </div>
    </div>
  );
}
