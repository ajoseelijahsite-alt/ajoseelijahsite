"use client";

import { ClockCounterClockwise } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { api, useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader } from "@/components/admin/AdminShell";
import type { SiteContent } from "@/lib/content/schema";

type Version = { id: string; savedAt: string; savedBy: string; note: string };

export default function History() {
  const { toast, replaceSaved, dirty, defaults, setDraft } = useAdmin();
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () =>
    api<{ versions: Version[] }>("/api/admin/versions")
      .then((r) => setVersions(r.versions))
      .catch(() => setVersions([]));

  useEffect(() => {
    load();
  }, []);

  async function restore(v: Version) {
    if (dirty && !window.confirm("You have unpublished changes that will be lost. Continue?")) return;
    if (!window.confirm("Restore this version? It will go live immediately. The current version stays in this list.")) return;
    setBusy(v.id);
    try {
      const r = await api<{ content: SiteContent }>("/api/admin/versions", { method: "POST", json: { id: v.id } });
      replaceSaved(r.content);
      toast("success", "Version restored and published.");
      load();
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not restore.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader
        title="History"
        description="Every publish is saved here (the last 20). Restore any earlier version if something goes wrong."
        actions={
          defaults ? (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Load the original built-in content into the editor? Nothing changes on the live site until you press Publish.")) {
                  setDraft(() => ({ ...defaults }));
                }
              }}
              className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-charcoal hover:border-zinc-400"
            >
              Load original content
            </button>
          ) : null
        }
      />
      {!versions ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-zinc-200/70" />
          ))}
        </div>
      ) : !versions.length ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <ClockCounterClockwise size={36} className="mx-auto text-zinc-300" />
          <p className="mt-3 font-semibold text-charcoal">Nothing published yet</p>
          <p className="mt-1 text-sm text-zinc-500">Each time you publish, a restore point appears here.</p>
        </div>
      ) : (
        <ol className="flex flex-col gap-2">
          {versions.map((v, i) => (
            <li key={v.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-4">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-charcoal">
                  {new Date(v.savedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                  {i === 0 ? <span className="ml-2 rounded-md bg-brand-green/10 px-1.5 py-0.5 text-xs font-semibold text-brand-green">Live</span> : null}
                </span>
                <span className="block text-sm text-zinc-500">
                  {v.note} by {v.savedBy}
                </span>
              </span>
              {i > 0 ? (
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => restore(v)}
                  className="rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-charcoal hover:border-coral hover:text-coral disabled:opacity-50"
                >
                  {busy === v.id ? "Restoring..." : "Restore"}
                </button>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
