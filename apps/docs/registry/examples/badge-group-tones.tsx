import { BadgeGroup } from "@pix-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "start", maxWidth: "100%" }}>
      <BadgeGroup badge="Model update" tone="info" href="#models">Evals passed on 412 of 420 cases</BadgeGroup>
      <BadgeGroup badge="Action needed" tone="warning" href="#keys">One provider key expires on Friday</BadgeGroup>
      <BadgeGroup badge="Incident" tone="danger" dot href="#status">Tool calls are slower than usual</BadgeGroup>
      <BadgeGroup badge="Read more" badgePosition="end" size="sm" href="#policy">Approvals now cover refunds</BadgeGroup>
    </div>
  );
}
