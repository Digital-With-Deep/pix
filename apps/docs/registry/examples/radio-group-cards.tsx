import * as React from "react";
import { RadioGroup } from "@pix-ui/react";

export default function Example() {
  const [value, setValue] = React.useState("ask");
  return (
    <RadioGroup variant="cards" columns={2} label="How much may it do alone?" value={value} onChange={setValue} style={{ width: "100%", maxWidth: 560 }}
      options={[
        { value: "suggest", label: "Suggest only", description: "Drafts everything, sends nothing." },
        { value: "ask", label: "Ask first", description: "Acts after a person approves.", meta: "Default" },
        { value: "limits", label: "Act within limits", description: "Asks above $50 or outside its tools." },
        { value: "alone", label: "Act alone", description: "For tasks you can undo.", disabled: true, meta: "Admins" },
      ]} />
  );
}
