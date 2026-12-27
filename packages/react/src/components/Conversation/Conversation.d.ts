import type React from "react";
import type { MenuItem } from "../Menu/Menu";

/** One emoji on a turn, with who reacted. */
export interface ConversationReaction {
  emoji: string;
  /** Accessible name, e.g. "Shipped it". Common emoji already have one. */
  label?: string;
  /** How many people reacted. Defaults to the length of `by`, or 1. */
  count?: number;
  /** Names shown in the tooltip and read out by screen readers. */
  by?: string[];
  /** True when the reader is one of them. Pressing the chip takes it back. */
  mine?: boolean;
}

/** The turn, or part of a turn, that a reply answers. `onReplyToChange` hands you one; put it on the message you send. */
export interface ConversationReply {
  /** The `id` of the turn. The quote in a sent turn links back to it. */
  id?: string;
  author?: string;
  /** The quoted words, as plain text. Pass them to the model so it knows what is being answered. */
  text: string;
  /** Which part of the turn was chosen, counted from 0. Absent when the reply is to the whole turn. */
  part?: number;
}

/** What a hover action was used on. */
export interface ConversationTarget {
  message: ConversationMessage;
  /** The words of the chosen part, or of the whole turn. */
  text: string;
  /** Which part was chosen, counted from 0. Absent for the whole turn. */
  part?: number;
}

export interface ConversationMenuItem extends Omit<MenuItem, "onSelect" | "items"> {
  onSelect?: (target: ConversationTarget) => void;
  /** Turns the row into a link that opens in a new tab, with a mark that says so. */
  href?: string;
  /** Nested items open as a submenu. */
  items?: ConversationMenuItem[];
}

export interface ConversationReactionOption {
  emoji: string;
  /** Accessible name and tooltip. */
  label: string;
}

export interface ConversationLabels {
  toolbar: string;
  react: string;
  reply: string;
  more: string;
  copyPart: string;
  copyMessage: string;
  copied: string;
  copyFailed: string;
  /** Before the author's name, over the composer. */
  replyingTo: string;
  /** Before the author's name, in a sent turn. */
  inReplyTo: string;
  cancelReply: string;
  reactions: string;
  you: string;
  /** Read to screen reader users when the bar has more than one part to choose from. */
  partHint: string;
  part: string;
  wholeMessage: string;
}

export interface ConversationMessage {
  /** Stable key. Falls back to the index. */
  id?: string;
  /** `user` turns sit on the right in a bubble; `assistant` turns on the left; `system` renders as a centered note. */
  role: "user" | "assistant" | "system";
  /** A string (user turns as plain text, assistant turns as Markdown), or any node such as an AIResponse, ToolCall or ApprovalCard. */
  content: React.ReactNode;
  /** Display name above the turn. */
  author?: string;
  /** Time shown next to the author, as given. */
  time?: string;
  /** Image URL or a node. Defaults to initials. */
  avatar?: string | React.ReactNode;
  /** For string assistant content still arriving: hides half-written Markdown syntax. */
  streaming?: boolean;
  /** A row under the turn, usually a MessageActions. Hidden while `streaming` is set. */
  actions?: React.ReactNode;
  /** The plain words of a turn whose `content` is a node. Used when it is copied or quoted; without it, the visible text is used. */
  text?: string;
  /** What this turn answers. Shown as a quote above it that links back to the original. */
  replyTo?: ConversationReply;
  /** Reactions shown under the turn. */
  reactions?: ConversationReaction[];
  /** Set to false to leave the hover bar off this turn. @default true */
  hoverActions?: boolean;
}
export interface ConversationProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** The turns, oldest first. @default [] */
  messages?: ConversationMessage[];
  /** Extra content after the last turn, e.g. a typing indicator or a pending ApprovalCard. */
  children?: React.ReactNode;
  /** Shown when there are no messages. */
  empty?: React.ReactNode;
  /** Fixed height of the thread. The log scrolls inside it. */
  height?: number | string;
  maxHeight?: number | string;
  /** @default true */
  showAvatars?: boolean;
  /** Keep the newest content in view as it grows, until the reader scrolls up. @default true */
  follow?: boolean;
  /** Accessible name of the log region. @default "Conversation" */
  label?: string;
  /** Pinned under the thread, usually a PromptInput. */
  footer?: React.ReactNode;
  /** Adds React to the hover bar and makes reaction chips pressable. Update the turn's `reactions` here, for example with `toggleReaction`. */
  onReact?: (target: ConversationTarget, emoji: string) => void;
  /** The emoji offered by React. @default thumbs up, thumbs down, done, looking, heart, celebrate */
  reactionOptions?: ConversationReactionOption[];
  /** The reply being written. Shown as a quote over the `footer`. */
  replyTo?: ConversationReply | null;
  /** Adds Reply to the hover bar. Called with the turn or the part to answer, and with null when the reply is canceled. */
  onReplyToChange?: (reply: ConversationReply | null) => void;
  /** Your items in the More menu, or a function that returns them for one turn or part. Pass `[]` for copy only. */
  menuItems?: ConversationMenuItem[] | ((target: ConversationTarget) => ConversationMenuItem[]);
  /** Include "Copy this part" and "Copy message" in the More menu. @default true */
  copyItems?: boolean;
  /** Override any name or text of the hover bar, for wording or translation. */
  labels?: Partial<ConversationLabels>;
  style?: React.CSSProperties;
}
/** A chat thread that keeps the latest message in view while text streams, with a jump back when the reader scrolls up, and optional reply, reactions and a menu on hover. */
export declare function Conversation(props: ConversationProps): React.JSX.Element;
/** The next `reactions` for a turn after the reader presses `emoji`: adds their reaction or takes it back. Pass `name` to keep `by` up to date. */
export declare function toggleReaction(reactions: ConversationReaction[] | undefined, emoji: string, name?: string): ConversationReaction[];
