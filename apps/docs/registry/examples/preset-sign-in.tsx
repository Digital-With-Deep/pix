import * as React from "react";
import { Button, Checkbox, TextField } from "@pix-ui/react";

// Sign in: email and password, a remembered device, a single sign-on button and a link to sign up.
// Replace onSubmit with your auth provider's sign-in call.
export default function SignIn() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email.includes("@") || password.length < 8) { setError("Enter your work email and a password of at least 8 characters."); return; }
    setError("");
    setBusy(true);
    setTimeout(() => setBusy(false), 900);
  };
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 520, padding: 24, background: "var(--bg-muted, #f4f4f5)" }}>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: 380, display: "grid", gap: 16, padding: 28, borderRadius: 12, border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)" }}>
        <div style={{ display: "grid", gap: 6 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, display: "grid", placeItems: "center", background: "var(--fg1, #18181b)", color: "var(--fg-inverse, #fff)", font: "700 15px var(--font-sans)" }}>N</div>
          <h1 style={{ margin: "8px 0 0", font: "650 22px/1.25 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Sign in to Northwind</h1>
          <p style={{ margin: 0, fontSize: 14, color: "var(--fg2, #52525b)" }}>Welcome back. Use your work email.</p>
        </div>
        <Button variant="outline" onClick={() => {}}>Continue with Google</Button>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12, color: "var(--fg3, #71717a)" }}>
          <span style={{ flex: 1, height: 1, background: "var(--border, #e4e4e7)" }} />or<span style={{ flex: 1, height: 1, background: "var(--border, #e4e4e7)" }} />
        </div>
        <TextField label="Email" type="email" value={email} onChange={setEmail} placeholder="you@company.com" required />
        <TextField label="Password" type="password" value={password} onChange={setPassword} required error={error || undefined} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <Checkbox checked={remember} onChange={setRemember} label="Keep me signed in" />
          <a href="#forgot" style={{ fontSize: 13, color: "var(--fg1, #18181b)" }}>Forgot password?</a>
        </div>
        <Button variant="primary" loading={busy} loadingLabel="Signing in" onClick={() => submit()}>Sign in</Button>
        <p style={{ margin: 0, textAlign: "center", fontSize: 13, color: "var(--fg2, #52525b)" }}>
          New to Northwind? <a href="#sign-up" style={{ color: "var(--fg1, #18181b)", fontWeight: 600 }}>Create an account</a>
        </p>
      </form>
    </div>
  );
}
