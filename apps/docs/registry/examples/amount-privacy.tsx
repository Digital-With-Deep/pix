import * as React from "react";
import { Amount, AmountPrivacy, Card, DescriptionList, Switch } from "@pix-ui/react";

export default function Example() {
  const [hidden, setHidden] = React.useState(true);
  return (
    <div style={{ width: "100%", maxWidth: 360, display: "grid", gap: 16 }}>
      <Switch label="Hide amounts" checked={hidden} onChange={setHidden} />
      <AmountPrivacy hidden={hidden}>
        <Card title="Accounts">
          <DescriptionList layout="between" items={[
            { label: "Operating", value: <Amount value={842316.42} /> },
            { label: "Payroll", value: <Amount value={118400} /> },
            { label: "Tax reserve", value: <Amount value={263750.35} /> },
          ]} />
        </Card>
      </AmountPrivacy>
    </div>
  );
}
