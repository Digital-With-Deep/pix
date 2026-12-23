import type React from "react";

export interface CalendarEvent {
  id?: string;
  title: string;
  /** Day as "YYYY-MM-DD". */
  date: string;
  /** Last day, for an event over several days. */
  endDate?: string;
  /** Start as "HH:MM". Leave it out for all day. */
  start?: string;
  /** End as "HH:MM". */
  end?: string;
  /** Name of the agent that runs it. Adds the agent mark. */
  agent?: string;
  tone?: "neutral" | "accent" | "info" | "warning" | "danger" | "control";
}

export interface CalendarProps {
  /** Render a skeleton in the calendar's footprint (see Skeleton). */
  loading?: boolean;
  events?: CalendarEvent[];
  /** Controlled. */
  view?: "month" | "week";
  /** @default "month" */
  defaultView?: "month" | "week";
  onViewChange?: (view: "month" | "week") => void;
  /** Any day in the month or week to show. Controlled. */
  date?: string;
  /** @default today */
  defaultDate?: string;
  onDateChange?: (date: string) => void;
  /** The chosen day. Controlled. */
  selected?: string;
  onSelectDay?: (date: string) => void;
  onSelectEvent?: (event: CalendarEvent) => void;
  /** Overrides today, for a fixed demo or another time zone. */
  today?: string;
  /** First day of the week, 0 for Sunday and 1 for Monday. @default 0 */
  weekStart?: 0 | 1 | 6;
  /** BCP 47 tag for names and times. @default "en-US" */
  locale?: string;
  /** First hour of the week view. @default 7 */
  startHour?: number;
  /** Last hour of the week view. @default 19 */
  endHour?: number;
  /** Events shown in a day before "more". @default 3 */
  maxPerDay?: number;
  /** Buttons at the end of the bar, such as New schedule. */
  actions?: React.ReactNode;
  /** Accessible name. @default "Calendar" */
  label?: string;
  style?: React.CSSProperties;
}

/** A month or a week of events, for what agents are scheduled to run beside what people have on. */
export declare function Calendar(props: CalendarProps): React.JSX.Element;
