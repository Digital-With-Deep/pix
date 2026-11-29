import { Page, Button, Badge } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ border: "1px solid var(--border, #e4e4e7)", borderRadius: 8, overflow: "hidden" }}>
      <Page
        breadcrumb={[
          { label: "Workspace", href: "#" },
          { label: "Agents", href: "#" },
          { label: "Support agent", href: "#" },
          { label: "Run history" },
        ]}
        avatar="Support agent"
        title="Run history"
        secondary="Support agent · 1,284 runs in the last 30 days"
        meta={<Badge tone="success">Healthy</Badge>}
        actions={
          <>
            <Button variant="outline" size="sm">
              Export
            </Button>
            <Button variant="filled" size="sm">
              New run
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, color: "var(--fg2, #3f3f46)", fontSize: 14 }}>
          Runs are listed newest first. Select one to see its trace.
        </p>
      </Page>
    </div>
  );
}
