import * as React from "react";
import { Button, FileUpload, Illustration, ModelSelector, RadioGroup, TagsInput, TextField, type UploadFile } from "@pix-ui/react";

// Sign up with progress in a sidebar: account, team, first agent, sources.
// Each step keeps its answers when people go back. Wire finish to your API.
const STEPS = [["Your workspace", "A name and who is in it"], ["First agent", "What it helps with"], ["What it may do", "Alone, or with a person"], ["Sources", "Where answers come from"]];
const MODELS = [
  { id: "balanced", name: "Balanced", description: "Good answers at a fair price. Start here.", badge: "Default" },
  { id: "careful", name: "Careful", description: "Slower and stronger, for hard questions." },
  { id: "quick", name: "Quick", description: "Fast and low cost, for simple ones." },
];

export default function SignUpSteps() {
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState("Northwind");
  const [people, setPeople] = React.useState<string[]>([]);
  const [job, setJob] = React.useState("support");
  const [model, setModel] = React.useState("balanced");
  const [level, setLevel] = React.useState("ask");
  const [files, setFiles] = React.useState<UploadFile[]>([]);
  const done = step === STEPS.length;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", minHeight: 660, background: "var(--surface, #fff)", color: "var(--fg1, #18181b)" }}>
      <aside style={{ flex: "1 1 240px", maxWidth: "100%", boxSizing: "border-box", padding: "28px 26px", background: "var(--bg-subtle, #fafafa)", borderRight: "1px solid var(--border, #e4e4e7)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 32, font: "650 16px var(--font-sans)" }}><span style={{ width: 24, height: 24, borderRadius: 6, background: "var(--fg1, #18181b)" }} />Northwind</div>
        <ol aria-label="Progress" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {STEPS.map(([title, text], i) => { const past = i < step, now = i === step; return (
            <li key={title} aria-current={now ? "step" : undefined} style={{ position: "relative", display: "flex", gap: 13, paddingBottom: i < STEPS.length - 1 ? 26 : 0 }}>
              {i < STEPS.length - 1 ? <span aria-hidden="true" style={{ position: "absolute", left: 12.5, top: 28, bottom: 2, width: 1, background: past ? "var(--fg1, #18181b)" : "var(--border-strong, #d4d4d8)" }} /> : null}
              <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: 26, height: 26, flexShrink: 0, boxSizing: "border-box", borderRadius: 999, font: "600 12px var(--font-sans)", background: past ? "var(--fg1, #18181b)" : "var(--surface, #fff)", color: past ? "var(--fg-inverse, #fff)" : "var(--fg1, #18181b)", border: `1.5px solid ${past || now ? "var(--fg1, #18181b)" : "var(--border-strong, #d4d4d8)"}` }}>{past ? <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg> : i + 1}</span>
              <span><span style={{ display: "block", font: `${now ? 600 : 500} 14px/26px var(--font-sans)`, color: past || now ? "var(--fg1, #18181b)" : "var(--fg2, #52525b)" }}>{title}</span><span style={{ fontSize: 13, color: "var(--fg2, #52525b)" }}>{text}</span></span>
            </li>); })}
        </ol>
      </aside>
      <main style={{ flex: "3 1 420px", minWidth: 0, display: "flex", flexDirection: "column", padding: "clamp(28px, 6vw, 64px) clamp(20px, 6vw, 72px)", boxSizing: "border-box" }}>
        <div style={{ width: "100%", maxWidth: 520, margin: "0 auto", display: "grid", gap: 20, alignContent: "start", flex: 1 }}>
          {done ? (
            <div role="status" style={{ display: "grid", justifyItems: "center", textAlign: "center", gap: 6, paddingTop: 40 }}>
              <Illustration name="done" size={170} /><h1 style={{ margin: "10px 0 0", font: "650 26px/1.25 var(--font-sans)" }}>{name} is ready</h1>
              <p style={{ margin: "0 0 14px", maxWidth: 360, fontSize: 15, color: "var(--fg2, #52525b)" }}>Ask your agent something you already know the answer to. It is the quickest way to see what it needs.</p>
              <Button onClick={() => {}}>Open the workspace</Button><Button variant="ghost" onClick={() => setStep(0)}>Start again</Button>
            </div>
          ) : (
            <>
              <h1 style={{ margin: 0, font: "650 26px/1.25 var(--font-sans)", letterSpacing: "-0.02em" }}>{["Name your workspace", "What should it help with?", "How much may it do alone?", "What should it read?"][step]}</h1>
              {step === 0 ? <><TextField label="Workspace name" value={name} onChange={setName} /><TagsInput label="Invite people" value={people} onChange={setPeople} placeholder="name@company.com" hint="Optional. You can do this later." validate={(v) => (/^\S+@\S+\.\S+$/.test(v) ? null : `${v} isn't an email address.`)} /></> : null}
              {step === 1 ? <><RadioGroup variant="cards" columns={2} value={job} onChange={setJob} options={[{ value: "support", label: "Answer customers", description: "Orders, returns and billing" }, { value: "research", label: "Do research", description: "Read, compare and report" }, { value: "finance", label: "Match invoices", description: "Find what doesn't add up" }, { value: "other", label: "Something else", description: "Start with an empty agent" }]} /><div><div style={{ marginBottom: 6, fontSize: 13, fontWeight: 500 }}>Model</div><ModelSelector models={MODELS} value={model} onChange={setModel} /></div></> : null}
              {step === 2 ? <RadioGroup variant="cards" value={level} onChange={setLevel} options={[{ value: "suggest", label: "Suggest only", description: "It drafts. People send." }, { value: "ask", label: "Ask first", description: "It acts once a person approves.", meta: "Recommended" }, { value: "limits", label: "Act within limits", description: "It asks above $50 and for anything it can't undo." }]} /> : null}
              {step === 3 ? <FileUpload files={files} hint="PDF, Word or Markdown. You can skip this." onAdd={(f) => setFiles((p) => [...p, ...f.map((x, i) => ({ id: `${x.name}${p.length + i}`, name: x.name, size: x.size, status: "ready" as const }))])} onRemove={(f) => setFiles((p) => p.filter((x) => x.id !== f.id))} /> : null}
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginTop: 8 }}>
                <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
                <Button disabled={step === 0 && !name.trim()} onClick={() => setStep(step + 1)}>{step === STEPS.length - 1 ? "Finish" : "Continue"}</Button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
