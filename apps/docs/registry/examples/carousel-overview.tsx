import { Badge, Button, Card, Carousel } from "@pix-ui/react";

const DRAFTS = [
  ["Short and direct", "Your order ships on Tuesday. The delay is ours, and we've taken 10% off.", "Recommended"],
  ["Warm", "Thank you for waiting. Your order leaves on Tuesday, with 10% off for the trouble.", null],
  ["Detailed", "A supplier was late with one part. Your order ships Tuesday, arrives by Friday, and 10% is on its way back to you.", null],
] as const;

export default function Example() {
  return (
    <Carousel label="Draft replies" perView={1.3} style={{ width: "100%", maxWidth: 560 }}>
      {DRAFTS.map(([title, text, tag]) => (
        <Card key={title} title={title} action={tag ? <Badge tone="accent">{tag}</Badge> : undefined} footer={<Button size="sm">Use this draft</Button>} style={{ height: "100%", boxSizing: "border-box" }}>
          <p style={{ margin: 0, minHeight: 66 }}>{text}</p>
        </Card>
      ))}
    </Carousel>
  );
}
