import { Button, Drawer } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      <Drawer side="left" size="sm" title="Filters" trigger={<Button variant="outline">From the left</Button>}>Filters for the list go here.</Drawer>
      <Drawer side="bottom" title="Source" trigger={<Button variant="outline">From the bottom</Button>}>A sheet from the bottom suits phones and wide, short content.</Drawer>
      <Drawer size="lg" title="Trace" loading trigger={<Button variant="outline">Wide, still loading</Button>} />
    </div>
  );
}
