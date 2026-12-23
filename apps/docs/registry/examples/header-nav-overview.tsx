import * as React from "react";
import { Avatar, HeaderNav, IconButton } from "@pix-ui/react";

export default function Example() {
  const [at, setAt] = React.useState("agents");
  const [sub, setSub] = React.useState("running");
  return (
    <HeaderNav style={{ width: "100%" }} brand={<><span style={{ width: 24, height: 24, borderRadius: 6, background: "var(--fg1, #18181b)" }} />Northwind</>}
      activeKey={at} onNavigate={setAt}
      items={[{ key: "home", label: "Home" }, { key: "agents", label: "Agents", badge: 4 }, { key: "approvals", label: "Approvals", badge: 2 }, { key: "evals", label: "Evals" }]}
      subItems={at === "agents" ? [{ key: "running", label: "Running" }, { key: "scheduled", label: "Scheduled" }, { key: "paused", label: "Paused" }] : undefined}
      activeSubKey={sub} onSubNavigate={setSub}
      actions={<><IconButton label="Search" iconPath="M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l4 4" /><Avatar name="Dana Whitfield" size={32} /></>} />
  );
}
