import { Badge, InvoicePreview } from "@pix-ui/react";

export default function Example() {
  return (
    <InvoicePreview number="LK-1051" status={<Badge tone="info">Open</Badge>} issued="Dec 22" due="Jan 21, 2027" style={{ width: "100%", maxWidth: 520 }}
      from={{ name: "Cobalt Kiln, Inc.", email: "hello@cobaltkiln.example", address: "18 Slip Lane\nPortland, OR 97200" }}
      to={{ name: "Osprey Hotels", email: "ap@osprey.example", address: "40 Harbor Row\nPortland, ME 04100" }}
      items={[
        { description: "Lobby mug, cobalt glaze", quantity: 1200, unitPrice: 14.25 },
        { description: "Custom crest stamp", quantity: 1, unitPrice: 1800 },
        { description: "Crate and freight", quantity: 4, unitPrice: 420 },
      ]}
      discount={500} paid={5000} note="Thank you for ordering from us." />
  );
}
