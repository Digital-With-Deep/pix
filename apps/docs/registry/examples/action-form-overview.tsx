"use client";
import { ActionForm } from "@pix-ui/react";

export default function Example() {
  return (
    <ActionForm
      kind="email"
      title="Move Thursday's site visit"
      agent="scheduling-agent"
      fields={[
        { name: "to", label: "To", type: "emails", value: ["theo@fernhill.example"], required: true },
        { name: "subject", label: "Subject", value: "Could we do Friday instead?", required: true },
        { name: "body", label: "Message", type: "textarea", required: true, value: "Hi Theo,\n\nThe crane is booked until Thursday evening. Could we walk the site on Friday at 10 instead?\n\nThanks,\nMaya" },
      ]}
      onSubmit={() => new Promise((done) => setTimeout(() => done("To theo@fernhill.example"), 900))}
      onUndo={() => {}}
      onDismiss={() => {}}
    />
  );
}
