"use client";

import { ArrowDown, ArrowUp, CaretDown, Copy, ImageSquare, Plus, Trash } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { BrandIcon, ICONS } from "@/components/ui/icons";
import { MediaPicker } from "./MediaPicker";
import type { Field } from "./schema-fields";

type Obj = Record<string, unknown>;

export const inputClass =
  "w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-[15px] text-charcoal outline-none transition placeholder:text-zinc-400 focus:border-coral focus:ring-4 focus:ring-coral/10";

export function FieldShell({ label, help, htmlFor, children }: { label: string; help?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-charcoal">
        {label}
      </label>
      {help ? <p className="-mt-0.5 text-[13px] leading-snug text-zinc-500">{help}</p> : null}
      {children}
    </div>
  );
}

function TextInput({ value, onChange, mono, placeholder, id }: { value: string; onChange: (v: string) => void; mono?: boolean; placeholder?: string; id?: string }) {
  return (
    <input
      id={id}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${inputClass} ${mono ? "font-mono text-[14px]" : ""}`}
    />
  );
}

function TextArea({ value, onChange, rows = 3, id }: { value: string; onChange: (v: string) => void; rows?: number; id?: string }) {
  return <textarea id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} rows={rows} className={`${inputClass} resize-y leading-relaxed`} />;
}

export function ImageInput({ value, onChange, withAlt = true }: { value: { src: string; alt: string }; onChange: (v: { src: string; alt: string }) => void; withAlt?: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-zinc-50/60 p-3 sm:flex-row sm:items-start">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group relative grid aspect-[4/3] w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-zinc-300 bg-white sm:w-40"
        aria-label="Choose image"
      >
        {value.src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.src} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImageSquare size={28} className="text-zinc-400" />
        )}
        <span className="absolute inset-0 grid place-items-center bg-charcoal/55 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100">
          Change
        </span>
      </button>
      <div className="flex flex-1 flex-col gap-2.5">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setOpen(true)} className="rounded-full border border-zinc-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-charcoal hover:border-coral hover:text-coral">
            Choose or upload
          </button>
          {value.src ? (
            <button type="button" onClick={() => onChange({ ...value, src: "" })} className="rounded-full px-3 py-1.5 text-sm text-zinc-500 hover:text-coral">
              Remove
            </button>
          ) : null}
        </div>
        <input value={value.src} onChange={(e) => onChange({ ...value, src: e.target.value })} placeholder="Or paste an image address" className={`${inputClass} font-mono text-[13px]`} aria-label="Image address" />
        {withAlt ? (
          <div className="flex flex-col gap-1">
            <label htmlFor={id} className="text-[13px] font-medium text-zinc-600">
              Description for screen readers and Google
            </label>
            <input id={id} value={value.alt} onChange={(e) => onChange({ ...value, alt: e.target.value })} className={inputClass} />
          </div>
        ) : null}
      </div>
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        onPick={(url) => {
          onChange({ ...value, src: url });
          setOpen(false);
        }}
      />
    </div>
  );
}

function LinkInput({ value, onChange }: { value: { label: string; href: string }; onChange: (v: { label: string; href: string }) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-[1fr_1.4fr]">
      <input value={value.label} onChange={(e) => onChange({ ...value, label: e.target.value })} placeholder="Button text" className={inputClass} aria-label="Button text" />
      <input value={value.href} onChange={(e) => onChange({ ...value, href: e.target.value })} placeholder="#contact or https://..." className={`${inputClass} font-mono text-[14px]`} aria-label="Link address" />
    </div>
  );
}

function IconInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {Object.entries(ICONS).map(([name, { label }]) => (
        <button
          key={name}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={value === name}
          onClick={() => onChange(name)}
          className={`grid size-10 place-items-center rounded-xl border transition ${
            value === name ? "border-coral bg-coral/10 text-coral" : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400"
          }`}
        >
          <BrandIcon name={name} size={20} />
        </button>
      ))}
    </div>
  );
}

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={value} aria-label={label} onClick={() => onChange(!value)} className={`relative h-6 w-11 shrink-0 rounded-full transition ${value ? "bg-brand-green" : "bg-zinc-300"}`}>
      <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${value ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}
export { Toggle };

function move<T>(arr: T[], from: number, to: number) {
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function ItemControls({ index, count, onMove, onDuplicate, onRemove }: { index: number; count: number; onMove: (to: number) => void; onDuplicate?: () => void; onRemove: () => void }) {
  const btn = "grid size-8 place-items-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-charcoal disabled:opacity-30";
  return (
    <div className="flex items-center gap-0.5">
      <button type="button" className={btn} disabled={index === 0} onClick={() => onMove(index - 1)} aria-label="Move up">
        <ArrowUp size={16} />
      </button>
      <button type="button" className={btn} disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label="Move down">
        <ArrowDown size={16} />
      </button>
      {onDuplicate ? (
        <button type="button" className={btn} onClick={onDuplicate} aria-label="Duplicate">
          <Copy size={16} />
        </button>
      ) : null}
      <button type="button" className={`${btn} hover:!bg-coral/10 hover:!text-coral`} onClick={onRemove} aria-label="Remove">
        <Trash size={16} />
      </button>
    </div>
  );
}

function StringList({ value, onChange, itemLabel, multiline }: { value: string[]; onChange: (v: string[]) => void; itemLabel: string; multiline?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {value.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <span className="mt-2.5 w-6 shrink-0 text-right font-mono text-xs text-zinc-400">{i + 1}</span>
          <div className="flex-1">
            {multiline ? (
              <TextArea value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} rows={4} />
            ) : (
              <TextInput value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
            )}
          </div>
          <ItemControls index={i} count={value.length} onMove={(to) => onChange(move(value, i, to))} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, ""])} className="inline-flex w-fit items-center gap-1.5 rounded-full border border-dashed border-zinc-300 px-3.5 py-1.5 text-sm font-semibold text-zinc-600 hover:border-coral hover:text-coral">
        <Plus size={14} weight="bold" /> Add {itemLabel.toLowerCase()}
      </button>
    </div>
  );
}

function ListEditor({ field, value, onChange }: { field: Extract<Field, { kind: "list" }>; value: Obj[]; onChange: (v: Obj[]) => void }) {
  const [openIndex, setOpenIndex] = useState<number | null>(value.length ? 0 : null);
  const selfImage = field.fields.length === 1 && field.fields[0].key === "__self";

  return (
    <div className="flex flex-col gap-2">
      {value.map((item, i) => {
        const title = (field.titleKey && String(item[field.titleKey] ?? "")) || `${field.itemLabel} ${i + 1}`;
        const open = openIndex === i;
        return (
          <div key={i} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            <div className="flex items-center gap-2 pl-2 pr-1.5">
              <button type="button" onClick={() => setOpenIndex(open ? null : i)} aria-expanded={open} className="flex flex-1 items-center gap-2 py-3 text-left">
                <CaretDown size={16} className={`shrink-0 text-zinc-400 transition-transform ${open ? "" : "-rotate-90"}`} />
                {selfImage && typeof item.src === "string" && item.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.src} alt="" className="size-8 rounded-md object-cover" />
                ) : null}
                <span className="truncate text-sm font-semibold text-charcoal">{title}</span>
              </button>
              <ItemControls
                index={i}
                count={value.length}
                onMove={(to) => {
                  onChange(move(value, i, to));
                  setOpenIndex(to);
                }}
                onDuplicate={() => {
                  const next = [...value];
                  next.splice(i + 1, 0, structuredClone(item));
                  onChange(next);
                }}
                onRemove={() => {
                  if (window.confirm(`Remove "${title}"? You can still discard changes before publishing.`)) {
                    onChange(value.filter((_, j) => j !== i));
                    setOpenIndex(null);
                  }
                }}
              />
            </div>
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                  <div className="border-t border-zinc-100 p-4">
                    {selfImage ? (
                      <ImageInput value={item as { src: string; alt: string }} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
                    ) : (
                      <FieldsEditor fields={field.fields} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
                    )}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
      {!value.length ? <p className="rounded-2xl border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500">Nothing here yet. Add the first {field.itemLabel.toLowerCase()} below.</p> : null}
      <button
        type="button"
        onClick={() => {
          onChange([...value, field.newItem()]);
          setOpenIndex(value.length);
        }}
        className="inline-flex w-fit items-center gap-1.5 rounded-full border border-dashed border-zinc-300 px-3.5 py-1.5 text-sm font-semibold text-zinc-600 hover:border-coral hover:text-coral"
      >
        <Plus size={14} weight="bold" /> Add {field.itemLabel.toLowerCase()}
      </button>
    </div>
  );
}

/** Renders an editing form for `value` from a list of field definitions. */
export function FieldsEditor({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  const set = (key: string, v: unknown) => onChange({ ...value, [key]: v });
  return (
    <div className="flex flex-col gap-6">
      {fields.map((field) => (
        <FieldRow key={field.key} field={field} value={value[field.key]} onChange={(v) => set(field.key, v)} />
      ))}
    </div>
  );
}

function FieldRow({ field, value, onChange }: { field: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = useId();
  switch (field.kind) {
    case "text":
      return (
        <FieldShell label={field.label} help={field.help} htmlFor={id}>
          <TextInput id={id} value={String(value ?? "")} onChange={onChange} mono={field.mono} placeholder={field.placeholder} />
        </FieldShell>
      );
    case "textarea":
      return (
        <FieldShell label={field.label} help={field.help} htmlFor={id}>
          <TextArea id={id} value={String(value ?? "")} onChange={onChange} rows={field.rows} />
        </FieldShell>
      );
    case "image":
      return (
        <FieldShell label={field.label} help={field.help}>
          <ImageInput value={(value as { src: string; alt: string }) ?? { src: "", alt: "" }} onChange={onChange} />
        </FieldShell>
      );
    case "imageUrl":
      return (
        <FieldShell label={field.label} help={field.help}>
          <ImageInput value={{ src: String(value ?? ""), alt: "" }} onChange={(v) => onChange(v.src)} withAlt={false} />
        </FieldShell>
      );
    case "link":
      return (
        <FieldShell label={field.label} help={field.help}>
          <LinkInput value={(value as { label: string; href: string }) ?? { label: "", href: "" }} onChange={onChange} />
        </FieldShell>
      );
    case "toggle":
      return (
        <div className="flex items-center justify-between gap-4">
          <FieldShell label={field.label} help={field.help}>
            <span />
          </FieldShell>
          <Toggle value={Boolean(value)} onChange={onChange} label={field.label} />
        </div>
      );
    case "select":
      return (
        <FieldShell label={field.label} help={field.help} htmlFor={id}>
          <select id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} className={inputClass}>
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </FieldShell>
      );
    case "icon":
      return (
        <FieldShell label={field.label}>
          <IconInput value={String(value ?? "")} onChange={onChange} />
        </FieldShell>
      );
    case "stringList":
      return (
        <FieldShell label={field.label} help={field.help}>
          <StringList value={(value as string[]) ?? []} onChange={onChange} itemLabel={field.itemLabel} multiline={field.multiline} />
        </FieldShell>
      );
    case "list":
      return (
        <FieldShell label={field.label} help={field.help}>
          <ListEditor field={field} value={(value as Obj[]) ?? []} onChange={onChange} />
        </FieldShell>
      );
    case "group":
      return (
        <fieldset className="rounded-2xl border border-zinc-200 p-4 sm:p-5">
          <legend className="px-1.5 text-sm font-semibold text-charcoal">{field.label}</legend>
          {field.help ? <p className="mb-4 text-[13px] text-zinc-500">{field.help}</p> : null}
          <FieldsEditor fields={field.fields} value={(value as Obj) ?? {}} onChange={onChange} />
        </fieldset>
      );
  }
}
