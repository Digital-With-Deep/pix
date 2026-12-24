import * as React from "react";
import { Button, FeaturedIcon, VerificationCodeInput } from "@pix-ui/react";

// Verify an email address in three screens: check your email, enter the code, done.
// Replace check with your API. The demo code is 123456.
export default function VerifyEmail() {
  const [step, setStep] = React.useState<"sent" | "code" | "done">("sent");
  const [error, setError] = React.useState("");
  const [left, setLeft] = React.useState(0);
  React.useEffect(() => { if (!left) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  const view = {
    sent: { tone: "neutral", icon: "M4 6h16v12H4zM4 7l8 6 8-6", title: "Check your email" },
    code: { tone: "neutral", icon: "M4 6h16v12H4zM4 7l8 6 8-6", title: "Enter the code" },
    done: { tone: "accent", icon: "M5 13l4 4L19 7", title: "Email verified" },
  }[step] as { tone: "neutral" | "accent"; icon: string; title: string };
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", placeItems: "center", minHeight: 560, padding: 24, background: "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
      <div style={{ width: "100%", maxWidth: 380, display: "grid", justifyItems: "center", gap: 14, textAlign: "center" }}>
        <FeaturedIcon tone={view.tone} variant="outline" size="xl" iconPath={view.icon} />
        <h1 style={{ margin: "8px 0 0", font: "650 26px/1.25 var(--font-sans)", letterSpacing: "-0.02em" }}>{view.title}</h1>
        {step === "sent" ? (
          <>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>We sent a link to <b style={{ fontWeight: 600, color: "var(--fg1, #18181b)" }}>dana@northwind.example</b>. Agents can email you once it is verified.</p>
            <Button size="lg" onClick={() => setStep("code")} style={{ marginTop: 10 }}>Enter a code instead</Button>
          </>
        ) : step === "code" ? (
          <>
            <p style={{ margin: "0 0 8px", fontSize: 15, color: "var(--fg2, #52525b)" }}>It is in the same email.</p>
            <VerificationCodeInput autoFocus groupSize={3} hint="In this demo it is 123456." error={error || undefined} onChange={() => setError("")} onComplete={(c) => (c === "123456" ? setStep("done") : setError("That code isn't right."))} />
          </>
        ) : (
          <>
            <p role="status" style={{ margin: 0, fontSize: 15, color: "var(--fg2, #52525b)" }}>Your account is ready.</p>
            <Button size="lg" onClick={() => setStep("sent")} style={{ marginTop: 10 }}>Continue</Button>
          </>
        )}
        {step !== "done" ? (
          <>
            <p style={{ margin: "14px 0 0", fontSize: 14, color: "var(--fg2, #52525b)" }}>No email? <button type="button" disabled={left > 0} onClick={() => setLeft(30)} style={{ padding: 0, border: 0, background: "none", font: "inherit", fontWeight: 600, color: "var(--fg1, #18181b)", textDecoration: "underline", cursor: left ? "default" : "pointer" }}>{left ? `Sent. Try again in ${left}s` : "Send it again"}</button></p>
            <a href="#log-in" style={{ fontSize: 14, fontWeight: 500, color: "var(--fg2, #52525b)" }}>Back to log in</a>
          </>
        ) : null}
      </div>
    </div>
  );
}
