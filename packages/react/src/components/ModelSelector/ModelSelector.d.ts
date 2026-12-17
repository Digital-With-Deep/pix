import type React from "react";

export interface ModelOption {
  /** Stable id, reported to `onChange` and sent with the prompt. Searchable. */
  id: string;
  /** Display name, e.g. "Gemini 2.5 Flash". Truncates with an ellipsis on one line; matched search words are bolded. */
  name: string;
  /** One or two lines under the name: what the model is good at. Searchable. */
  description?: string;
  /** Short line under the name. Used when `description` is not set (the older PromptInput field). */
  meta?: string;
  /** Outlined pill right after the name, such as "Default" or "Private". Keep it to one or two words. */
  badge?: string;
  /** Small pills on their own line under the description, such as "Recommended", "Fast", "Vision". They wrap rather than squeeze the text. Searchable. */
  tags?: string[];
  /** Monospace detail after the tags: an API id, a context window, a price. Searchable. */
  detail?: string;
  /** Heading the model is listed under, usually its provider. Groups appear in the order they first occur. Searchable. */
  group?: string;
  /** A 16–20px provider mark: an inline SVG or an <img>. Wins over `tile`. */
  icon?: React.ReactNode;
  /** Letter tile instead of an icon: "G", or `{ text, color }` with white text on your colour. Without a colour it uses the neutral inverse tile. */
  tile?: string | { text: string; color?: string };
  /** Extra search terms that are not shown, such as "cheap" or "long context". */
  keywords?: string[];
  /** Listed but not selectable. */
  disabled?: boolean;
  /** Shown in place of the tags when `disabled`, e.g. "Needs the Pro plan". */
  disabledReason?: string;
}

export interface ModelSelectorProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  models: ModelOption[];
  /** Controlled model id. */
  value?: string;
  /** Starting model when uncontrolled. Defaults to the first model that isn't disabled. */
  defaultValue?: string;
  onChange?: (id: string, model: ModelOption) => void;
  /** Controlled open state of the popover. */
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `"auto"` shows a search field once there are more than `searchThreshold` models. `true` always, `false` never. @default "auto" */
  searchable?: boolean | "auto";
  /** With `searchable="auto"`, how many models a list can hold before search turns on. @default 8 */
  searchThreshold?: number;
  /** Placeholder and accessible name of the search field. @default "Search N models" */
  searchPlaceholder?: string;
  /** Shown with the query when nothing matches. @default "No models match" */
  emptyMessage?: string;
  /** Model ids to list first under `recentLabel` while not searching, e.g. the last three used. */
  recent?: string[];
  /** @default "Recent" */
  recentLabel?: string;
  /** Heading for ungrouped models when a recent section is shown. @default "All models" */
  allLabel?: string;
  /** Accessible name of the list, and the prefix of the trigger's name ("Model: Gemini 2.5 Flash"). @default "Model" */
  label?: string;
  /** Heading above a short list that has no search field. Defaults to `label`; pass `null` to hide it. */
  heading?: React.ReactNode;
  /** Pinned under the list: a "Manage models" link, a note on pricing. */
  footer?: React.ReactNode;
  /** `"auto"` opens on the side of the trigger with more room, so it opens upward from a composer at the bottom of the screen. @default "auto" */
  placement?: "auto" | "top" | "bottom";
  /** Which edge of the trigger the popover lines up with. @default "start" */
  align?: "start" | "end";
  /** Popover width. It never grows past the viewport less 32px. @default 340 */
  menuWidth?: number | string;
  /** Most the list scrolls to, in px. The popover also shrinks to fit the room on its side. @default 380 */
  maxHeight?: number;
  /** `"sm"` is the compact pill used inside PromptInput; `"md"` is a full form field. @default "md" */
  size?: "sm" | "md";
  /** Trigger width for `md`, or the panel width with `inline`. */
  width?: number | string;
  /** One line per model: name and badge only. For very long lists where descriptions are noise. @default false */
  compact?: boolean;
  /** Render the list as a panel in the page instead of a popover, for a settings page or a "Choose a model" step. @default false */
  inline?: boolean;
  /** @default false */
  disabled?: boolean;
  style?: React.CSSProperties;
}

/**
 * A model picker that stays easy to scan from four models to a hundred. Models are grouped by
 * provider under sticky headings, descriptions and tags get the full width of the row, and a
 * search field turns on by itself once the list is long. The open popover sits in the top layer
 * (popover API), so no `overflow: hidden` parent clips it. Keyboard: arrow keys, Page Up/Down,
 * Home/End, Enter to choose and Escape to clear the search or close.
 */
export declare function ModelSelector(props: ModelSelectorProps): React.JSX.Element | null;
