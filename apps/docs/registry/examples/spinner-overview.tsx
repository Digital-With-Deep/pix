import { Spinner } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 34 }}>
      <Spinner label="Loading runs" size="lg" />
      <Spinner variant="dots" label="Writing a reply" size="lg" />
      <Spinner variant="bars" label="Listening" size="lg" />
    </div>
  );
}
