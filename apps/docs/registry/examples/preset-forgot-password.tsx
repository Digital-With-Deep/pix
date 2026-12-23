import * as React from "react";
import { Button, FeaturedIcon, TextField } from "@pix-ui/react";

// Reset a password in four screens: ask, check email, choose a new one, done.
// The answer is the same whether or not the address has an account, so nobody can fish for one.
type Step = "ask" | "sent" | "choose" | "done";
const VIEW: Record<Step, [string, string]> = {
  ask: ["Forgot your password?", "M8 11V8a4 4 0 018 0v3M6 11h12v9H6zM12 15v2"],
  sent: ["Check your email", "M4 6h16v12H4zM4 7l8 6 8-6"],
  choose: ["Choose a new password", "M14 10a4 4 0 10-3.5 4L12 15.5V18h2.5v2.5H18V17l-4.2-4.2c.1-.9.2-1.8.2-2.8zM9.5 9.5h.01"],
  done: ["Password changed", "M5 13l4 4L19 7"],
};

export default function ForgotPassword() {
  const [step, setStep] = React.useState<Step>("ask");
  const [email, setEmail] = React.useState("");
  const [a, setA] = React.useState("");
  const [b, setB] = React.useState("");
  const [error, setError] = React.useState("");
  const [title, icon] = VIEW[step];
  const text = { fontSize: 15, lineHeight: 1.5, color: "var(--fg2, #52525b)", margin: 0 };
  const go = (to: Step) => { setError(""); setStep(to); };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", placeItems: "center", minHeight: 600, padding: 24, background: "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
      <div style={{ width: "100%", maxWidth: 360, display: "grid", gap: 20 }}>
        <div style={{ display: "grid", justifyItems: "center", gap: 12, textAlign: "center" }}>
          <FeaturedIcon variant="outline" size="xl" tone={step === "done" ? "accent" : "neutral"} iconPath={icon} />
          <h1 style={{ margin: "6px 0 0", font: "650 26px/1.25 var(--font-sans)", letterSpacing: "-0.02em" }}>{title}</h1>
          <p style={text}>{{ ask: "Enter your email and we'll send a link to reset it.", sent: `If ${email || "that address"} has an account, the link is on its way. It works for one hour.`, choose: "Use one you don't use anywhere else.", done: "You're signed out on other devices. Your agents keep running." }[step]}</p>
        </div>
        {step === "ask" ? (
          <form onSubmit={(e) => { e.preventDefault(); if (/^\S+@\S+\.\S+$/.test(email)) go("sent"); else setError("Enter your email address."); }} style={{ display: "grid", gap: 16 }}>
            <TextField label="Email" type="email" autoComplete="email" value={email} onChange={setEmail} error={error || undefined} placeholder="you@company.com" />
            <Button type="submit" size="lg" style={{ justifyContent: "center" }}>Send the link</Button>
          </form>
        ) : step === "sent" ? (
          <Button size="lg" onClick={() => go("choose")} style={{ justifyContent: "center" }}>Open the link (demo)</Button>
        ) : step === "choose" ? (
          <form onSubmit={(e) => { e.preventDefault(); if (a.length < 10) setError("Use at least 10 characters."); else if (a !== b) setError("The two passwords don't match."); else go("done"); }} style={{ display: "grid", gap: 16 }}>
            <TextField label="New password" type="password" autoComplete="new-password" value={a} onChange={setA} hint="At least 10 characters." />
            <TextField label="Type it again" type="password" autoComplete="new-password" value={b} onChange={setB} error={error || undefined} />
            <Button type="submit" size="lg" style={{ justifyContent: "center" }}>Change password</Button>
          </form>
        ) : (
          <Button size="lg" onClick={() => { setA(""); setB(""); go("ask"); }} style={{ justifyContent: "center" }}>Continue to log in</Button>
        )}
        {step !== "done" ? <a href="#log-in" style={{ justifySelf: "center", fontSize: 14, fontWeight: 500, color: "var(--fg2, #52525b)" }}>Back to log in</a> : null}
      </div>
    </div>
  );
}
