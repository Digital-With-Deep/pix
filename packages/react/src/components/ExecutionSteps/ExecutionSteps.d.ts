import type React from "react";

export type ExecutionStepStatus = "pending" | "running" | "done" | "failed" | "skipped";

export interface ExecutionStep {
  /** Stable id, used as the row key. Keep it stable so only a step whose status changes animates. */
  id?: string;
  /** What the agent is doing, in one plain line. Wraps when it is long. */
  label: React.ReactNode;
  /** The result, shown after the label and a colon: "Check which profile is signed in: Kristin's". */
  detail?: React.ReactNode;
  /** Progress of this step. `running` is bold with a spinner; `done` has a filled check; `pending` a dashed circle. @default "pending" */
  status?: ExecutionStepStatus;
  /** Set the label in monospace, for a step that is a tool or model name. */
  mono?: boolean;
}

export interface ExecutionStepsProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** The steps, in order. Append steps as the agent adds them; new rows fade in. @default [] */
  steps?: ExecutionStep[];
  /** Replaces the generated header, "9 of 11 steps done". */
  title?: React.ReactNode;
  /** Right-aligned monospace readout in the header, such as the elapsed time "1m 12s". */
  meta?: React.ReactNode;
  /** Accessible name of the step list. @default "Steps" */
  label?: string;
  /** Controlled open state. Leave out to let the component manage it. */
  open?: boolean;
  /** Start expanded. @default true */
  defaultOpen?: boolean;
  /** Called with the new open state when the header is pressed. */
  onOpenChange?: (open: boolean) => void;
  /** While collapsed, show the running step under the header with a small spinner. @default true */
  showCurrentWhenCollapsed?: boolean;
  /** Leaves out the frame and its padding, for use inside a card that already has them. @default false */
  bare?: boolean;
  style?: React.CSSProperties;
}

/** A collapsible checklist of the steps an agent is running, headed by how many are done. The running step spins, a finished step's check pops in, and the count ticks up. */
export declare function ExecutionSteps(props: ExecutionStepsProps): React.JSX.Element;
