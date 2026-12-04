import { SecondaryNav } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "flex", height: 360, border: "1px solid var(--border, #e4e4e7)", borderRadius: 10, overflow: "hidden" }}>
      <SecondaryNav loading loadingRows={6} items={[]} rail={{ items: [{ label: "a" }, { label: "b" }, { label: "c" }, { label: "d" }, { label: "e" }] }} />
    </div>
  );
}
