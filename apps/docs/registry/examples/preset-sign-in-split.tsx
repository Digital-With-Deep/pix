import * as React from "react";
import { Button, Checkbox, Conversation, Divider, SocialButton, TextField, ToolCall } from "@pix-ui/react";

// Log in, split: the form on one side, the product at work on the other.
// Swap the conversation for a real one from your app, and wire submit to your auth provider.
export default function SignInSplit() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || !password) { setError("Enter your email and your password."); return; }
    setError(""); setBusy(true); setTimeout(() => setBusy(false), 900);
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", minHeight: 680, background: "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
      <div style={{ flex: "1 1 340px", minWidth: 0, display: "flex", flexDirection: "column", padding: "28px clamp(20px, 5vw, 48px)", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, font: "650 16px var(--font-sans)" }}><span style={{ width: 24, height: 24, borderRadius: 6, background: "var(--fg1, #18181b)" }} />Northwind</div>
        <form onSubmit={submit} style={{ width: "100%", maxWidth: 360, margin: "auto", display: "grid", gap: 18, padding: "32px 0" }}>
          <div>
            <h1 style={{ margin: 0, font: "650 28px/1.2 var(--font-sans)", letterSpacing: "-0.02em" }}>Welcome back</h1>
            <p style={{ margin: "8px 0 0", fontSize: 15, color: "var(--fg2, #52525b)" }}>Your agents handled 318 conversations while you were away.</p>
          </div>
          <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} placeholder="you@company.com" />
          <TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} error={error || undefined} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <Checkbox label="Keep me signed in" defaultChecked />
            <a href="#forgot" style={{ fontSize: 13, fontWeight: 500, color: "var(--fg1, #18181b)" }}>Forgot password?</a>
          </div>
          <Button type="submit" size="lg" loading={busy} loadingLabel="Signing in" style={{ justifyContent: "center" }}>Sign in</Button>
          <Divider label="or" />
          <SocialButton provider="Google" fullWidth onClick={() => {}} />
          <p style={{ margin: 0, textAlign: "center", fontSize: 14, color: "var(--fg2, #52525b)" }}>New here? <a href="#sign-up" style={{ fontWeight: 600, color: "var(--fg1, #18181b)" }}>Create an account</a></p>
        </form>
      </div>
      <div aria-label="Northwind at work" role="group" style={{ flex: "1 1 380px", minWidth: 0, display: "grid", alignContent: "center", padding: "40px clamp(20px, 4vw, 56px)", boxSizing: "border-box", background: "var(--bg-muted, #f4f4f5)", borderLeft: "1px solid var(--border, #e4e4e7)" }}>
        <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid var(--border-strong, #d4d4d8)", background: "var(--surface, #fff)", boxShadow: "var(--shadow-lg, 0 10px 30px rgb(0 0 0 / 0.08))" }}>
          <Conversation label="Example conversation" height="auto" style={{ border: 0 }}
            messages={[
              { id: "1", role: "user", author: "Dana", content: "Can order 7741 still ship this week?" },
              { id: "2", role: "assistant", author: "Support agent", content: <div style={{ display: "grid", gap: 10 }}><ToolCall name="search_orders" status="done" /><span>Yes. It leaves on Thursday and arrives by Saturday. Should I tell the customer?</span></div> },
              { id: "3", role: "user", author: "Dana", content: "Please do." },
            ]} />
        </div>
      </div>
    </div>
  );
}
