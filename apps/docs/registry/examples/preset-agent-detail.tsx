import * as React from "react";
import { ActivityFeed, ActivityGauge, Avatar, Badge, Button, Card, IconButton, MarkdownEditor, Menu, Page, Sparkline, Switch, Tabs } from "@pix-ui/react";

// One agent: what it is for, how it is doing, what it may use, and its instructions.
// The same shape works for a customer or a project. Replace AGENT and TOOLS with your data.
const TOOLS = [["orders.lookup", "Reads", true], ["policy.search", "Reads", true], ["refunds.issue", "Asks first above $50", true], ["email.send", "Asks first", true], ["customers.delete", "Never allowed", false]] as const;

export default function AgentDetail() {
  const [on, setOn] = React.useState(true);
  const [tab, setTab] = React.useState("overview");
  const [tools, setTools] = React.useState<Record<string, boolean>>(Object.fromEntries(TOOLS.map(([n, , v]) => [n, v])));
  const [text, setText] = React.useState("You help customers with **orders and returns**.\n\n- Look up the order before you answer.\n- Link the policy you relied on.\n- If two orders match, ask which one.\n");
  const fact = (k: string, v: React.ReactNode) => <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "9px 0", fontSize: 14 }}><dt style={{ color: "var(--fg2, #52525b)" }}>{k}</dt><dd style={{ margin: 0, textAlign: "right" }}>{v}</dd></div>;
  return (
    <div style={{ "--radius-card": "12px", minHeight: 860, background: "var(--bg, #fff)" } as React.CSSProperties}>
      <Page breadcrumb={[{ label: "Agents", href: "#agents" }, { label: "Support" }]} title="Support" secondary="Answers questions about orders, returns and billing in chat and email."
        meta={<><Badge tone={on ? "success" : "neutral"} dot>{on ? "Working" : "Paused"}</Badge><Badge tone="outline">Version 13</Badge></>}
        actions={<><Button variant="outline" onClick={() => setOn(!on)}>{on ? "Pause" : "Resume"}</Button><Button onClick={() => {}}>Talk to it</Button><Menu trigger={<IconButton label="More" iconPath="M6 12h.01M12 12h.01M18 12h.01" />} items={[{ label: "Duplicate", onSelect: () => {} }, { label: "Export", onSelect: () => {} }, { separator: true }, { label: "Delete", tone: "danger", onSelect: () => {} }]} /></>}
        below={<Tabs value={tab} onChange={setTab} tabs={[{ value: "overview", label: "Overview" }, { value: "instructions", label: "Instructions" }, { value: "tools", label: "Tools", count: TOOLS.length }]} />}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 20 }}>
          <div style={{ flex: "3 1 440px", minWidth: 0, display: "grid", gap: 16 }}>
            {tab === "overview" ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
                  {([["Conversations", "1,204", "this week", [140, 162, 171, 90, 84, 180, 201]], ["Handed to a person", "9%", "was 14%", [14, 13, 13, 12, 11, 10, 9]], ["Typical answer", "6 s", "was 9 s", [9, 9, 8, 8, 7, 6, 6]]] as [string, string, string, number[]][]).map(([l, v, n, t]) => (
                    <div key={l} style={{ padding: "14px 16px", borderRadius: "var(--radius-card)", border: "1px solid var(--border, #e4e4e7)" }}><div style={{ fontSize: 13, color: "var(--fg2, #52525b)" }}>{l}</div><div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 8, marginTop: 4 }}><b style={{ font: "600 24px/1.2 var(--font-sans)" }}>{v}</b><Sparkline values={t} width={64} height={26} /></div><div style={{ fontSize: 12, color: "var(--fg2, #52525b)" }}>{n}</div></div>
                  ))}
                </div>
                <Card title="What it did"><ActivityFeed items={[
                  { id: "1", group: "Today", actor: "Support", agent: true, action: "sent the return label for", target: "Order 7739", time: "2 min ago", tone: "truth" },
                  { id: "2", group: "Today", actor: "Support", agent: true, action: "asked you about", target: "Refund $212.50", time: "14 min ago", tone: "fault", actions: <Button size="sm" variant="outline" onClick={() => {}}>Review</Button> },
                  { id: "3", group: "Yesterday", actor: "Priya Nair", action: "corrected an answer on", target: "Gift returns", time: "4:12 PM", quote: "Ask for the order email first. Store credit only comes after that." },
                ]} /></Card>
              </>
            ) : tab === "instructions" ? (
              <div style={{ display: "grid", gap: 12 }}><MarkdownEditor label="Instructions" value={text} onChange={setText} rows={10} hint="A change starts a new version. The current one keeps working until you release it." /><Button style={{ justifySelf: "start" }} onClick={() => {}}>Save as version 14</Button></div>
            ) : (
              <Card title="Tools" description="What it can reach, and when it has to ask." padding="none">
                {TOOLS.map(([name, rule], i) => <div key={name} style={{ padding: "4px 16px", borderTop: i ? "1px solid var(--border, #e4e4e7)" : 0 }}><Switch checked={tools[name]} disabled={rule === "Never allowed"} onChange={(v: boolean) => setTools((t) => ({ ...t, [name]: v }))} label={name} description={rule} /></div>)}
              </Card>
            )}
          </div>
          <aside aria-label="About this agent" style={{ flex: "1 1 260px", minWidth: 0, display: "grid", gap: 16 }}>
            <Card title="Quality"><ActivityGauge size={150} items={[{ label: "Facts right", value: 81 }, { label: "Cites sources", value: 63 }, { label: "Follows rules", value: 97 }]} formatValue={(v) => `${v}%`} center="320" centerLabel="cases" /></Card>
            <Card title="Details"><dl style={{ margin: "-6px 0" }}>{fact("Owner", <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><Avatar name="Priya Nair" size={22} />Priya Nair</span>)}{fact("Model", <code style={{ font: "500 13px var(--font-mono)" }}>balanced</code>)}{fact("Cost this month", <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>$1,284.20</span>)}{fact("Created", "Mar 4, 2026")}</dl></Card>
          </aside>
        </div>
      </Page>
    </div>
  );
}
