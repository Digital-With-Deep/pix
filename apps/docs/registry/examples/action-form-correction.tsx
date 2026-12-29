"use client";
import { ActionForm } from "@pix-ui/react";

// The agent read a scanned invoice and is unsure of two values. The person corrects them, and the edits say what it got wrong.
export default function Example() {
  return (
    <ActionForm
      kind="correction"
      title="Check two values from the scan"
      agent="invoice-reader"
      description="The stamp covers part of the page. I am sure of the supplier and the date, and guessing at the other two."
      defaultEditing
      submitLabel="Save and post"
      fields={[
        { name: "supplier", label: "Supplier", value: "Fernhill Timber", readOnly: true, half: true },
        { name: "date", label: "Date", type: "date", value: "2026-12-18", readOnly: true, half: true },
        { name: "number", label: "Number", value: "FT-2O881", mono: true, required: true, half: true, hint: "The fifth character could be the letter O or a zero.", validate: (v) => (/^FT-\d{5}$/.test(String(v)) ? null : "Fernhill numbers are FT- and five digits.") },
        { name: "total", label: "Total (USD)", type: "number", value: 1480, mono: true, required: true, min: 0.01, half: true, hint: "Could also be 7,480." },
      ]}
      onSubmit={(values, { edits }) => new Promise((done) => setTimeout(() => done(Object.keys(edits).length ? `${values.number}. I'll remember how Fernhill writes its numbers.` : String(values.number)), 700))}
      secondaryActions={[{ label: "Ask the supplier" }]}
    />
  );
}
