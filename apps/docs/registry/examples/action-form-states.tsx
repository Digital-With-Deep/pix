"use client";
import * as React from "react";
import { ActionForm, Tabs, type ActionFormStatus } from "@pix-ui/react";

const words = "Hi Priya,\n\nThe December numbers are in. Revenue is up 4% on November, and the two late invoices were paid on the 22nd.\n\nThe full table is in the shared folder.\n\nMaya";
const states: Record<ActionFormStatus, { label: string; message?: string }> = {
  drafting: { label: "Writing" },
  ready: { label: "Ready" },
  working: { label: "Working" },
  failed: { label: "Failed", message: "The mailbox needs you to sign in again. Nothing was sent." },
  done: { label: "Done", message: "To priya@northlight.example at 9:42 AM" },
  stale: { label: "Out of date", message: "The numbers changed at 9:50 AM, so I wrote a new one." },
  dismissed: { label: "Dismissed" },
};

export default function Example() {
  const [status, setStatus] = React.useState<ActionFormStatus>("ready");
  return (
    <div style={{ display: "grid", gap: 16, minHeight: 380, alignContent: "start" }}>
      <Tabs tabs={Object.entries(states).map(([value, s]) => ({ value, label: s.label }))} value={status} onChange={(v) => setStatus(v as ActionFormStatus)} />
      <ActionForm
        key={status}
        kind="email"
        title="December numbers for Priya"
        status={status}
        message={states[status].message}
        fields={[
          { name: "to", label: "To", type: "emails", value: ["priya@northlight.example"], required: true },
          { name: "subject", label: "Subject", value: "December numbers", required: true },
          { name: "body", label: "Message", type: "textarea", required: true, value: status === "drafting" ? words.slice(0, 74) : words },
        ]}
        onSubmit={() => setStatus("working")}
        onDismiss={() => setStatus("dismissed")}
        onUndo={() => setStatus("ready")}
        onShowLatest={() => setStatus("ready")}
        dismissReasons={["Not needed", "Wrong person"]}
      />
    </div>
  );
}
