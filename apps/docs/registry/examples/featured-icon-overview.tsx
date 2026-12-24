import { FeaturedIcon } from "@pix-ui/react";

const ICONS = [
  ["neutral", "M12 3v3M7 6h10a3 3 0 013 3v7a3 3 0 01-3 3H7a3 3 0 01-3-3V9a3 3 0 013-3zM9 12v1M15 12v1"],
  ["accent", "M5 13l4 4L19 7"],
  ["info", "M4 5h16v11H9l-5 4z"],
  ["warning", "M12 8v5M12 16h.01M10.3 4L2.8 17.5a2 2 0 001.7 3h15a2 2 0 001.7-3L13.7 4a2 2 0 00-3.4 0z"],
  ["danger", "M12 3a9 9 0 100 18 9 9 0 000-18zM9 9l6 6M15 9l-6 6"],
  ["control", "M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"],
] as const;

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
      {ICONS.map(([tone, d]) => <FeaturedIcon key={tone} tone={tone} iconPath={d} size="lg" />)}
    </div>
  );
}
