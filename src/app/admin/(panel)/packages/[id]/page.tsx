"use client";

import { ArrowLeft, ArrowSquareOut } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader, Panel } from "@/components/admin/AdminShell";
import { Toggle } from "@/components/admin/fields";
import { GroupedEditor } from "@/components/admin/GroupedEditor";
import { PACKAGE_FIELDS } from "@/components/admin/schema-fields";
import type { Package } from "@/lib/content/schema";

export default function PackageEditor() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const { draft, setDraft } = useAdmin();
  if (!draft) return null;
  const pkg = draft.packages.items.find((p) => p.id === id);

  if (!pkg) {
    return (
      <Panel>
        <p className="text-zinc-600">This package no longer exists.</p>
        <Link href="/admin/packages" className="mt-4 inline-block font-semibold text-coral">
          Back to packages
        </Link>
      </Panel>
    );
  }

  const update = (next: Package) =>
    setDraft((c) => ({ ...c, packages: { ...c.packages, items: c.packages.items.map((p) => (p.id === id ? next : p)) } }));
  const duplicateSlug = draft.packages.items.some((p) => p.id !== id && p.slug === pkg.slug);
  const viewHref = pkg.detailPage ? `/packages/${pkg.slug}` : `/packages#${pkg.slug}`;

  return (
    <>
      <Link href="/admin/packages" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-500 hover:text-charcoal">
        <ArrowLeft size={16} /> Packages
      </Link>
      <PageHeader
        title={pkg.title || "Package"}
        description="Edit the tile, the button and the package's own landing page."
        actions={
          <a href={viewHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-charcoal hover:border-zinc-400">
            <ArrowSquareOut size={16} /> View on site
          </a>
        }
      />
      <div className="mb-5 flex flex-col gap-3">
        <Panel>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-charcoal">Show this package</p>
              <p className="text-sm text-zinc-500">Hidden packages keep their content and their page goes offline until shown again.</p>
            </div>
            <Toggle value={pkg.enabled} label="Show this package" onChange={(v) => update({ ...pkg, enabled: v })} />
          </div>
        </Panel>
        {duplicateSlug ? (
          <p role="alert" className="rounded-2xl border border-coral/30 bg-coral/5 p-4 text-sm text-coral-deep">
            Another package already uses the page address &ldquo;{pkg.slug}&rdquo;. Change one of them before publishing.
          </p>
        ) : null}
      </div>
      <GroupedEditor groups={PACKAGE_FIELDS} value={pkg as unknown as Record<string, unknown>} onChange={(v) => update(v as unknown as Package)} />
    </>
  );
}
