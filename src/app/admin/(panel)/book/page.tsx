"use client";

import { ArrowSquareOut } from "@phosphor-icons/react";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader } from "@/components/admin/AdminShell";
import { GroupedEditor } from "@/components/admin/GroupedEditor";
import { BOOK_FIELDS } from "@/components/admin/schema-fields";
import type { BookPage } from "@/lib/content/schema";

export default function BookEditor() {
  const { draft, setDraft } = useAdmin();
  if (!draft) return null;
  return (
    <>
      <PageHeader
        title="Book page"
        description="The sales page for The Intelligence of Wealth at /book."
        actions={
          <a href="/book" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-charcoal hover:border-zinc-400">
            <ArrowSquareOut size={16} /> View page
          </a>
        }
      />
      <GroupedEditor
        groups={BOOK_FIELDS}
        value={draft.book as unknown as Record<string, unknown>}
        onChange={(v) => setDraft((c) => ({ ...c, book: v as unknown as BookPage }))}
      />
    </>
  );
}
