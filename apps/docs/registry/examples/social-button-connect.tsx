import { SocialButton } from "@pix-ui/react";

const Drive = <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 6h6l2 2h8v10H4z" /></svg>;

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      <SocialButton provider="file storage" action="connect" icon={Drive} onClick={() => {}} />
      <SocialButton provider="Google" action="sign-up" size="sm" onClick={() => {}} />
      <SocialButton provider="Google" iconOnly onClick={() => {}} />
      <SocialButton provider="Microsoft" iconOnly onClick={() => {}} />
    </div>
  );
}
