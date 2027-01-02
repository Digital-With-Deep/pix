'use client';
// The few pieces every page of the demo shares. Everything else comes straight from @pix-ui/react.
import * as React from 'react';
import Link from 'next/link';
import {
  Amount, AmountField, Badge, BulkActionBar, Button, Card, DataTable, DateField, DescriptionList, Dialog, Drawer, EmptyState, FilterBar, Grid, IconButton, Page, Select, Stack, Switch, Tabs, TextField, Textarea, Tooltip,
  filterRows, formatAmount, useAmountPrivacy, useToast,
  type BadgeProps, type BulkAction, type DataTableColumn, type DescriptionListItem, type FilterBarFilter, type FilterBarValue, type SelectOption,
} from '@pix-ui/react';
import { PinIcon } from '@pix-ui/icons';
import { ACCOUNTS, cents, day, sum } from './data';
import { useBank } from './store';
import { href, routeOf } from './routes';

/** What a PIX part takes as its content. The site and the package each bring their own copy of React's types. */
export type Kids = Parameters<typeof Card>[0]['children'];
export const sans = 'var(--font-sans, ui-sans-serif, system-ui, sans-serif)';
export const mono = 'var(--font-mono, ui-monospace, monospace)';
export const ink = 'var(--fg1, #18181b)';
export const muted = 'var(--fg2, #52525b)';
export const rule = '1px solid var(--divider, #f4f4f5)';
export const text = (size = 13, weight = 400, color = ink): React.CSSProperties => ({ margin: 0, font: `${weight} ${size}px/1.55 ${sans}`, color });

/** The place this page has in the demo, set by the route. */
export const PathContext = React.createContext('');
export const usePath = () => React.useContext(PathContext);

/** Turns money into text for places that take only text, and hides it when the page is private. */
export function useMoney() {
  const off = useAmountPrivacy();
  return React.useCallback((n: number, o: { cents?: boolean; compact?: boolean; sign?: 'auto' | 'always' | 'never' } = {}) => (off ? '\u2022\u2022\u2022\u2022\u2022' : formatAmount(n, { cents: false, ...o })), [off]);
}
/** A short confirmation at the bottom of the screen. */
export function useSay() {
  const { toast } = useToast();
  return React.useCallback((title: string, description?: string) => { toast({ title, description, tone: 'truth' }); }, [toast]);
}

export function A({ to, children, style }: { to: string; children: Kids; style?: React.CSSProperties }) {
  return <Link href={href(to)} style={{ color: ink, fontWeight: 500, textDecoration: 'underline', textDecorationColor: 'var(--border-strong, #d4d4d8)', textUnderlineOffset: 3, ...style }}>{children}</Link>;
}
/** A link that looks like a PIX button. */
export function LinkButton({ to, children, variant = 'outline', size = 'md' }: { to: string; children: Kids; variant?: 'primary' | 'outline' | 'ghost'; size?: 'sm' | 'md' }) {
  const look = { primary: { background: 'var(--zinc-900, #18181b)', color: 'var(--fg-inverse, #fff)', border: '1px solid transparent' }, outline: { background: 'var(--surface, #fff)', color: ink, border: '1px solid var(--border-strong, #d4d4d8)' }, ghost: { background: 'transparent', color: ink, border: '1px solid transparent' } }[variant];
  return <Link href={href(to)} className="lw-btn" style={{ ...look, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6, boxSizing: 'border-box', minHeight: size === 'sm' ? 30 : 36, padding: size === 'sm' ? '0 10px' : '0 14px', borderRadius: 'var(--radius-md, 4px)', font: `500 ${size === 'sm' ? 12 : 13}px/1.2 ${sans}`, textDecoration: 'none', whiteSpace: 'nowrap' }}>{children}</Link>;
}

