import * as React from "react";
import { AutonomySetting, Button, Card, Drawer, FormActions, ModelSelector, SecondaryNav, SectionHeader, Slider, Switch, TagsInput, Textarea, ToastProvider, useToast, type AutonomyLevel } from "@pix-ui/react";

// AI settings: the model, how much agents may do, spending limits and what happens to data.
// Everything is saved together, and the bar at the bottom shows only when something changed.
const MODELS = [
  { id: "balanced", name: "Balanced", description: "Good answers at a fair price.", badge: "Default" },
  { id: "careful", name: "Careful", description: "Slower and stronger, for hard questions." },
  { id: "quick", name: "Quick", description: "Fast and low cost, for simple ones." },
];
const NAV = [{ heading: true, label: "You" }, { key: "profile", label: "Profile" }, { key: "notify", label: "Notifications" }, { heading: true, label: "Workspace" }, { key: "ai", label: "AI and data" }, { key: "team", label: "Team", badge: 5 }, { key: "billing", label: "Billing" }, { key: "keys", label: "API keys" }];
const START = { model: "balanced", level: "confirm" as AutonomyLevel, limit: 50, rules: "Write plainly. Never promise a delivery date that isn't in the order.", off: ["Refund over $500", "Delete a customer"], train: false, keep: true, mask: true };

function Row({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 40px", padding: "22px 0", borderBottom: "1px solid var(--border, #e4e4e7)" }}><div style={{ flex: "1 1 200px" }}><h3 style={{ margin: 0, font: "600 14px/1.45 var(--font-sans)" }}>{title}</h3><p style={{ margin: "3px 0 0", fontSize: 13, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>{text}</p></div><div style={{ flex: "2 1 320px", minWidth: 0 }}>{children}</div></div>;
}

function Settings() {
  const { toast } = useToast();
  const [saved, setSaved] = React.useState(START);
  const [s, setS] = React.useState(START);
  const [at, setAt] = React.useState("ai");
  const [menu, setMenu] = React.useState(false);
  const set = <K extends keyof typeof START>(k: K, v: (typeof START)[K]) => setS((p) => ({ ...p, [k]: v }));
  const dirty = JSON.stringify(s) !== JSON.stringify(saved);
  return (
    <div style={{ containerType: "inline-size", width: "100%" }}>
    <div className="preset-ai" style={{ display: "flex", minHeight: 900, background: "var(--bg, #fff)", color: "var(--fg1, #18181b)" }}>
      <div className="preset-ai-nav" style={{ flexShrink: 0 }}><SecondaryNav title="Settings" width={220} style={{ height: "100%" }} activeKey={at} onNavigate={setAt} items={NAV} /></div>
      <main style={{ flex: 1, minWidth: 0, padding: "28px clamp(16px, 4vw, 44px) 40px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          <div className="preset-ai-menu" style={{ display: "none", marginBottom: 16 }}><Drawer side="left" size="sm" title="Settings" open={menu} onOpenChange={setMenu} trigger={<Button variant="outline" size="sm" iconPath="M4 7h16M4 12h16M4 17h16">All settings</Button>}><SecondaryNav label="Settings" items={NAV} activeKey={at} onNavigate={(k) => { setAt(k); setMenu(false); }} style={{ width: "100%", border: 0 }} /></Drawer></div>
          <SectionHeader headingLevel={2} size="lg" title="AI and data" description="These apply to every agent in the workspace. An agent can be stricter, never looser." />
          <Row title="Model" text="What agents use unless one says otherwise."><ModelSelector models={MODELS} value={s.model} onChange={(v) => set("model", v)} /></Row>
          <Row title="How much agents may do" text="The most any agent can do without a person."><AutonomySetting label="Limit" value={s.level} onChange={(v) => set("level", v)} /></Row>
          <Row title="Spending without asking" text="Refunds and purchases above this wait for approval."><Slider label="Per action" min={0} max={200} step={10} value={s.limit} onChange={(v: number) => set("limit", v)} formatValue={(v: number) => `$${v}`} /></Row>
          <Row title="Never allowed" text="Agents can't do these, even with approval."><TagsInput label="Actions" value={s.off} onChange={(v) => set("off", v)} placeholder="Add an action" /></Row>
          <Row title="House rules" text="Added to the instructions of every agent."><Textarea label="Rules" rows={3} value={s.rules} onChange={(v) => set("rules", v)} /></Row>
          <Row title="Data" text="What happens to conversations and files."><div style={{ display: "grid", gap: 4 }}>
            <Switch checked={s.mask} onChange={(v) => set("mask", v)} label="Hide card and ID numbers before the model sees them" divider />
            <Switch checked={s.keep} onChange={(v) => set("keep", v)} label="Keep conversations for 90 days" divider />
            <Switch checked={s.train} onChange={(v) => set("train", v)} label="Let our provider train on conversations" />
          </div></Row>
          <Card style={{ marginTop: 22 }} title="Stop all agents" description="Running work pauses at its next step. Nothing is lost." action={<Button variant="destructive" onClick={() => toast({ title: "Agents are paused" })}>Stop all</Button>} />
          <div style={{ position: "sticky", bottom: 0, marginTop: 20 }}>{dirty ? <FormActions status="You have changes that aren't saved." ><Button variant="outline" onClick={() => setS(saved)}>Undo</Button><Button onClick={() => { setSaved(s); toast({ tone: "truth", title: "Saved for all agents" }); }}>Save</Button></FormActions> : null}</div>
        </div>
      </main>
      <style>{`@container (max-width: 760px){ .preset-ai-nav{ display: none; } .preset-ai-menu{ display: block !important; } }`}</style>
    </div>
    </div>
  );
}

export default function SettingsAI() { return <ToastProvider placement="bottom-right"><Settings /></ToastProvider>; }
