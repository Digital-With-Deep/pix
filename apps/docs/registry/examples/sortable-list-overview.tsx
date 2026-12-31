import * as React from "react";
import { Card, SortableList } from "@pix-ui/react";

export default function Example() {
  const [rules, setRules] = React.useState([
    { id: "1", label: "Freight goes to Shipping" },
    { id: "2", label: "Payouts go to Product sales" },
    { id: "3", label: "Cafe bills under $300 go to Meals" },
    { id: "4", label: "Card purchases above $2,500 go to Equipment" },
  ]);
  return (
    <Card title="Rules" description="The first one that fits wins." padding="none" style={{ width: "100%", maxWidth: 460 }}>
      <SortableList label="Rules" numbered items={rules} onChange={setRules} />
    </Card>
  );
}
