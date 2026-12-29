import type React from "react";

export interface WalkthroughStep {
  /** What the step points at: a CSS selector (the first match on screen is used), a ref, or a function that returns the element. Leave it out for a step about the whole page, such as a welcome; the card is then centered. */
  target?: string | React.RefObject<Element | null> | (() => Element | null | undefined);
  /** What this part is for, in a few words. */
  title: React.ReactNode;
  /** One or two sentences on what the person can do here. */
  body?: React.ReactNode;
  /** A picture or an Illustration above the title. */
  media?: React.ReactNode;
  /** Side of the target the card sits on. It moves to another side when this one has no room. @default "auto" */
  placement?: "auto" | "top" | "bottom" | "left" | "right";
  /** Leave the step out, and out of the count, while its target is not on screen, for example a sidebar that a phone hides. Without it the card is shown centered. @default false */
  optional?: boolean;
  /** Label for the main button on this step, e.g. "Show me approvals". */
  nextLabel?: React.ReactNode;
}

export interface WalkthroughProps {
  /** The stops, in order. Three to five is plenty. */
  steps: WalkthroughStep[];
  /** Controlled open state. Leave unset for self-managed. */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Controlled step, as an index into `steps`. Leave unset for self-managed; it then starts over each time the walkthrough opens. */
  step?: number;
  /** Step to start on when uncontrolled. @default 0 */
  defaultStep?: number;
  /** Runs when Next or Back is pressed. Open the right page or panel here; the card waits for the target to appear. */
  onStepChange?: (step: number) => void;
  /** Runs when the person presses the last button. Save that they have seen it. */
  onFinish?: () => void;
  /** Runs when the person skips, by the button or Escape, with the step they were on. Save this too, so it does not come back. */
  onSkip?: (step: number) => void;
  /** Dim the page around the target and hold focus in the card. With `false` only a ring marks the target and the page stays usable. @default true */
  spotlight?: boolean;
  /** Card width; it narrows to fit a phone. @default 320 */
  width?: number;
  /** @default "Next" */
  nextLabel?: React.ReactNode;
  /** @default "Back" */
  backLabel?: React.ReactNode;
  /** @default "Skip" */
  skipLabel?: React.ReactNode;
  /** Main button on the last step. @default "Done" */
  doneLabel?: React.ReactNode;
  /** The count above the title. @default (n, total) => `${n} of ${total}` */
  formatProgress?: (current: number, total: number) => React.ReactNode;
  /** Show a text skeleton in the card while the steps load. @default false */
  loading?: boolean;
  /** Styles for the card. */
  style?: React.CSSProperties;
}
export declare function Walkthrough(props: WalkthroughProps): React.JSX.Element | null;
