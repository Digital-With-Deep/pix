import { TagsInput } from "@pix-ui/react";

export default function Example() {
  return (
    <TagsInput label="Invite people" defaultValue={["dana@northwind.example"]} placeholder="name@company.com" separators={[",", ";", " "]} style={{ width: "100%", maxWidth: 460 }}
      hint="Paste a list and each address becomes its own."
      validate={(v) => (/^\S+@\S+\.\S+$/.test(v) ? null : `${v} isn't an email address.`)} />
  );
}
