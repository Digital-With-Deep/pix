import { ActivityFeed, Button } from "@pix-ui/react";

export default function Example() {
  return (
    <ActivityFeed style={{ width: "100%", maxWidth: 520 }} label="Activity on the November close"
      items={[
        { group: "Today", actor: "Invoice agent", agent: true, action: "asked to write off", target: "INV-2291", href: "#inv", time: "4 min ago", tone: "fault",
          quote: "The amount is $12.40 and the customer paid the rest in full. Policy allows write-offs under $25.",
          actions: <><Button size="sm">Approve</Button><Button size="sm" variant="outline">Reject</Button></> },
        { group: "Today", actor: "Dana Whitfield", action: "added a file to", target: "November close", href: "#close", time: "1 hr ago", file: { name: "bank-statement-nov.pdf", size: "720 KB" } },
        { group: "Yesterday", actor: "Invoice agent", agent: true, action: "matched 214 invoices to orders", time: "4:12 PM", tone: "truth" },
        { group: "Yesterday", actor: "Omar Reyes", action: "commented on", target: "INV-2280", href: "#inv2", time: "2:40 PM", quote: "This one is a duplicate, please skip it." },
      ]} />
  );
}
