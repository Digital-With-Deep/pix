import * as React from "react";
import { VerificationCodeInput } from "@pix-ui/react";

export default function Example() {
  const [state, setState] = React.useState<"idle" | "wrong" | "right">("idle");
  return (
    <VerificationCodeInput label="Verification code" groupSize={3} onChange={() => setState("idle")} onComplete={(code) => setState(code === "123456" ? "right" : "wrong")}
      hint={state === "right" ? "That's the right code." : "Try 123456."} error={state === "wrong" ? "That code isn't right. Try 123456." : undefined} />
  );
}
