import * as React from "react";
import { AvatarField } from "@pix-ui/react";

export default function Example() {
  const [photo, setPhoto] = React.useState<string | null>(null);
  const [logo, setLogo] = React.useState<string | null>("sprout:#0f766e");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 40 }}>
      <AvatarField label="Your photo" name="Nora Ellis" value={photo} onChange={setPhoto} hint="Shown next to your comments." />
      <AvatarField label="Brand logo" name="Fern Street" shape="square" groups={["marks", "things", "animals"]} colors={["#0f766e", "#f59e0b"]} value={logo} onChange={setLogo} hint="Shown on every post." />
    </div>
  );
}
