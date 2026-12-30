import { Avatar, avatarSrc } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {["orbit", "orbit:teal", "orbit:coral", "orbit:#1d4ed8", "orbit:#111827"].map((v) => <Avatar key={v} src={avatarSrc(v)} name={v} size="lg" square />)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        {["round-glasses", "round-glasses::3", "round-glasses::5", "round-glasses:pink:6", "round-glasses:sky:2"].map((v) => <Avatar key={v} src={avatarSrc(v)} name={v} size="lg" />)}
      </div>
    </div>
  );
}
