import { Button, Illustration } from "@pix-ui/react";

export default function Example() {
  return (
    <div className="pix-illustration-trigger" style={{ display: "grid", justifyItems: "center", gap: 6, maxWidth: 360, textAlign: "center" }}>
      <Illustration name="documents" size={150} />
      <h3 style={{ margin: "6px 0 0", font: "600 16px/1.4 var(--font-sans)", color: "var(--fg1, #18181b)" }}>No sources yet</h3>
      <p style={{ margin: "0 0 10px", fontSize: 14, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>Add documents and the agent will answer from them, with a citation for each claim.</p>
      <Button size="sm">Add a source</Button>
    </div>
  );
}
