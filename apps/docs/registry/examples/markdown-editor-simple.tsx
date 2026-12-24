import { MarkdownEditor } from "@pix-ui/react";

export default function Example() {
  return <MarkdownEditor label="Note for the reviewer" tools={["bold", "italic", "list", "link"]} rows={4} placeholder="What should they look at first?" style={{ width: "100%", maxWidth: 520 }} />;
}
