import { Amount, DescriptionList } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ width: "100%", maxWidth: 360 }}>
      <Amount value={842316.42} size="xl" />
      <DescriptionList layout="between" style={{ marginTop: 16 }} items={[
        { label: "Money in", value: <Amount value={18450} tone="auto" /> },
        { label: "Money out", value: <Amount value={-4820.18} tone="auto" /> },
        { label: "Sent back", value: <Amount value={-3600} struck /> },
        { label: "This year", value: <Amount value={2410900} compact /> },
        { label: "In yen", value: <Amount value={128000} currency="JPY" /> },
      ]} />
    </div>
  );
}
