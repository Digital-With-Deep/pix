import { ActivityFeed } from "@pix-ui/react";

export default function Example() {
  return (
    <ActivityFeed connected={false} style={{ width: "100%", maxWidth: 460 }}
      items={[
        { actor: "Research agent", agent: true, action: "finished", target: "Competitor pricing", time: "9:41 AM", tone: "truth" },
        { actor: "Support agent", agent: true, action: "could not reach", target: "the order system", time: "9:12 AM", tone: "claim" },
        { actor: "Priya Nair", action: "changed the instructions of", target: "Support agent", time: "8:55 AM" },
      ]} />
  );
}
