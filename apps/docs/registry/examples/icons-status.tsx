"use client";
import * as React from "react";
import { Button } from "@pix-ui/react";
import { LoaderCircleIcon, CircleCheckIcon } from "@pix-ui/icons";

// A status that spins while the agent works, then pops a check when it's done.
// `pop` plays once each time the check mounts. Change `key` to play it again.
export default function Example() {
  const [done, setDone] = React.useState(false);
  const [run, setRun] = React.useState(0);
  React.useEffect(() => {
    const t = setTimeout(() => setDone(true), 1800);
    return () => clearTimeout(t);
  }, [run]);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div role="status" style={{ display: "flex", alignItems: "center", gap: 8, font: "500 14px var(--font-sans, system-ui)", color: "var(--fg1, #1c1917)" }}>
        {done
          ? <CircleCheckIcon key={run} size={18} animation="pop" style={{ color: "var(--truth, #047857)" }} />
          : <LoaderCircleIcon size={18} animation="spin" style={{ color: "var(--fg2, #57534e)" }} />}
        {done ? "Matched 214 invoices" : "Matching invoices…"}
      </div>
      <Button variant="secondary" size="sm" onClick={() => { setDone(false); setRun((r) => r + 1); }}>Run again</Button>
    </div>
  );
}
