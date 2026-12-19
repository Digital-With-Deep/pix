import * as React from "react";
import { Button, Checkbox, Stepper, TextField } from "@pix-ui/react";

// Sign up in two steps: the account, then the workspace. Replace finish() with your sign-up call.
export default function SignUp() {
  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState({ name: "", email: "", password: "", workspace: "", terms: false });
  const set = (k: keyof typeof form) => (v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));
  const strong = form.password.length >= 12 ? "Strong" : form.password.length >= 8 ? "Good" : form.password ? "Too short" : "";
  const accountOk = form.name.trim() && form.email.includes("@") && form.password.length >= 8;
  const [done, setDone] = React.useState(false);
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 560, padding: 24, background: "var(--bg-muted, #f4f4f5)" }}>
      <div style={{ width: "100%", maxWidth: 420, display: "grid", gap: 18, padding: 28, borderRadius: 12, border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)" }}>
        <div>
          <h1 style={{ margin: 0, font: "650 22px/1.25 var(--font-sans)", color: "var(--fg1, #18181b)" }}>{done ? "You're all set" : "Create your account"}</h1>
          <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--fg2, #52525b)" }}>{done ? `${form.workspace || "Your workspace"} is ready. Invite your team next.` : "Free for 14 days. No card needed."}</p>
        </div>
        {done ? <Button variant="primary" onClick={() => {}}>Go to the dashboard</Button> : (
          <>
            <Stepper steps={["Account", "Workspace"]} current={step} />
            {step === 0 ? (
              <div style={{ display: "grid", gap: 14 }}>
                <TextField label="Full name" value={form.name} onChange={set("name")} required />
                <TextField label="Work email" type="email" value={form.email} onChange={set("email")} required />
                <TextField label="Password" type="password" value={form.password} onChange={set("password")} required hint={strong ? `${strong}. Use 12 or more characters.` : "Use 12 or more characters."} />
                <Button variant="primary" disabled={!accountOk} onClick={() => setStep(1)}>Continue</Button>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 14 }}>
                <TextField label="Workspace name" value={form.workspace} onChange={set("workspace")} placeholder="Northwind" required />
                <Checkbox checked={form.terms} onChange={set("terms")} label="I agree to the terms of service and privacy policy" />
                <div style={{ display: "flex", gap: 8 }}>
                  <Button variant="outline" onClick={() => setStep(0)}>Back</Button>
                  <Button variant="primary" disabled={!form.workspace.trim() || !form.terms} onClick={() => setDone(true)} style={{ flex: 1 }}>Create workspace</Button>
                </div>
              </div>
            )}
            <p style={{ margin: 0, textAlign: "center", fontSize: 13, color: "var(--fg2, #52525b)" }}>
              Already have an account? <a href="#sign-in" style={{ color: "var(--fg1, #18181b)", fontWeight: 600 }}>Sign in</a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
