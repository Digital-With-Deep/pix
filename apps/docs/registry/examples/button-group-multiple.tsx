import { ButtonGroup } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 14, justifyItems: "start" }}>
      <ButtonGroup label="Statuses" multiple size="sm" defaultValue={["running", "waiting"]}
        items={[
          { value: "running", label: "Running", dot: "var(--info, #3b82f6)" },
          { value: "waiting", label: "Waiting for approval", dot: "var(--warning, #f59e0b)" },
          { value: "failed", label: "Failed", dot: "var(--danger, #ef4444)" },
        ]} />
      <ButtonGroup label="Layout" defaultValue="list" size="sm"
        items={[
          { value: "list", label: "List", iconOnly: true, iconPath: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" },
          { value: "grid", label: "Grid", iconOnly: true, iconPath: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" },
        ]} />
    </div>
  );
}
