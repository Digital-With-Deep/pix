import { Button, Illustration, InlineCTA } from "@pix-ui/react";

export default function Example() {
  return (
    <InlineCTA layout="column" tone="muted" title="Connect your help centre" media={<Illustration name="connect" size={120} />} style={{ maxWidth: 300 }}
      actions={<><Button size="sm">Connect</Button><Button size="sm" variant="ghost">Not now</Button></>}>
      The agent can then answer from your own articles.
    </InlineCTA>
  );
}
