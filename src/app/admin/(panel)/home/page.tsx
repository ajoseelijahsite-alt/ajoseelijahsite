"use client";

import { ArrowDown, ArrowUp, Copy, PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader } from "@/components/admin/AdminShell";
import { Toggle } from "@/components/admin/fields";
import { SECTION_CONFIG } from "@/components/admin/schema-fields";
import type { HomeSection, HomeSectionType } from "@/lib/content/schema";

function summary(s: HomeSection): string {
  switch (s.type) {
    case "hero":
      return s.headline.join(" ");
    case "statement":
      return s.text;
    case "marquee":
      return s.words.join(", ");
    case "stats":
      return s.items.map((i) => i.value).join(", ");
    default:
      return "title" in s ? String(s.title) : "";
  }
}

const uniqueKey = (type: string, taken: Set<string>) => {
  let n = 1;
  while (taken.has(`${type}-${n}`)) n++;
  return `${type}-${n}`;
};

export default function HomeSections() {
  const { draft, setDraft } = useAdmin();
  const [adding, setAdding] = useState(false);
  if (!draft) return null;
  const sections = draft.home.sections;

  const update = (next: HomeSection[]) => setDraft((c) => ({ ...c, home: { ...c.home, sections: next } }));
  const move = (from: number, to: number) => {
    const next = [...sections];
    const [s] = next.splice(from, 1);
    next.splice(to, 0, s);
    update(next);
  };
  const taken = new Set(sections.map((s) => s.key));

  return (
    <>
      <PageHeader
        title="Homepage"
        description="Show, hide, reorder and edit every section of the homepage. Changes stay private until you publish."
        actions={
          <button type="button" onClick={() => setAdding((a) => !a)} className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-sm font-semibold text-white hover:bg-black">
            <Plus size={16} weight="bold" /> Add section
          </button>
        }
      />

      <AnimatePresence>
        {adding ? (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-6 overflow-hidden">
            <div className="grid gap-2 rounded-3xl border border-zinc-200 bg-white p-4 sm:grid-cols-2">
              {(Object.keys(SECTION_CONFIG) as HomeSectionType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    const created = { ...SECTION_CONFIG[type].create(), key: uniqueKey(type, taken) } as HomeSection;
                    update([...sections, created]);
                    setAdding(false);
                  }}
                  className="rounded-2xl border border-zinc-200 p-3 text-left transition hover:border-coral hover:bg-coral/5"
                >
                  <span className="block text-sm font-semibold text-charcoal">{SECTION_CONFIG[type].label}</span>
                  <span className="block text-[13px] leading-snug text-zinc-500">{SECTION_CONFIG[type].description}</span>
                </button>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ol className="flex flex-col gap-2">
        {sections.map((s, i) => {
          const cfg = SECTION_CONFIG[s.type];
          return (
            <motion.li layout key={s.key} className={`flex items-center gap-3 rounded-2xl border bg-white p-3 pr-2 sm:p-4 ${s.enabled ? "border-zinc-200" : "border-dashed border-zinc-300 opacity-60"}`}>
              <span className="w-6 shrink-0 text-center font-mono text-xs text-zinc-400">{i + 1}</span>
              <Link href={`/admin/home/${encodeURIComponent(s.key)}`} className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold text-charcoal">{cfg.label}</span>
                  {s.anchor ? <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-500">#{s.anchor}</span> : null}
                </span>
                <span className="block truncate text-[13px] text-zinc-500">{summary(s)}</span>
              </Link>
              <Toggle value={s.enabled} label={s.enabled ? "Hide section" : "Show section"} onChange={(v) => update(sections.map((x, j) => (j === i ? { ...x, enabled: v } : x)))} />
              <div className="hidden items-center sm:flex">
                <IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>
                  <ArrowUp size={16} />
                </IconBtn>
                <IconBtn label="Move down" disabled={i === sections.length - 1} onClick={() => move(i, i + 1)}>
                  <ArrowDown size={16} />
                </IconBtn>
                <IconBtn
                  label="Duplicate"
                  onClick={() => {
                    const next = [...sections];
                    next.splice(i + 1, 0, { ...structuredClone(s), key: uniqueKey(s.type, taken), anchor: "" });
                    update(next);
                  }}
                >
                  <Copy size={16} />
                </IconBtn>
                <IconBtn
                  label="Delete"
                  danger
                  onClick={() => {
                    if (window.confirm(`Delete the ${cfg.label} section? You can discard changes before publishing, or restore it later from History.`)) {
                      update(sections.filter((_, j) => j !== i));
                    }
                  }}
                >
                  <Trash size={16} />
                </IconBtn>
              </div>
              <Link href={`/admin/home/${encodeURIComponent(s.key)}`} aria-label={`Edit ${cfg.label}`} className="grid size-9 place-items-center rounded-xl bg-zinc-100 text-charcoal transition hover:bg-coral hover:text-white">
                <PencilSimple size={16} />
              </Link>
            </motion.li>
          );
        })}
      </ol>
    </>
  );
}

function IconBtn({ children, label, onClick, disabled, danger }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-9 place-items-center rounded-xl text-zinc-500 transition disabled:opacity-30 ${danger ? "hover:bg-coral/10 hover:text-coral" : "hover:bg-zinc-100 hover:text-charcoal"}`}
    >
      {children}
    </button>
  );
}
