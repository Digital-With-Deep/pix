import { AgentIcon, AgentMemoryIcon, ApprovalGateIcon, ClaimIcon, ClaimVerifiedIcon, ClaimRefutedIcon, ContextWindowIcon, EvalIcon, FaultIcon, GroundedIcon, GuardrailIcon, HumanInLoopIcon, ThinkingIcon, ToolCallIcon, TraceIcon } from "@pix-ui/icons";

const ORIGINALS = [
  ["agent", AgentIcon], ["thinking", ThinkingIcon], ["tool-call", ToolCallIcon], ["trace", TraceIcon], ["context-window", ContextWindowIcon],
  ["agent-memory", AgentMemoryIcon], ["grounded", GroundedIcon], ["claim", ClaimIcon], ["claim-verified", ClaimVerifiedIcon], ["claim-refuted", ClaimRefutedIcon],
  ["fault", FaultIcon], ["eval", EvalIcon], ["guardrail", GuardrailIcon], ["approval-gate", ApprovalGateIcon], ["human-in-loop", HumanInLoopIcon],
] as const;

// Claim and truth keep their own colors: a model's claim in red, the verified answer in emerald, a fault in amber.
const TONE: Record<string, string> = { claim: "var(--claim, #b91c1c)", "claim-refuted": "var(--claim, #b91c1c)", "claim-verified": "var(--truth, #047857)", fault: "var(--fault, #b45309)" };

export default function Example() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))", gap: 8, width: "100%" }}>
      {ORIGINALS.map(([name, Icon]) => (
        <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "14px 6px" }}>
          <Icon size={26} style={{ color: TONE[name] || "var(--fg1, #1c1917)" }} />
          <code style={{ font: "400 11px var(--font-mono, ui-monospace, monospace)", color: "var(--fg2, #57534e)" }}>{name}</code>
        </div>
      ))}
    </div>
  );
}
