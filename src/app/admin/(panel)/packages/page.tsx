"use client";

import { ArrowDown, ArrowSquareOut, ArrowUp, Copy, PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader, Panel } from "@/components/admin/AdminShell";
import { Toggle } from "@/components/admin/fields";
import { GroupedEditor } from "@/components/admin/GroupedEditor";
import { PACKAGES_PAGE_FIELDS } from "@/components/admin/schema-fields";
import type { Package, PackagesPage } from "@/lib/content/schema";

function uniqueSlug(base: string, taken: Set<string>) {
  const root = base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "package";
  let slug = root;
  let n = 2;
  while (taken.has(slug)) slug = `${root}-${n++}`;
  return slug;
}

const newId = () => `pkg-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

function blankPackage(taken: Set<string>): Package {
  return {
    id: newId(),
    slug: uniqueSlug("new-package", taken),
    enabled: false,
    code: "NEW",
    icon: "sparkle",
    accent: "spectrum",
    badge: "",
    title: "New package",
    subtitle: "",
    summary: "",
    price: "",
    oldPrice: "",
    priceNote: "",
    highlights: [],
    chips: [],
    image: { src: "", alt: "" },
    imageStyle: "photo",
    cta: { label: "Chat on WhatsApp", kind: "whatsapp", href: "", message: "Hello, I'm here for the new package. My name is " },
    detailPage: true,
    moreLink: { label: "", href: "" },
    audience: "",
    tiersTitle: "",
    tiers: [],
    tiersNote: "",
    faqs: [],
    disclaimer: "",
    showUpsells: false,
  };
}

export default function PackagesAdmin() {
  const { draft, setDraft } = useAdmin();
  if (!draft) return null;
  const page = draft.packages;
  const items = page.items;
  const taken = new Set(items.map((p) => p.slug));

  const setItems = (next: Package[]) => setDraft((c) => ({ ...c, packages: { ...c.packages, items: next } }));
  const move = (from: number, to: number) => {
    const next = [...items];
    const [p] = next.splice(from, 1);
    next.splice(to, 0, p);
    setItems(next);
  };

  return (
    <>
      <PageHeader
        title="Packages"
        description="The packages page at /packages. The first package is shown large. Each package can also have its own page for ads."
        actions={
          <>
            <a href="/packages" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-charcoal hover:border-zinc-400">
              <ArrowSquareOut size={16} /> View page
            </a>
            <button
              type="button"
              onClick={() => setItems([...items, blankPackage(taken)])}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-sm font-semibold text-white hover:bg-black"
            >
              <Plus size={16} weight="bold" /> Add package
            </button>
          </>
        }
      />

      <div className="flex flex-col gap-8">
        <Panel title="Packages" description="New packages start hidden. Switch them on when they are ready.">
          {!items.length ? <p className="text-sm text-zinc-500">No packages yet.</p> : null}
          <ol className="flex flex-col gap-2">
            {items.map((p, i) => (
              <motion.li layout key={p.id} className={`flex items-center gap-3 rounded-2xl border bg-white p-3 pr-2 ${p.enabled ? "border-zinc-200" : "border-dashed border-zinc-300 opacity-60"}`}>
                <span className="w-6 shrink-0 text-center font-mono text-xs text-zinc-400">{i + 1}</span>
                {p.image.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image.src} alt="" className="size-11 shrink-0 rounded-xl bg-zinc-100 object-cover object-top" />
                ) : (
                  <span className="grid h-11 min-w-11 shrink-0 place-items-center rounded-xl bg-brand-soft px-1.5 font-mono text-[11px] font-bold">{p.code}</span>
                )}
                <Link href={`/admin/packages/${encodeURIComponent(p.id)}`} className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold text-charcoal">
                    {p.title} {p.price ? <span className="font-normal text-zinc-500">· {p.price}</span> : null}
                  </span>
                  <span className="block truncate font-mono text-[12px] text-zinc-500">{p.detailPage ? `/packages/${p.slug}` : "No own page"}</span>
                </Link>
                <Toggle value={p.enabled} label={p.enabled ? "Hide package" : "Show package"} onChange={(v) => setItems(items.map((x, j) => (j === i ? { ...x, enabled: v } : x)))} />
                <div className="hidden items-center sm:flex">
                  <IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ArrowUp size={16} />
                  </IconBtn>
                  <IconBtn label="Move down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>
                    <ArrowDown size={16} />
                  </IconBtn>
                  <IconBtn
                    label="Duplicate"
                    onClick={() => {
                      const copy = { ...structuredClone(p), id: newId(), slug: uniqueSlug(p.slug, taken), title: `${p.title} (copy)`, enabled: false };
                      const next = [...items];
                      next.splice(i + 1, 0, copy);
                      setItems(next);
                    }}
                  >
                    <Copy size={16} />
                  </IconBtn>
                  <IconBtn
                    label="Delete"
                    danger
                    onClick={() => {
                      if (window.confirm(`Delete "${p.title}"? You can discard changes before publishing, or restore it later from History.`)) {
                        setItems(items.filter((_, j) => j !== i));
                      }
                    }}
                  >
                    <Trash size={16} />
                  </IconBtn>
                </div>
                <Link href={`/admin/packages/${encodeURIComponent(p.id)}`} aria-label={`Edit ${p.title}`} className="grid size-9 place-items-center rounded-xl bg-zinc-100 text-charcoal transition hover:bg-coral hover:text-white">
                  <PencilSimple size={16} />
                </Link>
              </motion.li>
            ))}
          </ol>
        </Panel>

        <GroupedEditor
          groups={PACKAGES_PAGE_FIELDS}
          value={page as unknown as Record<string, unknown>}
          onChange={(v) => setDraft((c) => ({ ...c, packages: v as unknown as PackagesPage }))}
        />
      </div>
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
