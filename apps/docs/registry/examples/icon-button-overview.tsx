import { IconButton } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
      <IconButton label="Run again" iconPath="M4 12a8 8 0 0114-5l2 2M20 4v5h-5" />
      <IconButton label="Share the trace" variant="outline" iconPath="M12 15V4M8 8l4-4 4 4M5 14v5h14v-5" />
      <IconButton label="Start a run" variant="solid" iconPath="M8 5.5v13l11-6.5z" />
      <IconButton label="Delete the run" variant="danger" iconPath="M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3" />
      <IconButton label="Pin" variant="outline" pressed iconPath="M9 4h6l-1 6 3 3H7l3-3zM12 13v7" />
      <IconButton label="Saving" variant="outline" busy />
    </div>
  );
}
