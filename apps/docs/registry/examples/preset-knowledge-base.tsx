import * as React from "react";
import { Badge, Button, Card, ContextMenu, DataTable, Drawer, FileUpload, Page, Progress, PromptInput, SourcePanel, type UploadFile } from "@pix-ui/react";

// A knowledge base: the sources agents answer from, how fresh they are, and a way to test them.
// Upload and ask are demos. Send files to your index and questions to your retrieval.
type Row = { name: string; kind: string; chunks: number; used: number; checked: string; state: "Ready" | "Reading" | "Out of date" };
const ROWS: Row[] = [
  { name: "Returns policy.pdf", kind: "PDF", chunks: 42, used: 318, checked: "Today", state: "Ready" },
  { name: "Shipping zones.xlsx", kind: "Sheet", chunks: 18, used: 104, checked: "Today", state: "Ready" },
  { name: "Help center", kind: "Site", chunks: 611, used: 902, checked: "Reading now", state: "Reading" },
  { name: "Warranty 2024.docx", kind: "Word", chunks: 27, used: 61, checked: "Oct 2", state: "Out of date" },
];

export default function KnowledgeBase() {
  const [rows, setRows] = React.useState(ROWS);
  const [open, setOpen] = React.useState<Row | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [files, setFiles] = React.useState<UploadFile[]>([]);
  const [asked, setAsked] = React.useState("How long do customers have to return a damaged item?");
  const finish = () => { setRows((r) => [...files.map((f): Row => ({ name: f.name, kind: "File", chunks: 0, used: 0, checked: "Reading now", state: "Reading" })), ...r]); setFiles([]); setAdding(false); };
  return (
    <div style={{ minHeight: 860, background: "var(--bg, #fff)" }}>
      <Page title="Sources" secondary="What your agents read before they answer. 4 sources, used 1,385 times this week." actions={<><Button variant="outline" onClick={() => {}}>Connect an app</Button><Button onClick={() => setAdding(true)}>Add files</Button></>}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 20 }}>
          <div style={{ flex: "3 1 460px", minWidth: 0 }}>
            <ContextMenu label="Source actions" items={[{ label: "Read again", onSelect: () => {} }, { label: "Download", onSelect: () => {} }, { separator: true }, { label: "Remove", tone: "danger", onSelect: () => {} }]}>
              <DataTable<Row> searchPlaceholder="Search sources" onRowClick={setOpen} rows={rows} filters={[{ key: "state", options: ["Ready", "Reading", "Out of date"], allLabel: "Any state" }]}
                columns={[{ key: "name", label: "Source", strong: true, sortable: true }, { key: "state", label: "State", render: (r) => <Badge dot tone={r.state === "Ready" ? "success" : r.state === "Reading" ? "info" : "warning"}>{r.state}</Badge> }, { key: "used", label: "Used", numeric: true, align: "right", sortable: true }, { key: "checked", label: "Last read" }]} />
            </ContextMenu>
          </div>
          <aside aria-label="Test your sources" style={{ flex: "2 1 320px", minWidth: 0, display: "grid", gap: 16 }}>
            <Card title="Test your sources" description="Ask what a customer would ask, and see which passages come back.">
              <div style={{ display: "grid", gap: 14 }}>
                <PromptInput label="Test question" placeholder="Ask a question" showModelSelector={false} showPlusMenu={false} allowFiles={false} onSubmit={({ text }) => setAsked(text)} />
                <p role="status" style={{ margin: 0, fontSize: 13, color: "var(--fg2, #52525b)" }}>Passages for “{asked}”</p>
                <SourcePanel title="Found" sources={[{ id: "a", title: "Returns policy.pdf", type: "PDF", state: "verified", snippet: "Damaged items are refunded in full within 30 days of delivery, with a photo." }, { id: "b", title: "Warranty 2024.docx", type: "WORD", state: "contradicted", snippet: "Report damage within 14 days.", note: "Older than the returns policy, and it says something else." }]} />
              </div>
            </Card>
          </aside>
        </div>
      </Page>
      <Drawer open={adding} onOpenChange={setAdding} title="Add files" description="Agents can use them as soon as they are read." footer={<><Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button><Button disabled={!files.length} onClick={finish}>Add {files.length || ""}</Button></>}>
        <FileUpload files={files} hint="PDF, Word, Excel or Markdown" onAdd={(f) => setFiles((p) => [...p, ...f.map((x, i) => ({ id: `${x.name}${p.length + i}`, name: x.name, size: x.size, status: "ready" as const }))])} onRemove={(f) => setFiles((p) => p.filter((x) => x.id !== f.id))} />
      </Drawer>
      <Drawer open={!!open} onOpenChange={(o) => { if (!o) setOpen(null); }} title={open?.name} description={open ? `${open.kind}, last read ${open.checked.toLowerCase()}` : undefined} footer={<Button variant="outline" onClick={() => setOpen(null)}>Read again</Button>}>
        {open ? <div style={{ display: "grid", gap: 18, fontSize: 14, lineHeight: 1.55, color: "var(--fg1, #18181b)" }}>
          <Progress label={open.state === "Reading" ? "Reading" : "Read"} value={open.state === "Reading" ? 64 : 100} hint={open.state === "Reading" ? "391 of 611 pages" : `${open.chunks} passages`} />
          <p style={{ margin: 0 }}>{open.state === "Out of date" ? "The file changed since it was last read. Agents still answer from the old copy." : `Agents used it ${open.used} times this week.`}</p>
        </div> : null}
      </Drawer>
    </div>
  );
}
