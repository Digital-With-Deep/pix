import type React from "react";

export type TaskStatus = "suggested" | "todo" | "working" | "waiting" | "review" | "stopped" | "done";

export interface TaskPerson {
  /** Matched against `assignee` and `addedBy` on a task. */
  id: string;
  name: string;
  /** An agent gets a square avatar, and its tasks say who is working, asking or done. @default "person" */
  kind?: "person" | "agent";
  /** The signed-in person. Their own name reads "You", and is left off their tasks. */
  me?: boolean;
  /** Picture for the avatar. */
  src?: string;
}

export interface TaskItem {
  /** Stable id, used as the row key. */
  id: string;
  /** What needs doing, as a short line that starts with a verb. Wraps when it is long. */
  title: string;
  /** More about it. Two lines show until the row is opened. */
  notes?: string;
  /** "2026-12-30", or with a time "2026-12-30T15:00". Times with a zone are shown in local time. */
  due?: string;
  /**
   * `suggested`: an agent proposes it, and it is not on the list until a person adds it.
   * `todo`: nobody has started. `working`: an agent is on it. `waiting`: the agent asks something.
   * `review`: the agent says it is done and nobody has checked. `stopped`: the agent could not go on.
   * `done`: a person checked it off. @default "todo"
   */
  status?: TaskStatus;
  /** The one line that goes with the status: the question, the result to check, why it stopped, or what the agent is doing now. */
  statusText?: string;
  /** Label of the button on a `waiting` task, verb first: "Choose a date". Needs `onAction`. */
  action?: string;
  /** Id of the person or agent who does it. An id that is not in `people` is shown as it is. */
  assignee?: string;
  /** Id of who put it on the list. Shown unless it was the signed-in person. */
  addedBy?: string;
  /** Where it came from, such as a mail or a ticket. Only web, mail and in-app addresses become links. */
  source?: { label: string; href?: string };
  starred?: boolean;
  /** When it was checked off, as an ISO date and time. TaskList sets it. */
  doneAt?: string;
}

export interface TaskChange {
  type: "add" | "edit" | "done" | "reopen" | "star" | "delete" | "accept" | "dismiss" | "undo";
  /** The task after the change. For `delete` and `dismiss`, the task that left. */
  task: TaskItem;
  /** The task before the change. */
  previous?: TaskItem;
  /** Its place in `tasks`. */
  index: number;
  /** For `undo`, the change that was taken back. */
  undone?: "done" | "delete" | "dismiss";
}

/** What a person can do with a task: their own changes, and the commands to an agent. */
export type TaskAction = "edit" | "done" | "reopen" | "star" | "delete" | "accept" | "dismiss" | "action" | "sendBack" | "retry" | "stop";

export interface TaskListHandle {
  /** Opens a task, brings it into view and puts the focus on it, from an alert for example. Completed opens too when the task is in it. Returns false when the task is not in the list. */
  open: (id: string) => boolean;
}

export interface TaskListProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** Placeholder rows while `loading`. @default the number of open tasks, or 4 */
  loadingRows?: number;
  /** The tasks, in order. Controlled; leave out and use `defaultTasks` to let TaskList keep them. */
  tasks?: TaskItem[];
  /** Initial tasks when uncontrolled. @default [] */
  defaultTasks?: TaskItem[];
  /** Runs when the person changes the list, with the new list and what changed. Save the change here. */
  onChange?: (tasks: TaskItem[], change: TaskChange) => void;
  /** The people and agents a task can belong to. With two or more, the form asks who does it. @default [] */
  people?: TaskPerson[];
  /** @default "Tasks" */
  title?: React.ReactNode;
  /** Line under the title. */
  description?: React.ReactNode;
  /** A button or a menu at the right of the title. */
  headerAction?: React.ReactNode;
  /** Level of the title; the section headings are one lower. @default 3 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** `manual` keeps your order. `due` puts the soonest first and undated tasks last. Completed tasks are always newest first. @default "manual" */
  order?: "manual" | "due";
  /** Runs when the button on a `waiting` task is pressed. Return a promise to keep the button busy until it settles. */
  onAction?: (task: TaskItem) => void | Promise<unknown>;
  /** Adds "Send back" to a `review` task. Gets what the person says is missing. */
  onSendBack?: (task: TaskItem, message: string) => void | Promise<unknown>;
  /** Adds "Try again" to a `stopped` task. */
  onRetry?: (task: TaskItem) => void | Promise<unknown>;
  /** Adds "Stop" to a `working` task. */
  onStop?: (task: TaskItem) => void | Promise<unknown>;
  /** More to show when a row is opened, such as `ExecutionSteps` or an `ActionForm`. */
  renderDetails?: (task: TaskItem) => React.ReactNode;
  /**
   * Whether this person may do `action` with `task`. Return `false` and the control for it is not drawn, so nobody presses a Delete that will be refused.
   * It only decides what shows: check the person's rights on your server too. @default everything is allowed
   */
  allow?: (task: TaskItem, action: TaskAction) => boolean;
  /** Id of a task to open, for a link to one task. It opens, comes into view and takes the focus once each time the id changes, or as soon as that task is loaded. To open one from a button, use `open` on the ref. */
  openId?: string | null;
  /** Show "Add a task". @default true */
  canAdd?: boolean;
  /** Who does a new task unless the person picks someone else. @default the signed-in person */
  defaultAssignee?: string;
  /** Show the list without add, edit, delete, star or checks, whatever `allow` says. @default false */
  readOnly?: boolean;
  /** Show the star on each row. @default true */
  stars?: boolean;
  /** Start with Completed open. @default false */
  defaultCompletedOpen?: boolean;
  /** Replaces the message for a list with no tasks at all. */
  empty?: React.ReactNode;
  /** Leaves out the frame and its padding, for use inside a card that already has them. @default false */
  bare?: boolean;
  /** Fixes the time, for a demo or a test. @default the current time, updated every minute */
  now?: string | Date;
  /** @default "en-US" */
  locale?: string;
  /** Your own words for any label. */
  labels?: Record<string, string | ((text: any) => string)>;
  style?: React.CSSProperties;
}

/**
 * A task list that people and agents share. What waits on a person comes first, an agent's work
 * says who is doing it, and an agent's "done" stays open until a person checks it.
 */
export declare const TaskList: React.ForwardRefExoticComponent<TaskListProps & React.RefAttributes<TaskListHandle>>;
