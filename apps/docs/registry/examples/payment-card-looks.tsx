import { PaymentCard } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 16, width: "100%" }}>
      <PaymentCard look="light" label="Team card" name="Dana Whitfield" last4="1881" expiry="03/28" width={290} />
      <PaymentCard look="accent" label="Travel agent" name="Northwind Ops" last4="0077" spent={1840} limit={2000} width={290} />
      <PaymentCard label="Old vendor card" name="Northwind Ops" last4="5120" status="frozen" width={290} />
    </div>
  );
}
