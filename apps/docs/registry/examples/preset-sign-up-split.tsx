import * as React from "react";
import { Button, Divider, FeaturedIcon, SocialButton, TextField } from "@pix-ui/react";

// Sign up, split: a short form beside three things the product will do in the first week.
// Replace the three points with your own, and wire submit to your auth provider.
const POINTS = [
  ["Answers from your own sources", "Add documents and every claim comes with a link to where it was found.", "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"],
  ["Asks before it acts", "Refunds, emails and changes wait for a person until you say otherwise.", "M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6zM9 12l2 2 4-4"],
  ["Shows what it did", "Every run keeps its steps, tools and cost, so you can check any answer.", "M4 6h4M4 12h4M4 18h4M12 6h8M12 12h8M12 18h5"],
];
const RULES: [string, (p: string) => boolean][] = [["At least 10 characters", (p) => p.length >= 10], ["A number or a symbol", (p) => /[^a-zA-Z]/.test(p)]];

export default function SignUpSplit() {
  const [form, setForm] = React.useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = React.useState<{ name?: string; email?: string; password?: string }>({});
  const [busy, setBusy] = React.useState(false);
  const set = (k: keyof typeof form) => (v: string) => { setForm((f) => ({ ...f, [k]: v })); setErrors((x) => ({ ...x, [k]: undefined })); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = {
      name: form.name.trim() ? undefined : "Enter your name.",
      email: /^\S+@\S+\.\S+$/.test(form.email) ? undefined : "Enter your work email.",
      password: RULES.every(([, ok]) => ok(form.password)) ? undefined : "Choose a stronger password.",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true); setTimeout(() => setBusy(false), 900);
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap-reverse", minHeight: 700, background: "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
      <aside aria-label="What you get" style={{ flex: "1 1 340px", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 28, padding: "44px clamp(20px, 5vw, 56px)", boxSizing: "border-box", background: "var(--bg-muted, #f4f4f5)" }}>
        <h2 style={{ margin: 0, maxWidth: 380, font: "650 clamp(24px, 3vw, 32px)/1.2 var(--font-sans)", letterSpacing: "-0.02em" }}>An agent your team can check.</h2>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 22 }}>
          {POINTS.map(([title, text, d]) => (
            <li key={title} style={{ display: "flex", gap: 14 }}>
              <FeaturedIcon variant="outline" iconPath={d} />
              <div style={{ maxWidth: 340 }}><h3 style={{ margin: 0, font: "600 15px/1.4 var(--font-sans)" }}>{title}</h3><p style={{ margin: "3px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>{text}</p></div>
            </li>
          ))}
        </ul>
      </aside>
      <div style={{ flex: "1 1 360px", minWidth: 0, display: "grid", placeItems: "center", padding: "44px clamp(20px, 5vw, 56px)", boxSizing: "border-box" }}>
        <form onSubmit={submit} style={{ width: "100%", maxWidth: 360, display: "grid", gap: 16 }}>
          <div><h1 style={{ margin: 0, font: "650 28px/1.2 var(--font-sans)", letterSpacing: "-0.02em" }}>Create an account</h1><p style={{ margin: "8px 0 0", fontSize: 15, color: "var(--fg2, #52525b)" }}>Your first agent takes about five minutes to set up.</p></div>
          <SocialButton provider="Google" action="sign-up" fullWidth onClick={() => {}} />
          <Divider label="or" />
          <TextField label="Name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
          <TextField label="Work email" type="email" autoComplete="email" value={form.email} onChange={set("email")} error={errors.email} placeholder="you@company.com" />
          <TextField label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} error={errors.password} />
          <ul aria-label="Password rules" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6, fontSize: 13 }}>
            {RULES.map(([text, ok]) => { const met = ok(form.password); return (
              <li key={text} style={{ display: "flex", alignItems: "center", gap: 8, color: met ? "var(--success-fg, #047857)" : "var(--fg2, #52525b)" }}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{met ? <path d="M5 13l4 4L19 7" /> : <circle cx="12" cy="12" r="7" />}</svg>{text}<span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)" }}>{met ? ", done" : ", not yet"}</span>
              </li>); })}
          </ul>
          <Button type="submit" size="lg" loading={busy} loadingLabel="Creating your account" style={{ justifyContent: "center" }}>Create account</Button>
          <p style={{ margin: 0, textAlign: "center", fontSize: 14, color: "var(--fg2, #52525b)" }}>Already have one? <a href="#log-in" style={{ fontWeight: 600, color: "var(--fg1, #18181b)" }}>Log in</a></p>
        </form>
      </div>
    </div>
  );
}
