import { Button } from "@pix-ui/react";
import { TrashIcon, CopyIcon, SendIcon, LogOutIcon, ApprovalGateIcon } from "@pix-ui/icons";

// The icon acts out the button's action when the button is hovered or reached with the keyboard.
export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      <Button variant="secondary"><CopyIcon size={16} animation="intent" /> Copy</Button>
      <Button variant="secondary"><SendIcon size={16} animation="intent" /> Send</Button>
      <Button variant="secondary"><ApprovalGateIcon size={16} animation="intent" /> Approve</Button>
      <Button variant="secondary"><LogOutIcon size={16} animation="intent" /> Sign out</Button>
      <Button variant="secondary"><TrashIcon size={16} animation="intent" /> Delete</Button>
    </div>
  );
}
