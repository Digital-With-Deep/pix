import type React from "react";
import type { AvatarGroupId } from "@pix-ui/css/avatars";
export * from "@pix-ui/css/avatars";

/** What was chosen, next to the string to store. */
export interface ChosenPicture {
  kind: "preset" | "own";
  /** The preset's name, or the file name of an own picture. */
  name: string;
  /** Ready for an image or for `Avatar`. */
  src: string;
  /** An own picture as a 512 by 512 file to upload. */
  blob?: Blob;
}

export interface AvatarPickerProps {
  /** Render a skeleton in the picker's footprint (see Skeleton). */
  loading?: boolean;
  /** The picture in use: a preset such as `"fox"` or `"orbit:teal"`, or the address of an own picture. Controlled. */
  value?: string | null;
  defaultValue?: string | null;
  /** Gets the string to store, or `null` after Remove, and what it stands for. An own picture arrives as a data URI with its file in `picture.blob`: upload the file and store its address. */
  onChange?: (value: string | null, picture: ChosenPicture | null) => void;
  /** Groups to offer, in order; the first one is open. Start with `"marks"` for a brand. @default ["people", "animals", "things", "marks"] */
  groups?: AvatarGroupId[];
  /** Brand colors as 6-digit hex, offered before the PIX colors. */
  colors?: string[];
  /** How the picture is cut where it is used: a circle for people, a rounded square for brands, teams and agents. @default "circle" */
  shape?: "circle" | "square";
  /** Whose picture it is. Gives the initials shown when there is no picture. */
  name?: string;
  /** Let people use a picture of their own. @default true */
  upload?: boolean;
  /** Largest file in bytes. @default 10485760 */
  maxSize?: number;
  /** Accessible name of the picker. @default "Picture" */
  label?: string;
  style?: React.CSSProperties;
}

/** Choose a picture from 80 presets, find one by a word, change its color, or use a picture of your own. */
export declare function AvatarPicker(props: AvatarPickerProps): React.JSX.Element;

export interface AvatarFieldProps extends Omit<AvatarPickerProps, "label"> {
  /** Runs when the person saves, not while they look around. */
  onChange?: (value: string | null, picture: ChosenPicture | null) => void;
  /** Field label. @default "Picture" */
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** @default "Change picture", or "Choose a picture" when there is none */
  buttonLabel?: string;
  /** Title of the dialog. @default "Choose a picture" */
  title?: string;
  /** @default "Save picture" */
  saveLabel?: string;
  disabled?: boolean;
}

/** A form field: the picture in use, and a button that opens the picker in a dialog. */
export declare function AvatarField(props: AvatarFieldProps): React.JSX.Element;
