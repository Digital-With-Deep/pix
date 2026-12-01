"use client";
import * as React from "react";
import { Button, ExecutionSteps, type ExecutionStep } from "@pix-ui/react";

const SCRIPT: { label: string; detail?: string; ms: number }[] = [
  { label: "Read the support ticket", ms: 900 },
  { label: "Look up the customer's last three orders", detail: "found 3", ms: 1400 },
  { label: "Check the refund policy for damaged items", ms: 1100 },
  { label: "Confirm the item was delivered damaged", detail: "photo attached", ms: 1600 },
  { label: "Draft a reply with a replacement offer", ms: 1300 },
  { label: "Queue the reply for review", ms: 900 },
];

const clock = (s: number) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");

export default function Example() {
  const [at, setAt] = React.useState(0);
  const [seconds, setSeconds] = React.useState(0);
  const finished = at >= SCRIPT.length;

  React.useEffect(() => {
    if (finished) return;
    const t = setTimeout(() => setAt((n) => n + 1), SCRIPT[at].ms);
    return () => clearTimeout(t);
  }, [at, finished]);

  React.useEffect(() => {
    if (finished) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [finished]);

  const steps: ExecutionStep[] = SCRIPT.map((s, i) => ({
    id: String(i),
    label: s.label,
    detail: i < at ? s.detail : undefined,
    status: i < at ? "done" : i === at ? "running" : "pending",
  }));

  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 520 }}>
      <ExecutionSteps steps={steps} meta={clock(seconds)} />
      <div>
        <Button size="sm" variant="outline" disabled={!finished} onClick={() => { setAt(0); setSeconds(0); }}>
          Run again
        </Button>
      </div>
    </div>
  );
}
