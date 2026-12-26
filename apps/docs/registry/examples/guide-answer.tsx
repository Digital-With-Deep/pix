import { AIResponse, ConfidenceBadge, InlineCitation } from "@pix-ui/react";

export default function Example() {
  return (
    <AIResponse
      style={{ width: "100%" }}
      thinking={"Read the vendor record: net 30\nRead the contract: net 45, signed later\nCounted 45 days from November 4"}
      thinkingLabel="How it got there"
      duration="4.2s"
      onCopy={() => {}}
    >
      <p style={{ margin: 0, fontSize: 16, fontWeight: 600, lineHeight: 1.5 }}>The payment is due December 19.</p>
      <p style={{ margin: "4px 0 12px" }}>
        The contract gives 45 days
        <InlineCitation index={1} title="Northwind contract, page 3" snippet="Payment is due 45 days from the invoice date." type="PDF" /> and replaces the 30 days in the vendor record.
      </p>
      <ConfidenceBadge state="confident" scope="the contract is signed and newer" />
    </AIResponse>
  );
}
