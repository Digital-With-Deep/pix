import * as React from "react";
import { Button, Divider, SocialButton, TextField, VerificationCodeInput } from "@pix-ui/react";

// Log in without a password: a provider or a passkey first, then a code by email.
// Replace send and check with your auth provider's calls. The demo code is 123456.
export default function SignInCode() {
  const [step, setStep] = React.useState<"email" | "code" | "done">("email");
  const [email, setEmail] = React.useState("dana@northwind.example");
  const [error, setError] = React.useState("");
  const send = (e: React.FormEvent) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) { setError("Enter your email address."); return; } setError(""); setStep("code"); };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", placeItems: "center", minHeight: 600, padding: 24, background: "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
      <div style={{ width: "100%", maxWidth: 360, display: "grid", gap: 20, justifyItems: "stretch", textAlign: "center" }}>
        <span aria-hidden="true" style={{ justifySelf: "center", width: 44, height: 44, borderRadius: 11, background: "var(--fg1, #18181b)" }} />
        {step === "email" ? (
          <>
            <div>
              <h1 style={{ margin: 0, font: "650 26px/1.25 var(--font-sans)", letterSpacing: "-0.02em" }}>Log in to Northwind</h1>
              <p style={{ margin: "8px 0 0", fontSize: 15, color: "var(--fg2, #52525b)" }}>No password needed.</p>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <SocialButton provider="Google" fullWidth size="lg" onClick={() => setStep("done")} />
              <SocialButton provider="passkey" label="Use a passkey" fullWidth size="lg" onClick={() => setStep("done")}
                icon={<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11a4 4 0 100-8 4 4 0 000 8zM3 20c0-4 3-6 6-6 1 0 2 .2 3 .6M17 12a3 3 0 100 6 3 3 0 000-6zM17 18v4M17 21h2" /></svg>} />
            </div>
            <Divider label="or" />
            <form onSubmit={send} style={{ display: "grid", gap: 14, textAlign: "left" }}>
              <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} error={error || undefined} />
              <Button type="submit" size="lg" style={{ justifyContent: "center" }}>Email me a code</Button>
            </form>
          </>
        ) : step === "code" ? (
          <>
            <div>
              <h1 style={{ margin: 0, font: "650 26px/1.25 var(--font-sans)", letterSpacing: "-0.02em" }}>Check your email</h1>
              <p style={{ margin: "8px 0 0", fontSize: 15, color: "var(--fg2, #52525b)" }}>We sent a six-digit code to <b style={{ fontWeight: 600, color: "var(--fg1, #18181b)" }}>{email}</b>.</p>
            </div>
            <div style={{ justifySelf: "center" }}><VerificationCodeInput autoFocus groupSize={3} error={error || undefined} hint="It works for 10 minutes. In this demo it is 123456." onChange={() => setError("")} onComplete={(c) => (c === "123456" ? setStep("done") : setError("That code isn't right."))} /></div>
            <Button variant="ghost" onClick={() => { setError(""); setStep("email"); }} style={{ justifySelf: "center" }}>Use another email</Button>
          </>
        ) : (
          <div role="status">
            <h1 style={{ margin: 0, font: "650 26px/1.25 var(--font-sans)", letterSpacing: "-0.02em" }}>You’re in</h1>
            <p style={{ margin: "8px 0 20px", fontSize: 15, color: "var(--fg2, #52525b)" }}>Opening your workspace.</p>
            <Button variant="outline" onClick={() => setStep("email")}>Start again</Button>
          </div>
        )}
      </div>
    </div>
  );
}
