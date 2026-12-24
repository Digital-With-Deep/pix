import { Illustration, type IllustrationName } from "@pix-ui/react";

const NAMES: IllustrationName[] = ["agent", "inbox", "search", "documents", "connect", "secure", "error", "done"];

export default function Example() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 20, width: "100%" }}>
      {NAMES.map((name) => (
        <figure key={name} style={{ margin: 0, display: "grid", justifyItems: "center", gap: 6 }}>
          <Illustration name={name} size={128} />
          <figcaption style={{ font: "400 12px var(--font-mono)", color: "var(--fg2, #52525b)" }}>{name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
