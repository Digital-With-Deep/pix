import { DescriptionList, MaskedValue } from "@pix-ui/react";

export default function Example() {
  return (
    <DescriptionList style={{ width: "100%", maxWidth: 420 }} items={[
      { label: "Account number", value: <MaskedValue value="000048214182" label="account number" /> },
      { label: "Tax ID", value: <MaskedValue value="00-0004182" label="tax ID" copy={false} /> },
      { label: "API key", value: <MaskedValue value="demo_not_a_real_key" last={0} label="API key" /> },
    ]} />
  );
}
