import { PaymentCard } from "@pix-ui/react";

export default function Example() {
  return <PaymentCard label="Research agent" name="Northwind Ops" last4="4242" expiry="08/29" network="Virtual" spent={312} limit={500} />;
}
