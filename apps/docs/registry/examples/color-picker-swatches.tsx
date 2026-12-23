import { ColorPicker } from "@pix-ui/react";

export default function Example() {
  return <ColorPicker label="Label colour" showArea={false} defaultValue="#ea580c" swatches={["#3b82f6", "#ea580c", "#0d9488", "#8b5cf6", "#a16207", "#db2777"]} />;
}
