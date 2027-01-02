import { useState } from "react";
import { Alert, Button, DateField, Dialog, Textarea, TextField } from "@pix-ui/react";
import type { Backend } from "./api.ts";

const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10); };
const empty = () => ({ merchant: "", amount: "", bought: today(), people: "1", nights: "", note: "", receipt: "" });

interface Props { open: boolean; onClose: () => void; running: boolean; backend: Backend; onSent: () => void }

export function SubmitDialog({ open, onClose, running, backend, onSent }: Props) {
  const [form, setForm] = useState(empty);
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState("");
  const [sent, setSent] = useState("");
  const set = (field: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [field]: value }));
  const amount = Number(form.amount), people = Number(form.people);
  const missing = {
    merchant: !form.merchant.trim() && "Where did you buy it?",
    amount: !(amount > 0) && "Enter the amount you paid.",
    people: !(Number.isInteger(people) && people > 0) && "Enter 1 or more.",
    note: !form.note.trim() && "Say what it was for.",
  };

  const close = () => { onClose(); setForm(empty()); setTried(false); setFailed(""); setSent(""); };
  async function send() {
    setTried(true);
    if (Object.values(missing).some(Boolean)) return;
    try {
      const { id } = await backend.submit({ ...form, amount, people, nights: Number(form.nights) || null });
      setSent(id); onSent();
    } catch (error) { setFailed((error as Error).message || "It didn't go through. Try it again."); }
  }

  return (
    <Dialog
      open={open} onOpenChange={(next) => { if (!next) close(); }} size="md"
      title={sent ? <>Expense <code>{sent}</code> is in</> : "Submit an expense"}
      description={sent ? (running ? "The agent reviews it next." : "The agent reviews it when you start it.") : "Make one up, and see what your policies do with it."}
      footer={sent ? <Button variant="filled" onClick={close}>See the expenses</Button>
        : <><Button variant="ghost" onClick={close}>Cancel</Button><Button variant="filled" onClick={() => void send()}>Submit it</Button></>}
    >
      {!sent && (
        <div className="stack tight">
          {failed && <Alert tone="fault" title={failed} />}
          <TextField label="Where" value={form.merchant} onChange={set("merchant")} error={tried && missing.merchant} maxLength={80} showCount={false} />
          <div className="pair">
            <TextField label="Amount in dollars" type="number" min={0} step="0.01" value={form.amount} onChange={set("amount")} error={tried && missing.amount} />
            <DateField label="Bought on" value={form.bought} max={today()} onChange={set("bought")} />
          </div>
          <div className="pair">
            <TextField label="People" type="number" min={1} value={form.people} onChange={set("people")} error={tried && missing.people} />
            <TextField label="Nights, for a hotel" type="number" min={1} value={form.nights} onChange={set("nights")} />
          </div>
          <TextField label="What it was for" placeholder="Dinner with a client" value={form.note} onChange={set("note")} error={tried && missing.note} maxLength={500} showCount={false} />
          <Textarea label="What the receipt says" hint="One line each. Leave it empty when there is no receipt." placeholder={"2 burgers 38.00\nTotal 38.00"} rows={4} value={form.receipt} onChange={set("receipt")} maxLength={4000} showCount={false} />
        </div>
      )}
    </Dialog>
  );
}
