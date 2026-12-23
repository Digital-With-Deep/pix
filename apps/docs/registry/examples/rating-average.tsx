import { Rating } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Rating readOnly value={4.3} count={1284} showValue label="Support agent, average rating" />
      <Rating readOnly value={3.6} count={212} showValue size="sm" label="Research agent, average rating" />
    </div>
  );
}
