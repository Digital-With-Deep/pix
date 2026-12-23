import { Button, FeaturedIcon, InlineCTA } from "@pix-ui/react";

export default function Example() {
  return (
    <InlineCTA title="Test this agent before you change it" onDismiss={() => {}} style={{ width: "100%", maxWidth: 640 }}
      icon={<FeaturedIcon tone="accent" size="lg" iconPath="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M8 15h8" />}
      actions={<Button size="sm">Make an eval set</Button>}>
      You have 24 rated runs. That is enough for a test that catches mistakes before your customers do.
    </InlineCTA>
  );
}
