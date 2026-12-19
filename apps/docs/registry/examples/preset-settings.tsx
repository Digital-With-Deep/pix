import * as React from "react";
import { Avatar, Button, RadioGroup, Switch, Tabs, TextField, ToastProvider, useToast } from "@pix-ui/react";

// Account settings in tabs: profile, notifications and security, with a save toast.
function Settings() {
  const { toast } = useToast();
  const [tab, setTab] = React.useState("profile");
  const [name, setName] = React.useState("Ana Ruiz");
  const [email, setEmail] = React.useState("ana@northwind.example");
  const [notify, setNotify] = React.useState({ review: true, digest: false, mentions: true });
  const [twoStep, setTwoStep] = React.useState("app");
  return (
    <div style={{ minHeight: 520, padding: "28px clamp(16px, 4vw, 40px)", background: "var(--bg, #fff)" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", display: "grid", gap: 20 }}>
        <div>
          <h1 style={{ margin: 0, font: "650 22px/1.3 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Settings</h1>
          <p style={{ margin: "6px 0 0", fontSize: 14, color: "var(--fg2, #52525b)" }}>Manage your profile, what reaches you and how you sign in.</p>
        </div>
        <Tabs tabs={[{ value: "profile", label: "Profile" }, { value: "notifications", label: "Notifications" }, { value: "security", label: "Security" }]} value={tab} onChange={setTab} />
        {tab === "profile" ? (
          <div style={{ display: "grid", gap: 16, maxWidth: 440 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Avatar name={name} size="lg" />
              <Button variant="outline" size="sm" onClick={() => {}}>Upload photo</Button>
            </div>
            <TextField label="Name" value={name} onChange={setName} />
            <TextField label="Email" type="email" value={email} onChange={setEmail} />
          </div>
        ) : tab === "notifications" ? (
          <div style={{ display: "grid", gap: 16 }}>
            <Switch checked={notify.review} onChange={(v) => setNotify((n) => ({ ...n, review: v }))} label="Email me when something needs my review" divider />
            <Switch checked={notify.mentions} onChange={(v) => setNotify((n) => ({ ...n, mentions: v }))} label="Email me when someone mentions me" divider />
            <Switch checked={notify.digest} onChange={(v) => setNotify((n) => ({ ...n, digest: v }))} label="Send a daily summary at 08:00" />
          </div>
        ) : (
          <RadioGroup label="Two-step sign-in" value={twoStep} onChange={setTwoStep} options={[
            { value: "app", label: "Authenticator app", description: "A code from an app on your phone." },
            { value: "key", label: "Security key", description: "A hardware key or passkey." },
            { value: "off", label: "Off", description: "Not recommended." },
          ]} />
        )}
        <div style={{ display: "flex", gap: 8, borderTop: "1px solid var(--border, #e4e4e7)", paddingTop: 16 }}>
          <Button variant="primary" onClick={() => toast({ tone: "truth", title: "Settings saved" })}>Save changes</Button>
          <Button variant="ghost" onClick={() => {}}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}

export default function SettingsPreset() {
  return <ToastProvider placement="bottom-right"><Settings /></ToastProvider>;
}
