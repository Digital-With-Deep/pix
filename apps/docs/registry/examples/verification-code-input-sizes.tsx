import { VerificationCodeInput } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 22, justifyItems: "start" }}>
      <VerificationCodeInput size="sm" length={8} type="alphanumeric" groupSize={4} label="Recovery code" defaultValue="K7QP" />
      <VerificationCodeInput size="lg" length={4} label="Device PIN" />
      <VerificationCodeInput label="Code from your email" defaultValue="410298" error="This code has expired. Send a new one." />
    </div>
  );
}
