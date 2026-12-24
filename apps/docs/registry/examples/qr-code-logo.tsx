import { QRCode } from "@pix-ui/react";

const Mark = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v3M7 6h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V9a3 3 0 013-3zM9 12v1M15 12v1" /></svg>
);

export default function Example() {
  return <QRCode value="https://pixui.digitalwithdeep.com/blocks/starter" size={180} logo={<Mark />} label="Opens the Starter template" />;
}
