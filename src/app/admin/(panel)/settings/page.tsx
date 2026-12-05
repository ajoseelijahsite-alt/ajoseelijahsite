"use client";

import { useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader } from "@/components/admin/AdminShell";
import { GroupedEditor } from "@/components/admin/GroupedEditor";
import { SETTINGS_FIELDS } from "@/components/admin/schema-fields";
import type { Settings } from "@/lib/content/schema";

export default function SettingsEditor() {
  const { draft, setDraft } = useAdmin();
  if (!draft) return null;
  return (
    <>
      <PageHeader title="Site settings" description="Details used across every page: brand, contact, menu, search, footer and ad tracking." />
      <GroupedEditor
        groups={SETTINGS_FIELDS}
        value={draft.settings as unknown as Record<string, unknown>}
        onChange={(v) => setDraft((c) => ({ ...c, settings: v as unknown as Settings }))}
      />
    </>
  );
}
