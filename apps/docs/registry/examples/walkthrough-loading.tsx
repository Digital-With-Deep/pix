import * as React from "react";
import { Button, Walkthrough } from "@pix-ui/react";

export default function Example() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Open while it loads</Button>
      <Walkthrough open={open} onOpenChange={setOpen} loading steps={[]} />
    </>
  );
}
