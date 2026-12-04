// PIX originals: icons for agent interfaces that general icon sets don't cover.
// Drawn on the same 24 by 24 grid as the rest of the set: 2px padding, round caps and joins.
// Claim and truth stay apart here too: claim has a question, claim-verified a check.

const STAR_A = "M12 7c.43 2.86 2.14 4.57 5 5-2.86.43-4.57 2.14-5 5-.43-2.86-2.14-4.57-5-5 2.86-.43 4.57-2.14 5-5Z";
const BUBBLE = "M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5l-4 4v-4H6a2 2 0 0 1-2-2Z";

export const PIX_ICONS = {
  agent: {
    tags: ["ai", "assistant", "model", "autonomous", "sparkle", "copilot"],
    nodes: [["rect", { x: 3, y: 3, width: 18, height: 18, rx: 5 }], ["path", { d: STAR_A }]],
  },
  "agent-memory": {
    tags: ["memory", "long-term memory", "knowledge", "store", "vector", "database", "recall"],
    nodes: [
      ["ellipse", { cx: 12, cy: 5, rx: 8, ry: 3 }],
      ["path", { d: "M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" }],
      ["path", { d: "M12 10.5c.27 1.6 1.4 2.73 3 3-1.6.27-2.73 1.4-3 3-.27-1.6-1.4-2.73-3-3 1.6-.27 2.73-1.4 3-3Z" }],
    ],
  },
  "tool-call": {
    tags: ["tool use", "function", "invoke", "call", "mcp", "api", "action"],
    nodes: [
      ["path", { d: "M8 4C6 6 5 9 5 12s1 6 3 8" }],
      ["path", { d: "M16 4c2 2 3 5 3 8s-1 6-3 8" }],
      ["path", { d: "m10.5 9 3 3-3 3" }],
    ],
  },
  claim: {
    tags: ["assertion", "model output", "unverified", "question", "statement"],
    nodes: [
      ["path", { d: BUBBLE }],
      ["path", { d: "M10.1 7.8a1.95 1.95 0 1 1 2.6 1.85c-.45.16-.7.55-.7 1.02v.33" }],
      ["path", { d: "M12 13.5h.01" }],
    ],
  },
  "claim-verified": {
    tags: ["truth", "verified", "checked", "grounded", "correct", "answer"],
    nodes: [["path", { d: BUBBLE }], ["path", { d: "m8.75 10 2.25 2.25 4.25-4.5" }]],
  },
  "claim-refuted": {
    tags: ["refuted", "false", "hallucination", "wrong", "incorrect", "rejected"],
    nodes: [["path", { d: BUBBLE }], ["path", { d: "m9.5 7.5 5 5" }], ["path", { d: "m14.5 7.5-5 5" }]],
  },
  fault: {
    tags: ["injected fault", "failure", "error", "break", "crack", "chaos", "broken"],
    nodes: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M13 3.1 10.5 9.5l3 2.5-2.5 8.9" }]],
  },
  trace: {
    tags: ["execution trace", "steps", "timeline", "spans", "log", "observability", "run"],
    nodes: [
      ["circle", { cx: 6, cy: 5.5, r: 2 }],
      ["circle", { cx: 6, cy: 12, r: 2 }],
      ["circle", { cx: 6, cy: 18.5, r: 2 }],
      ["path", { d: "M6 7.5v2.5" }],
      ["path", { d: "M6 14v2.5" }],
      ["path", { d: "M11 5.5h9" }],
      ["path", { d: "M11 12h6" }],
      ["path", { d: "M11 18.5h8" }],
    ],
  },
  thinking: {
    tags: ["reasoning", "thought", "chain of thought", "think", "processing", "working"],
    nodes: [
      ["ellipse", { cx: 13, cy: 9, rx: 8, ry: 6 }],
      ["circle", { cx: 6.5, cy: 18, r: 1.5 }],
      ["circle", { cx: 3.5, cy: 21, r: 0.5 }],
      ["path", { d: "M9.5 9h.01" }],
      ["path", { d: "M13 9h.01" }],
      ["path", { d: "M16.5 9h.01" }],
    ],
  },
  grounded: {
    tags: ["grounding", "sources", "retrieval", "rag", "anchored", "citation", "evidence"],
    nodes: [
      ["path", { d: "M12 3c.43 2.86 2.14 4.57 5 5-2.86.43-4.57 2.14-5 5-.43-2.86-2.14-4.57-5-5 2.86-.43 4.57-2.14 5-5Z" }],
      ["path", { d: "M12 13v7" }],
      ["path", { d: "M5 20h14" }],
    ],
  },
  "context-window": {
    tags: ["context", "tokens", "window", "prompt", "budget", "frame"],
    nodes: [
      ["path", { d: "M3 8V5a2 2 0 0 1 2-2h3" }],
      ["path", { d: "M16 3h3a2 2 0 0 1 2 2v3" }],
      ["path", { d: "M21 16v3a2 2 0 0 1-2 2h-3" }],
      ["path", { d: "M8 21H5a2 2 0 0 1-2-2v-3" }],
      ["path", { d: "M8 9h8" }],
      ["path", { d: "M8 12h8" }],
      ["path", { d: "M8 15h5" }],
    ],
  },
  guardrail: {
    tags: ["policy", "safety", "limit", "constraint", "boundary", "rule", "barrier"],
    nodes: [
      ["rect", { x: 3, y: 7, width: 18, height: 5, rx: 1.5 }],
      ["path", { d: "M6.5 12v8" }],
      ["path", { d: "M17.5 12v8" }],
      ["path", { d: "M6.5 7V4" }],
      ["path", { d: "M17.5 7V4" }],
    ],
  },
  "approval-gate": {
    tags: ["approve", "gate", "checkpoint", "sign off", "permission", "review"],
    nodes: [
      ["path", { d: "M6 21V4" }],
      ["path", { d: "M3 21h6" }],
      ["rect", { x: 4, y: 6, width: 17, height: 4, rx: 1.5 }],
      ["path", { d: "m11 16 2.25 2.25 4.25-4.5" }],
    ],
  },
  "human-in-loop": {
    tags: ["human in the loop", "oversight", "review", "feedback", "person", "cycle"],
    nodes: [
      ["path", { d: "M3.5 12a8.5 8.5 0 0 1 14.7-5.8" }],
      ["path", { d: "M18.5 2.5v4h-4" }],
      ["path", { d: "M20.5 12a8.5 8.5 0 0 1-14.7 5.8" }],
      ["path", { d: "M5.5 21.5v-4h4" }],
      ["circle", { cx: 12, cy: 10, r: 2 }],
      ["path", { d: "M8.75 16a3.25 3.25 0 0 1 6.5 0" }],
    ],
  },
  eval: {
    tags: ["evaluation", "score", "test", "benchmark", "grade", "check", "golden set"],
    nodes: [
      ["rect", { x: 4, y: 3, width: 16, height: 18, rx: 2 }],
      ["path", { d: "m8 8.5 1.5 1.5 2.5-3" }],
      ["path", { d: "M14.5 8.5H16" }],
      ["path", { d: "m8.25 13.75 3 3" }],
      ["path", { d: "m11.25 13.75-3 3" }],
      ["path", { d: "M14.5 15.25H16" }],
    ],
  },
};
