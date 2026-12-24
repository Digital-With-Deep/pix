import { CopyButton } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 8px 8px 14px", border: "1px solid var(--border, #e4e4e7)", borderRadius: 6 }}>
      <code style={{ font: "400 13px var(--font-mono)", color: "var(--fg1, #18181b)" }}>run_01J8Z4Q7M2</code>
      <CopyButton text="run_01J8Z4Q7M2" label="Copy the run ID" size="sm" />
    </div>
  );
}
