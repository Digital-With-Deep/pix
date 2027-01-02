import type React from "react";
export interface ThinkingStep {
  /** `thought` — a reasoning line. `tool` — a named tool call. `read` — a pull from a system of record. `write` — a push/write-back. `browser` — a web page the agent opened. Each has its own icon, the same while streaming and once done. */
  kind?: "thought" | "tool" | "read" | "write" | "browser";
  /** The page a `browser` step opened. The site's name shows under the label and links to the page in a new tab. */
  url?: string;
  /** System or store the `read`/`write` step touches, e.g. "SAP S/4HANA", "SharePoint". An icon for the kind of system is picked from the name: a folder for SharePoint, a ticket for ServiceNow, mail, spreadsheets, documents, slides, people and storage. Anything else shows a database. */
  system?: string;
  /** Your own mark in place of the system icon: an image URL, or an element. On a `browser` step, the site's icon. */
  logo?: string | React.ReactNode;
  /** The word before the system. Default "Read" (from), "Wrote back" (to) or "Visited". Shown as you write it. */
  verb?: string;
  /** The step itself, written as something the model has established. On every kind but `thought`, a label with no spaces (`get_invoice`) renders monospace. */
  label: string;
  /** Follow-on lines nested under the step. */
  lines?: string[];
  /** Monospace qualifier under a tool, read, write or browser step, e.g. its arguments. */
  detail?: string;
  /** Right-aligned elapsed readout, e.g. "142ms". */
  duration?: string;
  /** While streaming, the step in progress is the last one shown, unless a step says `active`. It reads in full ink and is marked as the current step for assistive tech. `done` marks a step finished. */
  state?: "done" | "active";
}

export interface ThinkingTraceProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** Steps in order. While streaming they reveal one at a time. */
  steps: ThinkingStep[];
  /** Header shown while streaming. Default "Thinking it through…". */
  title?: string;
  /** Header shown once `status` is `done`. Default "Thought it through". */
  doneLabel?: string;
  /** `streaming` reveals steps on a timer and shows the working footer; `done` shows all steps. */
  status?: "streaming" | "done";
  /** Footer line under the trace while streaming. Default "Working on it…". */
  workingLabel?: string;
  /** Ms between reveals. Default 900. */
  interval?: number;
  /** Start expanded. Default true. */
  defaultOpen?: boolean;
  /** Drive the reveal yourself — number of steps to show. Disables the internal timer. */
  revealed?: number;
  /** Fires once the last step has been revealed (uncontrolled streaming only). */
  onComplete?: () => void;
  /** When set, an icon-only replay button appears next to the header title — only once streaming stops. */
  onReplay?: () => void;
  /** Tooltip / accessible name for the replay button. Default "Replay". */
  replayLabel?: string;
  /** Extra header controls, shown next to the title once streaming stops. */
  action?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function ThinkingTrace(props: ThinkingTraceProps): React.JSX.Element;
