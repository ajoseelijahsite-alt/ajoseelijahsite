"use client";

import { ArrowLeft, ArrowSquareOut, ArrowCounterClockwise } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader, Panel } from "@/components/admin/AdminShell";
import { FieldsEditor, Toggle } from "@/components/admin/fields";
import { SECTION_CONFIG } from "@/components/admin/schema-fields";
import type { HomeSection } from "@/lib/content/schema";

export default function SectionEditor() {
  const params = useParams<{ key: string }>();
  const key = decodeURIComponent(params.key);
  const { draft, defaults, setDraft } = useAdmin();
  if (!draft) return null;
  const section = draft.home.sections.find((s) => s.key === key);

  if (!section) {
    return (
      <Panel>
        <p className="text-zinc-600">This section no longer exists.</p>
        <Link href="/admin/home" className="mt-4 inline-block font-semibold text-coral">
          Back to homepage sections
        </Link>
      </Panel>
    );
  }

  const cfg = SECTION_CONFIG[section.type];
  const original = defaults?.home.sections.find((s) => s.key === key && s.type === section.type);
  const update = (next: HomeSection) =>
    setDraft((c) => ({ ...c, home: { ...c.home, sections: c.home.sections.map((s) => (s.key === key ? next : s)) } }));

  return (
    <>
      <Link href="/admin/home" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-500 hover:text-charcoal">
        <ArrowLeft size={16} /> Homepage sections
      </Link>
      <PageHeader
        title={cfg.label}
        description={cfg.description}
        actions={
          <>
            {original ? (
              <button
                type="button"
                onClick={() => window.confirm("Put this section back to its original content?") && update(structuredClone(original))}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-charcoal hover:border-zinc-400"
              >
                <ArrowCounterClockwise size={16} /> Reset to original
              </button>
            ) : null}
            <a
              href={`/${section.anchor ? `#${section.anchor}` : ""}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-charcoal hover:border-zinc-400"
            >
              <ArrowSquareOut size={16} /> View on site
            </a>
          </>
        }
      />
      <div className="flex flex-col gap-5">
        <Panel>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-charcoal">Show this section</p>
              <p className="text-sm text-zinc-500">Hidden sections keep their content and can be shown again any time.</p>
            </div>
            <Toggle value={section.enabled} label="Show this section" onChange={(v) => update({ ...section, enabled: v })} />
          </div>
        </Panel>
        <Panel>
          <FieldsEditor fields={cfg.fields} value={section as unknown as Record<string, unknown>} onChange={(v) => update(v as unknown as HomeSection)} />
        </Panel>
      </div>
    </>
  );
}
