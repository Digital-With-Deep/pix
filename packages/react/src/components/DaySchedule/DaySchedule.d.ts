import type React from "react";
export interface DayScheduleEvent {
  id?: string;
  title: string;
  /** Start as "HH:MM", 24-hour. */
  start: string;
  /** End as "HH:MM", 24-hour. */
  end: string;
}
export interface DayScheduleProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** What is already on that day. @default [] */
  events?: DayScheduleEvent[];
  /** The new block. Drawn in the accent, or in amber when it overlaps an event. */
  proposed?: DayScheduleEvent;
  /** The day as "YYYY-MM-DD", shown above the hours. */
  date?: string;
  /** First hour shown. Defaults to an hour before the proposed block. */
  startHour?: number;
  /** Last hour shown. Defaults to an hour after the proposed block. */
  endHour?: number;
  /** Accessible name of the list of events. */
  label?: string;
  /** BCP 47 tag for days and times. @default "en-US" */
  locale?: string;
  style?: React.CSSProperties;
}
/** The part of one day around a proposed time, so a person can see whether it fits. */
export declare function DaySchedule(props: DayScheduleProps): React.JSX.Element;
/** The events that overlap a time, for a warning beside a form. Events that only touch it do not count. */
export declare function scheduleConflicts<T extends DayScheduleEvent>(events: T[] | undefined, start: string | undefined, end: string | undefined): T[];