/** One page: its title, a pin, the page's own buttons, tabs, and what is on it. */
export function Screen({ title, sub, actions, tabs, tab, onTab, crumb, children, pin = true }: {
  title?: string; sub?: Kids; actions?: Kids; tabs?: (string | { value: string; label: string; count?: number })[]; tab?: string; onTab?: (t: string) => void; crumb?: { label: string; to?: string }[]; children: Kids; pin?: boolean;
}) {
  const path = usePath(), route = routeOf(path);
  const { state, update } = useBank();
  const on = state.pins.includes(path);
  return (
    <Page title={title ?? route?.title} secondary={sub} padding={24} maxWidth={1180} style={{ background: 'transparent' }}
      breadcrumb={crumb ? { items: crumb.map((c) => ({ label: c.label, href: c.to != null ? href(c.to) : undefined })), linkAs: Link as never } : undefined}
      actions={<>{pin && route && !route.hidden && path ? <IconButton label={on ? 'Unpin this page' : 'Pin to the sidebar'} pressed={on} onClick={() => update((s) => ({ pins: on ? s.pins.filter((p) => p !== path) : [...s.pins, path] }))}><PinIcon size={17} /></IconButton> : null}{actions}</>}
      below={tabs ? <Tabs tabs={tabs} value={tab} onChange={onTab} /> : undefined}>
      <Stack gap={20}>{children}</Stack>
    </Page>
  );
}

/** A button that moves money or changes who can: only admins may press it, and it says so. */
export function AdminButton({ children, onClick, variant = 'primary', size, iconPath, why = 'Only admins can do this' }: { children: Kids; onClick?: () => void; variant?: 'primary' | 'outline' | 'filled' | 'destructive' | 'secondary'; size?: 'sm' | 'md'; iconPath?: string; why?: string }) {
  const { can } = useBank();
  const button = <Button variant={variant} size={size} iconPath={iconPath} disabled={!can.move} onClick={onClick}>{children}</Button>;
  return can.move ? button : <Tooltip content={why}><span style={{ display: 'inline-flex' }}>{button}</span></Tooltip>;
}
export const PLUS = 'M12 5v14M5 12h14';
export const DOWNLOAD = 'M12 4v11M7 10l5 5 5-5M5 20h14';

const TONE: Record<string, BadgeProps['tone']> = {
  Settled: 'neutral', Pending: 'info', Failed: 'danger', Active: 'success', Paid: 'success', Open: 'info', Overdue: 'danger', Draft: 'outline', Canceled: 'neutral', Scheduled: 'info', Inbox: 'neutral', 'Needs approval': 'warning', 'Needs review': 'warning', Approved: 'success',
  Declined: 'danger', Ready: 'success', Invited: 'info', Ended: 'neutral', Allowed: 'success', Blocked: 'neutral', Flagged: 'warning', Review: 'warning', Cleared: 'success', Returned: 'danger', 'On its way': 'info', Paused: 'neutral', Autopay: 'success', Frozen: 'info',
  'W-9 on file': 'success', 'W-9 needed': 'warning', 'Not needed': 'neutral', Linked: 'success', 'Sign in again': 'warning', Matched: 'success', 'Not matched': 'warning', Delivered: 'success', Reconciled: 'success', 'In progress': 'warning', Current: 'success', Connected: 'success',
};
export const Status = ({ s }: { s: string }) => <Badge tone={TONE[s] ?? 'neutral'}>{s}</Badge>;

