import { FeaturedIcon, SectionHeader, Tabs } from "@pix-ui/react";

export default function Example() {
  return (
    <SectionHeader title="Support agent" description="Answers billing and delivery questions." style={{ width: "100%" }}
      leading={<FeaturedIcon tone="accent" iconPath="M12 3v3M7 6h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V9a3 3 0 013-3zM9 12v1M15 12v1" />}>
      <Tabs tabs={["Overview", "Runs", "Instructions", "Evals"]} defaultValue="Runs" />
    </SectionHeader>
  );
}
