import type React from "react";

export interface SortableListProps<Item extends { id: string; label?: string } = any> {
  /** Render a skeleton in the list's footprint (see Skeleton). */
  loading?: boolean;
  /** Controlled, in their order. Each needs an `id`. */
  items?: Item[];
  /** Initial items when uncontrolled. @default [] */
  defaultItems?: Item[];
  /** The items in their new order, once one is dropped. */
  onChange?: (items: Item[]) => void;
  /** What to show for an item. @default its label */
  renderItem?: (item: Item, index: number) => React.ReactNode;
  /** The item's name, for the handle and announcements. @default item.label */
  getLabel?: (item: Item) => string;
  /** Accessible name of the list. @default "List" */
  label?: string;
  /** Show each place, for when the order decides what runs first. @default false */
  numbered?: boolean;
  /** Rules between items. @default true */
  divider?: boolean;
  /** @default false */
  disabled?: boolean;
  style?: React.CSSProperties;
}
/** A list people put in their own order, by dragging a handle or with the keyboard. */
export declare function SortableList<Item extends { id: string; label?: string }>(props: SortableListProps<Item>): React.JSX.Element;