/** Two lines in a table cell: the thing, and what to know about it. */
export const Two = ({ a, b }: { a: Kids; b?: Kids }) => (
  <span style={{ display: 'block', minWidth: 0 }}><span style={{ display: 'block', ...text(13, 500) }}>{a}</span>{b ? <span style={{ display: 'block', ...text(12, 400, muted) }}>{b}</span> : null}</span>
);
/** Letters on a tile for a company or person in a list. */
export function Mark({ name, size = 30 }: { name: string; size?: number }) {
  const letters = name.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  return <span aria-hidden="true" className="lw-mark" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, width: size, height: size, borderRadius: 'var(--radius-md, 4px)', background: 'var(--bg-muted, #f4f4f5)', color: muted, font: `600 11px/1 ${sans}` }}>{letters}</span>;
}
export const Who = ({ name, sub }: { name: string; sub?: Kids }) => <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}><Mark name={name} /><Two a={name} b={sub} /></span>;
export const Money = Amount;
/** A switch with its words, flush with the card or form around it. */
export const Toggle = (p: Parameters<typeof Switch>[0]) => <Switch {...p} style={{ paddingLeft: 0, paddingRight: 0, ...p.style }} />;

/** A row of headline numbers. */
export function Stats({ items }: { items: { label: string; value: Kids; note?: Kids }[] }) {
  return (
    <Card padding="none">
      <dl style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${items.length > 3 ? 160 : 190}px, 1fr))`, margin: 0 }}>
        {items.map((it) => (
          <div key={it.label} style={{ padding: '14px 18px', minWidth: 0 }}>
            <dt style={text(12, 400, muted)}>{it.label}</dt>
            <dd style={{ margin: '4px 0 0', font: `600 20px/1.3 ${sans}`, letterSpacing: '-0.01em', color: ink }}>{it.value}</dd>
            {it.note ? <dd style={{ ...text(12, 400, muted), marginTop: 2 }}>{it.note}</dd> : null}
          </div>
        ))}
      </dl>
    </Card>
  );
}

const plural = (n: string) => (n === 'person' ? 'people' : /[^aeiou]y$/.test(n) ? `${n.slice(0, -1)}ies` : `${n}s`);
export type ListingProps<T extends { id: string }> = {
  rows: T[]; columns: DataTableColumn<T>[]; noun: string; filters?: FilterBarFilter<T>[]; searchKeys?: (keyof T & string)[]; start?: FilterBarValue; onOpen?: (row: T) => void; openId?: string | null;
  bulk?: (rows: T[], clear: () => void) => BulkAction[]; bulkDetail?: (rows: T[]) => Kids; groupBy?: string | ((row: T) => string); renderGroup?: (g: string, rows: T[]) => Kids;
  footer?: (column: DataTableColumn<T>, rows: T[]) => Kids; sort?: { key: string; dir: 'asc' | 'desc' }; pageSize?: number; extra?: Kids; above?: (rows: T[]) => Kids; empty?: { title: string; body?: string; action?: Kids }; rowLabel?: (row: T) => string;
};
/** A list with search, filters, selection and a way into each row. Most pages of the demo are one of these. */
export function Listing<T extends { id: string }>({ rows, columns, noun, filters = [], searchKeys, start = {}, onOpen, openId, bulk, bulkDetail, groupBy, renderGroup, footer, sort, pageSize = 25, extra, above, empty, rowLabel }: ListingProps<T>) {
  const [value, setValue] = React.useState<FilterBarValue>(start), [search, setSearch] = React.useState(''), [picked, setPicked] = React.useState<string[]>([]);
  const shown = filterRows(rows, filters, value, search, searchKeys);
  const chosen = rows.filter((r) => picked.includes(r.id));
  if (!rows.length) return <EmptyState icon="inbox" title={empty?.title ?? `No ${plural(noun)} yet`} body={empty?.body} actions={empty?.action} />;
  return (
    <Stack gap={12}>
      <FilterBar filters={filters} value={value} onChange={setValue} search={search} onSearchChange={setSearch} searchPlaceholder={`Search ${plural(noun)}`} label={`Find ${plural(noun)}`} summary={shown.length === rows.length ? `${rows.length} ${rows.length === 1 ? noun : plural(noun)}` : `${shown.length} of ${rows.length}`}>{extra}</FilterBar>
      {above?.(shown)}
      <DataTable<T> columns={columns} rows={shown} searchable={false} onRowClick={onOpen} activeId={openId} selectable={!!bulk} selected={picked} onSelectedChange={setPicked} rowLabel={rowLabel} groupBy={groupBy} renderGroup={renderGroup} footer={footer} initialSort={sort} pageSize={pageSize} emptyMessage={`No ${noun}s match. Clear a filter to see more.`} />
      {bulk ? <BulkActionBar count={chosen.length} noun={noun} nounPlural={plural(noun)} detail={bulkDetail?.(chosen)} actions={bulk(chosen, () => setPicked([]))} onClear={() => setPicked([])} /> : null}
    </Stack>
  );
}

/** The details of one row, beside the list it came from. */
export function Detail({ open, onClose, title, sub, amount, status, items, children, actions }: { open: boolean; onClose: () => void; title?: Kids; sub?: Kids; amount?: number; status?: string; items?: (DescriptionListItem | false | null | undefined)[]; children?: Kids; actions?: Kids }) {
  return (
    <Drawer open={open} onOpenChange={(o) => { if (!o) onClose(); }} title={title} description={sub} footer={actions}>
      <Stack gap={20}>
        {amount != null || status ? <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>{amount != null ? <Amount value={amount} size="xl" tone="auto" struck={status === 'Failed'} /> : null}{status ? <Status s={status} /> : null}</div> : null}
        {items ? <DescriptionList items={items} labelWidth={130} /> : null}
        {children}
      </Stack>
    </Drawer>
  );
}

export type FieldDef = { key: string; label: string; kind?: 'text' | 'amount' | 'select' | 'date' | 'long' | 'switch'; options?: (string | SelectOption)[]; value?: string | number | boolean | null; hint?: string; optional?: boolean; max?: number; tooMuch?: string };
export type FormValues = Record<string, string | number | boolean | null>;
export const accountOptions = (balance?: (id: string) => number): SelectOption[] => ACCOUNTS.map((a) => ({ value: a.id, label: a.name, description: `${a.kind} ending ${a.number.slice(-4)}`, meta: balance ? formatAmount(balance(a.id), { cents: false }) : undefined }));

/** Fields from a list, with what is missing said under each one. */
export function useForm(fields: FieldDef[]) {
  const [values, setValues] = React.useState<FormValues>(() => Object.fromEntries(fields.map((f) => [f.key, f.value ?? (f.kind === 'switch' ? false : f.kind === 'amount' ? null : '')])));
  const [tried, setTried] = React.useState(false);
  const errorOf = (f: FieldDef) => {
    const v = values[f.key];
    if (f.kind === 'switch') return undefined;
    if (f.kind === 'amount') { if (!f.optional && (v == null || Number(v) <= 0)) return 'Enter an amount above zero.'; if (f.max != null && Number(v) > f.max) return f.tooMuch ?? `The most is ${formatAmount(f.max)}.`; return undefined; }
    return !f.optional && !String(v ?? '').trim() ? (f.kind === 'select' ? 'Choose one.' : f.kind === 'date' ? 'Pick a date.' : `Enter ${f.label.toLowerCase()}.`) : undefined;
  };
  const set = (key: string, v: FormValues[string]) => setValues((s) => ({ ...s, [key]: v }));
  const valid = () => { setTried(true); return fields.every((f) => !errorOf(f)); };
  const body = fields.map((f) => {
    const error = tried ? errorOf(f) : undefined, v = values[f.key];
    // Going over a balance shows at once; an empty field waits until someone tries to go on.
    if (f.kind === 'amount') return <AmountField key={f.key} label={f.label} hint={f.hint} value={v as number | null} onChange={(n) => set(f.key, n)} error={error ?? (f.max != null && Number(v) > f.max ? errorOf(f) : undefined)} />;
    if (f.kind === 'select') return <Select key={f.key} label={f.label} hint={f.hint} error={error} options={(f.options ?? []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o))} value={v as string} onChange={(x) => set(f.key, x)} searchable={(f.options?.length ?? 0) > 6} />;
    if (f.kind === 'date') return <DateField key={f.key} label={f.label} hint={f.hint} error={error} value={v as string} onChange={(x) => set(f.key, x)} />;
    if (f.kind === 'long') return <Textarea key={f.key} label={f.label} hint={f.hint} error={error} value={v as string} onChange={(x) => set(f.key, x)} rows={3} />;
    if (f.kind === 'switch') return <Toggle key={f.key} label={f.label} description={f.hint} checked={!!v} onChange={(x) => set(f.key, x)} />;
    return <TextField key={f.key} label={f.label} hint={f.hint} error={error} value={v as string} onChange={(x) => set(f.key, x)} />;
  });
  return { values, set, valid, body };
}
/** A short form in a dialog. */
export function FormDialog({ title, sub, fields, submit, onSubmit, onClose }: { title: string; sub?: string; fields: FieldDef[]; submit: string; onSubmit: (v: FormValues) => void; onClose: () => void }) {
  const f = useForm(fields);
  const go = () => { if (f.valid()) { onSubmit(f.values); onClose(); } };
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }} title={title} description={sub} size="sm" closeOnOverlayClick={false} footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={go}>{submit}</Button></>}>
      <form onSubmit={(e) => { e.preventDefault(); go(); }}><Stack gap={16}>{f.body}<button type="submit" hidden /></Stack></form>
    </Dialog>
  );
}
/** Asks once before something that can't be taken back. */
export function Confirm({ title, body, yes, onYes, onClose, danger = true }: { title: string; body: Kids; yes: string; onYes: () => void; onClose: () => void; danger?: boolean }) {
  return <Dialog open role="alertdialog" size="sm" onOpenChange={(o) => { if (!o) onClose(); }} title={title} footer={<><Button variant="outline" onClick={onClose}>Keep it</Button><Button variant={danger ? 'destructive' : 'primary'} onClick={() => { onYes(); onClose(); }}>{yes}</Button></>}><p style={text(13, 400, muted)}>{body}</p></Dialog>;
}

export type Group = { verb: string; noun: string; rows: { key: string; name: string; note?: string; amount: number }[]; body: Kids; yes: string; danger?: boolean; onYes: () => void };
/** Asks once more before one press settles several rows for good: how many, what they come to, and which ones. */
export function ConfirmGroup({ ask, onClose }: { ask: Group; onClose: () => void }) {
  const money = useMoney(), n = ask.rows.length, total = money(cents(sum(ask.rows.map((r) => r.amount))), { cents: true });
  return (
    <Dialog open role="alertdialog" size="sm" onOpenChange={(o) => { if (!o) onClose(); }} title={`${ask.verb} ${n} ${n === 1 ? ask.noun : plural(ask.noun)} for ${total}?`}
      footer={<><Button variant="outline" onClick={onClose}>Go back</Button><Button variant={ask.danger ? 'destructive' : 'primary'} onClick={() => { ask.onYes(); onClose(); }}>{ask.yes}</Button></>}>
      <Stack gap={12}>
        <p style={text(13, 400, muted)}>{ask.body}</p>
        <DescriptionList layout="between" size="sm" items={ask.rows.map((r) => ({ key: r.key, label: r.note ? `${r.name}, ${r.note}` : r.name, value: <Amount value={r.amount} /> }))} />
      </Stack>
    </Dialog>
  );
}

/** Saves rows as a file a spreadsheet opens. */
export function download(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]), cell = (v: unknown) => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const url = URL.createObjectURL(new Blob([[keys.join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\n')], { type: 'text/csv' }));
  const a = document.createElement('a'); a.href = url; a.download = `${name}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const When = ({ d }: { d?: string }) => <span style={{ whiteSpace: 'nowrap' }}>{d ? day(d) : '–'}</span>;
export const Two2 = ({ children }: { children: Kids }) => <Grid min={340} gap={20} align="start">{children}</Grid>;
