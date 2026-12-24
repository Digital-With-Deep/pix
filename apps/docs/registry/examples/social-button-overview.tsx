import { SocialButton } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 10, width: "100%", maxWidth: 320 }}>
      <SocialButton provider="Google" fullWidth onClick={() => {}} />
      <SocialButton provider="Microsoft" fullWidth onClick={() => {}} />
      <SocialButton provider="GitHub" fullWidth busy />
    </div>
  );
}
