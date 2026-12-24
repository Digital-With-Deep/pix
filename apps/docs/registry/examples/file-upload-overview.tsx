import * as React from "react";
import { FileUpload, type UploadFile } from "@pix-ui/react";

const START: UploadFile[] = [
  { id: "1", name: "refund-policy.pdf", size: 482000, status: "ready", detail: "24 pages" },
  { id: "2", name: "vendor-contracts.pdf", size: 9120000, status: "reading", progress: 62 },
  { id: "3", name: "price-list.xlsx", size: 188000, status: "uploading", progress: 35 },
  { id: "4", name: "scan-0093.pdf", size: 5400000, status: "failed", statusText: "No text found in this scan" },
];

export default function Example() {
  const [files, setFiles] = React.useState(START);
  return (
    <FileUpload label="Knowledge sources" files={files} accept=".pdf,.docx,.xlsx,.md" maxSize={20 * 1024 * 1024} hint="PDF, Word, Excel or Markdown, up to 20 MB each" style={{ width: "100%", maxWidth: 520 }}
      onAdd={(added) => setFiles((f) => [...f, ...added.map((a, i) => ({ id: `${a.name}-${f.length + i}`, name: a.name, size: a.size, status: "ready" as const, detail: "Added in this demo" }))])}
      onRemove={(file) => setFiles((f) => f.filter((x) => x.id !== file.id))}
      onRetry={(file) => setFiles((f) => f.map((x) => (x.id === file.id ? { ...x, status: "reading", statusText: undefined, progress: undefined } : x)))} />
  );
}
