import { ModelSelector } from "@pix-ui/react";

const models = [
  { id: "flash", name: "Gemini 2.5 Flash", description: "Fast, for most questions.", badge: "Default" },
  { id: "pro", name: "Gemini 2.5 Pro", description: "Deep reasoning, slower." },
  { id: "sonnet", name: "Claude Sonnet 4.5", description: "Long documents and code." },
  { id: "local", name: "Tenant model", description: "Never leaves your tenant.", badge: "Private" },
];

export default function Example() {
  return <ModelSelector models={models} width={260} placement="bottom" />;
}
