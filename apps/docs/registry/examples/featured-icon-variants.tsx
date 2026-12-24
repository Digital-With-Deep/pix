import { FeaturedIcon } from "@pix-ui/react";

const SHIELD = "M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6zM9 12l2 2 4-4";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18 }}>
      <FeaturedIcon iconPath={SHIELD} tone="accent" variant="soft" size="sm" />
      <FeaturedIcon iconPath={SHIELD} tone="accent" variant="solid" size="md" />
      <FeaturedIcon iconPath={SHIELD} tone="accent" variant="outline" size="lg" />
      <FeaturedIcon iconPath={SHIELD} tone="accent" variant="ring" size="lg" shape="circle" />
      <FeaturedIcon iconPath={SHIELD} tone="control" variant="soft" size="xl" />
    </div>
  );
}
