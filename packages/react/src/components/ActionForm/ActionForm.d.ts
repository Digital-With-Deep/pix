import type React from "react";

export type ActionFormKind = "email" | "event" | "question" | "checklist" | "correction" | "feedback" | "custom";
export type ActionFormStatus = "drafting" | "ready" | "working" | "done" | "failed" | "dismissed" | "stale";
export type ActionFieldType =
  | "text" | "email" | "emails" | "textarea" | "number" | "date" | "time" | "datetime" | "select" | "choice" | "choices" | "switch" | "rating";
/** Lists (`emails`, `choices`) are string arrays, `number` and `rating` are numbers or null, `switch` is a boolean, and the rest are strings. */
export type ActionValue = string | number | boolean | string[] | null;
export type ActionValues = Record<string, ActionValue>;

export interface ActionFieldOption {
  value: string;
  label: string;
  /** One line under the label. */
  description?: string;
  disabled?: boolean;
}

export interface ActionField {
  /** Key in the values your handler gets. */
  name: string;
  label: string;
  /** @default "text" */
  type?: ActionFieldType;
  /** What the agent proposes. Update it as the agent writes: a field the person has not changed follows it. */
  value?: ActionValue;
  /** Stop an empty value. A string is the message to show. */
  required?: boolean | string;
  hint?: React.ReactNode;
  placeholder?: string;
  /** Shown but never editable, such as the sending account. */
  readOnly?: boolean;
  /** For `select`, `choice` and `choices`. */
  options?: ActionFieldOption[];
  /** Lowest number, or earliest date or time. */
  min?: number | string;
  /** Highest number, latest date or time, or how many stars. */
  max?: number | string;
  maxLength?: number;
  /** Lines of a `textarea`. @default 6 */
  rows?: number;
  /** A word for each star of a `rating`. */
  descriptions?: string[];
  /** Share the row with the next `half` field while editing. They stack when there is no room. */
  half?: boolean;
  /** Monospace in the preview, for ids and amounts. */
  mono?: boolean;
  /** Show the label of a `textarea` in the preview. It is there for screen readers either way. */
  showLabel?: boolean;
  /** Return a message to refuse a value, or nothing to accept it. */
  validate?: (value: ActionValue, values: ActionValues) => string | null | undefined;
  /** How the value reads in the preview. */
  format?: (value: ActionValue) => React.ReactNode;
  /** Your own control for this field. Wire up `id`, `value`, `onChange`, `error` and `disabled`. */
  render?: (props: { id: string; value: ActionValue | undefined; onChange: (value: ActionValue) => void; error?: string; disabled: boolean; field: ActionField }) => React.ReactNode;
}

export interface ActionFormSubmission {
  /** Whether the person changed anything. Always false with `layout="form"`, where there is no draft to compare with. */
  edited: boolean;
  /** Each changed field, with the agent's value and the person's. */
  edits: Record<string, { from: ActionValue; to: ActionValue }>;
  /** The agent's values. */
  original: ActionValues;
}

export interface ActionFormLabels {
  submit: string; working: string; done: string; failed: string; dismissed: string; stale: string; drafting: string;
  edit: string; preview: string; discard: string; retry: string; copy: string; dismiss: string; restore: string; undo: string; undoing: string; latest: string;
  details: string; hideDetails: string; showAll: string; showLess: string; edited: string; useOriginal: string; useNewer: string; newer: string; why: string; missing: string;
  failedMessage: string; staleMessage: string; expiredMessage: string; staleEdits: string; undone: string; undoFailed: string;
  /** Shown when a name was typed into a list field and not added. */
  unfinished: (text: string) => string;
}

export interface ActionFormProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** Sets the icon and the words of the buttons and outcomes. @default "custom" */
  kind?: ActionFormKind;
  /** What this is, such as "Note to Priya" or "Block time for the budget review". */
  title?: string;
  /** The agent that proposes it, in monospace. */
  agent?: string;
  /** One line on why, or what the agent could not settle. */
  description?: React.ReactNode;
  /** SVG path for the icon, instead of the one for `kind`. */
  icon?: string;
  /** What will be used, in the order it is read. */
  fields?: ActionField[];
  /** `review` shows the draft as it will go out, with Edit. `form` opens with the fields, for a question with no draft. @default "review" */
  layout?: "review" | "form";
  /** Something to look at above the fields, such as a DaySchedule. A function gets the current values, edits included. */
  preview?: React.ReactNode | ((values: ActionValues) => React.ReactNode);
  /** A warning that does not stop the action, such as a clash. Return nothing for none. */
  notice?: React.ReactNode | ((values: ActionValues) => React.ReactNode);
  /** Open a `review` form with its fields. @default false */
  defaultEditing?: boolean;
  /**
   * Leave unset and the form follows the promise from `onSubmit`. Set it when the outcome lives in your app: a past turn that is `done`,
   * a draft the agent is still writing (`drafting`), or one it has replaced (`stale`).
   */
  status?: ActionFormStatus;
  /** What happened, beside a `status` you set: "To priya@example.com at 9:42 AM", or why it failed. */
  message?: string;
  /** After this time an unanswered form is out of date. */
  expiresAt?: string | Date;
  /**
   * The person pressed the main button and every field is valid. Return a promise: while it is pending the form is locked, when it
   * resolves the form is done (a string becomes its message), and when it rejects the error's message is shown and nothing typed is lost.
   */
  onSubmit?: (values: ActionValues, submission: ActionFormSubmission) => void | string | Promise<void | string>;
  /** Adds Dismiss. */
  onDismiss?: () => void;
  /** The person pressed Bring back on a dismissed form. */
  onRestore?: () => void;
  /** Offered after Dismiss, so the agent learns why. */
  dismissReasons?: string[];
  onDismissReason?: (reason: string) => void;
  /** Adds Undo once it is done. Reject to say it could not be taken back. */
  onUndo?: (values: ActionValues) => void | Promise<void>;
  /** Seconds Undo is offered for. Leave it out for no limit. */
  undoFor?: number;
  /** Adds "Show the latest" to a form that is out of date. */
  onShowLatest?: () => void;
  /** The person's changes so far, by field, to save as they type. */
  onEditsChange?: (edits: ActionValues) => void;
  /** Real alternatives beside the main button, such as "Suggest another time". */
  secondaryActions?: { label: string; onSelect?: (values: ActionValues) => void; disabled?: boolean }[];
  /** `false` hides Copy; a function returns the text. On for `review`, off for `form`. */
  copy?: boolean | ((values: ActionValues) => string);
  /** The main button. Say what it does: "Send to 14 people". */
  submitLabel?: string;
  /** Override any word, for tone or translation. */
  labels?: Partial<ActionFormLabels>;
  /** BCP 47 tag for dates and times. @default "en-US" */
  locale?: string;
  style?: React.CSSProperties;
}
/** What an agent wants to do, as a form a person reads, changes and acts on inside the conversation. */
export declare function ActionForm(props: ActionFormProps): React.JSX.Element;
