import type React from "react";

export interface InvoiceParty {
  name?: string;
  email?: string;
  /** Line breaks are kept. */
  address?: string;
}
export interface InvoiceItem {
  id?: string;
  description?: string;
  quantity: number;
  unitPrice: number;
}

/** What an invoice adds up to. Discounts come off before tax. */
export declare function invoiceTotals(invoice: { items?: InvoiceItem[]; discount?: number; taxRate?: number; paid?: number }): { subtotal: number; discount: number; tax: number; total: number; due: number };

export interface InvoicePreviewProps {
  /** Render a skeleton in the invoice's footprint (see Skeleton). */
  loading?: boolean;
  /** @default "Invoice" */
  title?: string;
  number?: string;
  /** A Badge, such as Draft or Paid. */
  status?: React.ReactNode;
  from?: InvoiceParty;
  to?: InvoiceParty;
  issued?: React.ReactNode;
  due?: React.ReactNode;
  items: InvoiceItem[];
  /** Amount off, before tax. @default 0 */
  discount?: number;
  /** @default "Discount" */
  discountLabel?: string;
  /** Share, such as 0.08 for 8%. @default 0 */
  taxRate?: number;
  /** @default "Tax" */
  taxLabel?: string;
  /** What has been paid already. @default 0 */
  paid?: number;
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  /** @default "en-US" */
  locale?: string;
  note?: React.ReactNode;
  /** How to pay, at the bottom: a button, a DescriptionList. */
  payment?: React.ReactNode;
  logo?: React.ReactNode;
  style?: React.CSSProperties;
}
/** An invoice as the customer will see it. It adds up the lines itself, so the preview and the total never disagree. */
export declare function InvoicePreview(props: InvoicePreviewProps): React.JSX.Element;
