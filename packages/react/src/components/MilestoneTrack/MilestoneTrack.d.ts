import type React from "react";

export interface Milestone {
  key?: string;
  label: React.ReactNode;
  /** When it happened or is expected, such as "Fri, Jan 15". */
  date?: React.ReactNode;
  /** One line on what happens here. */
  note?: React.ReactNode;
  /** @default "upcoming" */
  status?: "done" | "current" | "upcoming" | "failed";
}

export interface MilestoneTrackProps {
  /** Render a skeleton in the track's footprint (see Skeleton). */
  loading?: boolean;
  /** Three to five steps, in order. */
  steps: Milestone[];
  /** `auto` runs across when there is room, and down when there is not. @default "auto" */
  orientation?: "auto" | "horizontal" | "vertical";
  /** Accessible name. @default "Progress" */
  label?: string;
  style?: React.CSSProperties;
}
/** Dated steps something passes through on its own: a payment on its way, a pay period, an order. */
export declare function MilestoneTrack(props: MilestoneTrackProps): React.JSX.Element;
