import type React from "react";

export type MarkdownEditorTool = "bold" | "italic" | "heading" | "list" | "ordered" | "quote" | "code" | "link";
export interface MarkdownEditorVariable { name: string; description?: string }

export interface MarkdownEditorProps {
  /** Render a skeleton in the editor's footprint (see Skeleton). */
  loading?: boolean;
  /** The Markdown source. Controlled. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Replaces the hint and marks the field invalid. */
  error?: React.ReactNode;
  placeholder?: string;
  /** @default 8 */
  rows?: number;
  /** Most characters allowed. Shows a count. */
  maxLength?: number;
  /** Which tools to show, in order. @default all of them */
  tools?: MarkdownEditorTool[];
  /** Placeholders to insert as `{{name}}`, such as the inputs of a prompt template. */
  variables?: (string | MarkdownEditorVariable)[];
  /** Buttons at the end of the toolbar, such as "Improve wording". */
  actions?: React.ReactNode;
  /** Controlled view. */
  mode?: "write" | "preview";
  /** @default "write" */
  defaultMode?: "write" | "preview";
  onModeChange?: (mode: "write" | "preview") => void;
  readOnly?: boolean;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  style?: React.CSSProperties;
}

/** A text editor for instructions, prompts and notes stored as Markdown, with a toolbar, a preview and prompt variables. */
export declare function MarkdownEditor(props: MarkdownEditorProps): React.JSX.Element;
