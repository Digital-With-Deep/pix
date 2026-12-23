import * as React from "react";
import { Button, Callout, CopyButton, QRCode, VerificationCodeInput } from "@pix-ui/react";

// Turn on two-step sign-in: scan, confirm with a code, save the recovery codes.
// Get the setup link, the key and the codes from your auth provider. These are made up.
const KEY = "DEMO KEY4 PIXU ISAM PLE2";
const LINK = "otpauth://totp/Northwind:dana@northwind.example?secret=DEMOKEY4PIXUISAMPLE2&issuer=Northwind";
const CODES = ["K7QP-2MXA", "9TRD-LW4E", "HV3N-8CYB", "PZ6J-QF1K", "4XGS-MU7T", "WB2E-R9DN"];

export default function TwoFactor() {
  const [step, setStep] = React.useState<"scan" | "codes" | "on">("scan");
  const [error, setError] = React.useState("");
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", placeItems: "center", minHeight: 640, padding: 24, background: "var(--bg-muted, #f4f4f5)", color: "var(--fg1, #18181b)" }}>
      <div style={{ width: "100%", maxWidth: 460, boxSizing: "border-box", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 20, padding: "clamp(20px, 5vw, 32px)", borderRadius: 12, border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)" }}>
        {step === "scan" ? (
          <>
            <div><h1 style={{ margin: 0, font: "650 22px/1.3 var(--font-sans)" }}>Protect your account</h1><p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>You approve what agents send and spend, so your sign-in needs a second step.</p></div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
              <QRCode value={LINK} size={156} label="Setup code for an authenticator app" />
              <div style={{ flex: "1 1 180px", fontSize: 14, lineHeight: 1.5 }}><b style={{ fontWeight: 600 }}>1. Scan with an authenticator app</b><p style={{ margin: "6px 0 0", color: "var(--fg2, #52525b)" }}>Can’t scan? Type this key.</p>
                <span style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}><code style={{ font: "500 12px var(--font-mono)" }}>{KEY}</code><CopyButton size="sm" text={KEY.replace(/ /g, "")} label="Copy the key" /></span></div>
            </div>
            <VerificationCodeInput label="2. Enter the code it shows" groupSize={3} hint="In this demo it is 123456." error={error || undefined} onChange={() => setError("")} onComplete={(c) => (c === "123456" ? setStep("codes") : setError("That code isn't right. Codes change every 30 seconds."))} />
          </>
        ) : step === "codes" ? (
          <>
            <div><h1 style={{ margin: 0, font: "650 22px/1.3 var(--font-sans)" }}>Save your recovery codes</h1><p style={{ margin: "6px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>Each one signs you in once if you lose your phone.</p></div>
            <ul aria-label="Recovery codes" style={{ listStyle: "none", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: 0, padding: 14, borderRadius: 8, background: "var(--bg-subtle, #fafafa)", border: "1px solid var(--border, #e4e4e7)", font: "500 14px/1.6 var(--font-mono)" }}>{CODES.map((c) => <li key={c}>{c}</li>)}</ul>
            <Callout tone="warn" title="You won't see these again">Keep them somewhere your agents can’t read.</Callout>
            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10 }}><CopyButton variant="outline" text={CODES.join("\n")} label="Copy all codes" /><Button onClick={() => setStep("on")}>I saved them</Button></div>
          </>
        ) : (
          <div role="status" style={{ display: "grid", gap: 14, justifyItems: "start" }}><h1 style={{ margin: 0, font: "650 22px/1.3 var(--font-sans)" }}>Two-step sign-in is on</h1><p style={{ margin: 0, fontSize: 14, color: "var(--fg2, #52525b)" }}>We’ll ask for a code on new devices, and before you raise an agent’s limits.</p><Button variant="outline" onClick={() => setStep("scan")}>Show it again</Button></div>
        )}
      </div>
    </div>
  );
}
