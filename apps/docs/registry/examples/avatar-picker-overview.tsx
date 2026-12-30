import * as React from "react";
import { AvatarPicker } from "@pix-ui/react";

export default function Example() {
  const [picture, setPicture] = React.useState<string | null>("big-curls");
  return <AvatarPicker name="Nora Ellis" value={picture} onChange={setPicture} style={{ width: "100%", maxWidth: 520 }} />;
}
