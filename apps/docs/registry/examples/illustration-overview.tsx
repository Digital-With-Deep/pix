import { Illustration, type IllustrationName } from "@pix-ui/react";

const GROUPS: [string, IllustrationName[]][] = [
  ["Nothing here yet", ["inbox", "documents", "chat", "calendar", "chart", "gallery", "knowledge", "billing"]],
  ["Set something up", ["agent", "connect", "key", "upload", "team", "mail"]],
  ["Waiting or finished", ["approve", "running", "done", "secure", "alerts"]],
  ["Something is wrong", ["search", "missing", "locked", "offline", "error"]],
  ["For enterprise screens", ["sign-on", "roles", "audit", "approvals", "policy", "region", "integrations", "org", "budget", "servers", "uptime", "rollout"]],
];

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 28, width: "100%" }}>
      {GROUPS.map(([title, names]) => (
        <section key={title} style={{ display: "grid", gap: 14 }}>
          <h3 style={{ margin: 0, font: "600 14px/1.4 var(--font-sans)", color: "var(--fg1, #18181b)" }}>{title}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 20 }}>
            {names.map((name) => (
              <figure key={name} style={{ margin: 0, display: "grid", justifyItems: "center", gap: 6 }}>
                <Illustration name={name} size={128} />
                <figcaption style={{ font: "400 12px var(--font-mono)", color: "var(--fg2, #52525b)" }}>{name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
