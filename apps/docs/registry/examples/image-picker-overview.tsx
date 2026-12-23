import * as React from "react";
import { ImagePicker } from "@pix-ui/react";

const SETS = [
  [["Blue to teal", "linear-gradient(135deg, #3b82f6, #0d9488)"], ["Pink to orange", "linear-gradient(135deg, #db2777, #ea580c)"], ["Violet to blue", "linear-gradient(135deg, #8b5cf6, #3b82f6)"], ["Amber to rose", "linear-gradient(160deg, #f59e0b, #be123c)"]],
  [["Teal to lime", "linear-gradient(135deg, #0d9488, #a3e635)"], ["Night sky", "linear-gradient(160deg, #1e1b4b, #8b5cf6)"], ["Sand", "linear-gradient(135deg, #fde68a, #a16207)"], ["Slate", "linear-gradient(135deg, #94a3b8, #1e293b)"]],
];

export default function Example() {
  const [set, setSet] = React.useState(0);
  const [value, setValue] = React.useState("0-0");
  const [busy, setBusy] = React.useState(false);
  return (
    <ImagePicker label="Avatar" shape="circle" tile={76} value={value} onChange={setValue} style={{ width: "100%", maxWidth: 440 }}
      images={SETS[set].map(([alt, background], i) => ({ id: `${set}-${i}`, alt, background }))}
      generating={busy} onGenerate={() => { setBusy(true); setTimeout(() => { setSet((s) => 1 - s); setBusy(false); }, 900); }} onUpload={() => {}}
      hint="Pictures made here can be used anywhere in the workspace." />
  );
}
