import * as React from "react";
import { Avatar, Badge, Button, Card, Checkbox, Dialog, Menu, Pagination, SectionHeader, Select, TagsInput, TextField } from "@pix-ui/react";

// Team settings: people and agents in one list, because both can act in the workspace.
// Invite people, change what they can do, or take away access. Wire the changes to your API.
type Member = { id: string; name: string; detail: string; role: string; agent?: boolean; seen: string };
const START: Member[] = [
  { id: "1", name: "Dana Ortiz", detail: "dana@northwind.example", role: "Owner", seen: "Now" },
  { id: "2", name: "Priya Nair", detail: "priya@northwind.example", role: "Approver", seen: "26 min ago" },
  { id: "3", name: "Support", detail: "Owned by Priya Nair", role: "Asks first", agent: true, seen: "2 min ago" },
  { id: "4", name: "Tom Becker", detail: "tom@northwind.example", role: "Member", seen: "Yesterday" },
  { id: "5", name: "Invoice matching", detail: "Owned by Dana Ortiz", role: "Read only", agent: true, seen: "1 h ago" },
  { id: "6", name: "Lena Fischer", detail: "lena@northwind.example", role: "Member", seen: "Dec 19" },
];
const PEOPLE = ["Owner", "Approver", "Member"].map((v) => ({ value: v, label: v })), AGENTS = ["Acts in limits", "Asks first", "Read only"].map((v) => ({ value: v, label: v }));
const AgentMark = () => <span aria-hidden="true" style={{ display: "grid", placeItems: "center", width: 36, height: 36, flexShrink: 0, borderRadius: 8, background: "var(--bg-muted, #f4f4f5)", border: "1px solid var(--border, #e4e4e7)", boxSizing: "border-box" }}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 9h14v10H5zM12 5v4M9.5 13.5h.01M14.5 13.5h.01" /></svg></span>;

export default function SettingsTeam() {
  const [list, setList] = React.useState(START);
  const [find, setFind] = React.useState("");
  const [picked, setPicked] = React.useState<string[]>([]);
  const [inviting, setInviting] = React.useState(false);
  const [emails, setEmails] = React.useState<string[]>([]);
  const [note, setNote] = React.useState("");
  const rows = list.filter((m) => `${m.name} ${m.detail} ${m.role}`.toLowerCase().includes(find.toLowerCase()));
  const remove = (ids: string[]) => { setList((l) => l.filter((m) => !ids.includes(m.id))); setPicked([]); setNote(`Removed ${ids.length === 1 ? list.find((m) => m.id === ids[0])?.name : `${ids.length} members`}.`); };
  const invite = () => { setList((l) => [...l, ...emails.map((e, i) => ({ id: `new${l.length + i}`, name: e.split("@")[0], detail: e, role: "Member", seen: "Invited" }))]); setNote(`Invited ${emails.length === 1 ? emails[0] : `${emails.length} people`}.`); setEmails([]); setInviting(false); };
  return (
    <div style={{ minHeight: 700, padding: "28px clamp(16px, 4vw, 40px) 40px", background: "var(--bg, #fff)", color: "var(--fg1, #18181b)" }}>
      <div style={{ maxWidth: 980, margin: "0 auto", display: "grid", gap: 20 }}>
        <SectionHeader headingLevel={2} size="lg" title="Team" badge={<Badge>{list.length}</Badge>} description="People and agents who can act in Northwind. Every agent has a person who answers for it." actions={<Button onClick={() => setInviting(true)}>Invite people</Button>} />
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
          <div style={{ flex: "0 1 300px" }}><TextField type="search" aria-label="Search the team" value={find} onChange={setFind} placeholder="Search by name or role" /></div>
          {picked.length ? <Button variant="outline" size="sm" onClick={() => remove(picked)}>Remove {picked.length}</Button> : null}
          <span role="status" style={{ marginLeft: "auto", fontSize: 13, color: "var(--fg2, #52525b)" }}>{note}</span>
        </div>
        <Card padding="none" footer={<Pagination variant="simple" total={rows.length} pageSize={20} itemName="members" style={{ width: "100%" }} />}>
          <ul aria-label="Members" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {rows.map((m, i) => (
              <li key={m.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 14px", padding: "12px 16px", borderTop: i ? "1px solid var(--border, #e4e4e7)" : 0, fontSize: 14 }}>
                <Checkbox aria-label={`Select ${m.name}`} disabled={m.role === "Owner"} checked={picked.includes(m.id)} onChange={(on: boolean) => setPicked((p) => (on ? [...p, m.id] : p.filter((x) => x !== m.id)))} />
                {m.agent ? <AgentMark /> : <Avatar name={m.name} size={36} />}
                <div style={{ flex: "1 1 190px", minWidth: 0 }}><div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>{m.name}{m.agent ? <Badge tone="outline">Agent</Badge> : null}</div><div style={{ fontSize: 13, color: "var(--fg2, #52525b)", overflowWrap: "anywhere" }}>{m.detail}</div></div>
                <span style={{ width: 92, fontSize: 13, color: "var(--fg2, #52525b)" }}>{m.seen}</span>
                <div style={{ width: 150 }}><Select aria-label={`What ${m.name} can do`} searchable={false} disabled={m.role === "Owner"} value={m.role} options={m.agent ? AGENTS : PEOPLE} onChange={(role: string) => { setList((l) => l.map((x) => (x.id === m.id ? { ...x, role } : x))); setNote(`${m.name} is now ${role.toLowerCase()}.`); }} /></div>
                <Menu trigger={<Button variant="ghost" size="sm" iconPath="M12 6h.01M12 12h.01M12 18h.01" aria-label={`More for ${m.name}`} />} items={[{ label: m.agent ? "Open agent" : "Open profile", onSelect: () => {} }, { label: "See what they did", onSelect: () => {} }, { separator: true }, { label: "Remove", tone: "danger", disabled: m.role === "Owner", onSelect: () => remove([m.id]) }]} />
              </li>
            ))}
            {rows.length ? null : <li style={{ padding: 28, textAlign: "center", fontSize: 14, color: "var(--fg2, #52525b)" }}>Nobody matches “{find}”.</li>}
          </ul>
        </Card>
      </div>
      <Dialog open={inviting} onOpenChange={setInviting} title="Invite people" footer={<><Button variant="outline" onClick={() => setInviting(false)}>Cancel</Button><Button disabled={!emails.length} onClick={invite}>Send invites</Button></>}>
        <TagsInput label="Email addresses" value={emails} onChange={setEmails} placeholder="name@company.com" hint="They join as members and can't approve anything yet." validate={(v) => (/^\S+@\S+\.\S+$/.test(v) ? null : `${v} isn't an email address.`)} />
      </Dialog>
    </div>
  );
}
