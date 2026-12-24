import { QRCode } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20, maxWidth: 460 }}>
      <QRCode value="https://pixui.digitalwithdeep.com/docs/components/qr-code" label="Opens this page on your phone" />
      <div style={{ flex: "1 1 180px" }}>
        <h3 style={{ margin: 0, font: "600 15px/1.4 var(--font-sans)", color: "var(--fg1, #18181b)" }}>Approve from your phone</h3>
        <p style={{ margin: "4px 0 0", fontSize: 14, lineHeight: 1.5, color: "var(--fg2, #52525b)" }}>Scan the code and the agent’s requests come to you there.</p>
      </div>
    </div>
  );
}
