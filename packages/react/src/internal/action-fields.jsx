// The fields of an ActionForm: how each type is edited, checked, compared and read back as text. Not exported from the package index.
import * as React from "react";
import { TextField } from "../components/TextField/TextField.jsx";
import { Textarea } from "../components/Textarea/Textarea.jsx";
import { TagsInput } from "../components/TagsInput/TagsInput.jsx";
import { DateField } from "../components/DateField/DateField.jsx";
import { Select } from "../components/Select/Select.jsx";
import { RadioGroup } from "../components/RadioGroup/RadioGroup.jsx";
import { Checkbox } from "../components/Checkbox/Checkbox.jsx";
import { Switch } from "../components/Switch/Switch.jsx";
import { Rating } from "../components/Rating/Rating.jsx";
import { pixSans } from "./basics.jsx";

const EMAIL = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/;
const LISTS = new Set(["emails", "choices"]);

export const isEmpty = (v) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
/** Whether two values of a field are the same to a reader. The order of picked options does not matter; the order of recipients does. */
export function same(field, a, b) {
  if (isEmpty(a) && isEmpty(b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    const [x, y] = field.type === "choices" ? [[...a].sort(), [...b].sort()] : [a, b];
    return x.length === y.length && x.every((v, i) => v === y[i]);
  }
  if (field.type === "switch") return !!a === !!b;
  return String(a ?? "") === String(b ?? "");
}
/** What the app gets: numbers as numbers, lists as lists, and never undefined. */
export function clean(field, v) {
  if (LISTS.has(field.type)) return Array.isArray(v) ? v : isEmpty(v) ? [] : [v];
  if (field.type === "switch") return !!v;
  if (field.type === "number" || field.type === "rating") return isEmpty(v) || !Number.isFinite(Number(v)) ? null : Number(v);
  return v ?? "";
}

/** The first thing wrong with a value, or nothing. */
export function problem(field, v, values) {
  if (field.readOnly) return undefined;
  const none = isEmpty(v) || (field.type === "rating" && !Number(v)) || (typeof v === "string" && !v.trim());
  if (none) {
    if (!field.required) return undefined;
    return typeof field.required === "string" ? field.required : field.type === "choices" ? "Pick at least one." : field.type === "choice" || field.type === "select" || field.type === "rating" ? "Pick one." : `Add ${/^[A-Z][a-z]/.test(field.label) ? field.label[0].toLowerCase() + field.label.slice(1) : field.label}.`;
  }
  if (field.type === "email" && !EMAIL.test(String(v).trim())) return "Enter an email address, like name@example.com.";
  if (field.type === "emails") { const bad = clean(field, v).find((x) => !EMAIL.test(x)); if (bad) return `${bad} is not an email address.`; }
  if (field.type === "number") {
    const n = Number(v);
    if (!Number.isFinite(n)) return "Enter a number.";
    if (field.min !== undefined && n < Number(field.min)) return `Enter ${field.min} or more.`;
    if (field.max !== undefined && n > Number(field.max)) return `Enter ${field.max} or less.`;
  }
  if (field.type === "date" || field.type === "time" || field.type === "datetime") {
    if (field.min !== undefined && String(v) < field.min) return `Pick ${asText(field, field.min)} or later.`;
    if (field.max !== undefined && String(v) > field.max) return `Pick ${asText(field, field.max)} or earlier.`;
  }
  return (field.validate && field.validate(v, values)) || undefined;
}

const when = (opts, locale, iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? null : new Intl.DateTimeFormat(locale, { ...opts, timeZone: "UTC" }).format(d); };
const DAY = { weekday: "short", month: "short", day: "numeric", year: "numeric" }, TIME = { hour: "numeric", minute: "2-digit" };

/** A value as a person would say it: option names, dates in words, Yes and No. */
export function asText(field, v, locale = "en-US") {
  if (field.type === "switch") return v ? "Yes" : "No";
  if (isEmpty(v)) return "";
  const s = String(v);
  if (field.type === "date") return when(DAY, locale, s.slice(0, 10) + "T00:00:00Z") || s;
  if (field.type === "time") return when(TIME, locale, `2000-01-01T${s.slice(0, 5)}:00Z`) || s;
  if (field.type === "datetime") return when({ ...DAY, ...TIME }, locale, s.slice(0, 16) + ":00Z") || s;
  if (field.type === "rating") return `${v} of ${field.max || 5}`;
  const name = (x) => { const o = (field.options || []).find((y) => y.value === x); return o ? o.label : String(x); };
  return Array.isArray(v) ? v.map(name).join(", ") : field.options ? name(v) : s;
}

const labelStyle = { display: "block", marginBottom: 6, font: `500 13px/1.4 ${pixSans}`, color: "var(--fg1, #18181b)" };
const Star = () => <span aria-hidden="true" style={{ marginLeft: 2, color: "var(--fg2, #52525b)" }}>*</span>;

/** One field, open for editing. */
export function FieldEditor({ field, value, onChange, error, disabled, id }) {
  const { label, hint, required, placeholder, options = [], type = "text" } = field;
  const off = disabled || field.readOnly;
  const base = { id, label, hint, error, required: !!required, disabled: off, placeholder };
  if (field.render) return field.render({ id, value, onChange, error, disabled: off, field });
  if (type === "textarea") return <Textarea {...base} value={value ?? ""} onChange={(v) => onChange(v)} rows={field.rows || 6} maxLength={field.maxLength} />;
  if (type === "emails") return <TagsInput {...base} placeholder={placeholder || "name@example.com"} value={clean(field, value)} onChange={onChange} validate={(v) => (EMAIL.test(v) ? null : `${v} is not an email address.`)} separators={[",", ";", " "]} />;
  if (type === "date" || type === "time" || type === "datetime") return <DateField {...base} placeholder={undefined} type={type} value={value ?? ""} min={field.min} max={field.max} onChange={(v) => onChange(v)} />;
  if (type === "switch") return <Switch label={label} description={error || hint} checked={!!value} disabled={off} onChange={onChange} />;
  const under = (error || hint) && <div id={`${id}-m`} style={{ marginTop: 6, font: `${error ? 500 : 400} 12px/1.45 ${pixSans}`, color: error ? "var(--claim, #b91c1c)" : "var(--fg2, #52525b)" }}>{error || hint}</div>;
  if (type === "choice" || type === "choices") {
    const list = clean(field, value);
    return (
      <div role="group" aria-labelledby={`${id}-l`} aria-describedby={type === "choices" && under ? `${id}-m` : undefined}>
        <span id={`${id}-l`} style={labelStyle}>{label}{required && <Star />}</span>
        {type === "choice"
          ? <RadioGroup hint={hint} error={error} options={options} value={value ?? null} disabled={off} variant={options.some((o) => o.description) ? "cards" : "list"} onChange={(v) => onChange(v)} />
          : options.map((o, i) => (
            <Checkbox key={o.value} label={o.label} description={o.description} checked={list.includes(o.value)} disabled={off || o.disabled} style={{ padding: "8px 0", borderTop: i ? "1px solid var(--divider, #f4f4f5)" : 0 }}
              onChange={(on) => onChange(options.map((x) => x.value).filter((x) => (x === o.value ? on : list.includes(x))))} />
          ))}
        {type === "choices" && under}
      </div>
    );
  }
  if (type === "select") {
    return (
      <div>
        <span aria-hidden="true" style={labelStyle}>{label}{required && <Star />}</span>
        <Select aria-label={label} hint={hint} error={error} options={options} value={value ?? null} disabled={off} placeholder={placeholder} searchable={options.length > 5} onChange={(v) => onChange(v)} />
      </div>
    );
  }
  if (type === "rating") {
    return (
      <div>
        <span aria-hidden="true" style={labelStyle}>{label}{required && <Star />}</span>
        <Rating label={label} value={Number(value) || 0} max={field.max || 5} descriptions={field.descriptions} disabled={off} onChange={onChange} />
        {under}
      </div>
    );
  }
  return <TextField {...base} type={type === "email" ? "email" : "text"} inputMode={type === "number" ? "decimal" : undefined} value={value ?? ""} maxLength={field.maxLength} onChange={(v) => onChange(v)} />;
}
