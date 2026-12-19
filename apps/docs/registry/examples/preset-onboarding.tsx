import * as React from "react";
import { Button, Checkbox, Stepper, TextField } from "@pix-ui/react";

// First-run onboarding in three steps: name the workspace, invite people, pick what to set up first.
const STEPS = ["Workspace", "Invite", "Get started"];

export default function Onboarding() {
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState("Northwind");
  const [emails, setEmails] = React.useState("");
  const [goals, setGoals] = React.useState<string[]>(["dashboards"]);
  const toggle = (g: string) => setGoals((all) => (all.includes(g) ? all.filter((x) => x !== g) : [...all, g]));
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 520, padding: 24, background: "var(--bg-muted, #f4f4f5)" }}>
      <div style={{ width: "100%", maxWidth: 520, display: "grid", gap: 20, padding: 28, borderRadius: 12, border: "1px solid var(--border, #e4e4e7)", background: "var(--surface, #fff)" }}>
        <Stepper steps={STEPS} current={step} onStepClick={(i) => i < step && setStep(i)} />
        {step === 0 ? (
          <div style={{ display: "grid", gap: 14 }}>
            <h1 style={{ margin: 0, font: "650 20px/1.3 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Name your workspace</h1>
            <TextField label="Workspace name" value={name} onChange={setName} hint="You can change this later in Settings." />
          </div>
        ) : step === 1 ? (
          <div style={{ display: "grid", gap: 14 }}>
            <h1 style={{ margin: 0, font: "650 20px/1.3 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Invite your team</h1>
            <TextField label="Email addresses" value={emails} onChange={setEmails} placeholder="kenji@northwind.example, lea@northwind.example" hint="Separate addresses with commas. You can skip this." />
          </div>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            <h1 style={{ margin: 0, font: "650 20px/1.3 var(--font-sans)", color: "var(--fg1, #18181b)" }}>What should we set up first?</h1>
            <Checkbox checked={goals.includes("dashboards")} onChange={() => toggle("dashboards")} label="Dashboards" description="Charts and KPIs for your team." />
            <Checkbox checked={goals.includes("agents")} onChange={() => toggle("agents")} label="Agents" description="Jobs that run on their own and ask before risky steps." />
            <Checkbox checked={goals.includes("alerts")} onChange={() => toggle("alerts")} label="Alerts" description="Tell people when a number moves." />
          </div>
        )}
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          {step > 0 ? <Button variant="ghost" onClick={() => setStep(step - 1)}>Back</Button> : null}
          <Button variant="primary" disabled={step === 0 && !name.trim()} onClick={() => setStep(Math.min(step + 1, STEPS.length - 1))}>{step === STEPS.length - 1 ? "Finish" : "Continue"}</Button>
        </div>
      </div>
    </div>
  );
}
