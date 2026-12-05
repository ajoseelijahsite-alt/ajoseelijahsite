"use client";

import { Check, Copy, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { api, useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader } from "@/components/admin/AdminShell";
import { UploadButton, useMediaLibrary } from "@/components/admin/MediaPicker";

function formatSize(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export default function MediaPage() {
  const { items, error, warning, setItems } = useMediaLibrary();
  const { toast, media } = useAdmin();
  const [copied, setCopied] = useState<string | null>(null);

  async function remove(url: string) {
    if (!window.confirm("Delete this image permanently? Any section still using it will show an empty space.")) return;
    try {
      await api("/api/admin/media", { method: "DELETE", json: { url } });
      setItems((list) => (list ?? []).filter((i) => i.url !== url));
      toast("success", "Image deleted.");
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not delete.");
    }
  }

  return (
    <>
      <PageHeader
        title="Media library"
        description="Upload images here or straight from any image field. JPG, PNG, WebP, AVIF or GIF, up to 8 MB."
        actions={<UploadButton onUploaded={(item) => setItems((list) => [item, ...(list ?? [])])} />}
      />
      {media === "unconfigured" ? (
        <p className="mb-6 rounded-2xl border border-brand-yellow/50 bg-brand-yellow/10 p-4 text-sm">
          Uploads need the storage keys (AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY) in the Vercel environment variables. Built-in images below can still be used.
        </p>
      ) : null}
      {error ? <p className="text-coral">{error}</p> : null}
      {warning ? <p className="mb-6 rounded-2xl border border-brand-yellow/50 bg-brand-yellow/10 p-4 text-sm">{warning}</p> : null}
      {!items && !error ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-2xl bg-zinc-200/70" />
          ))}
        </div>
      ) : null}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {(items ?? []).map((item) => (
          <figure key={item.url} className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt="" loading="lazy" className="aspect-square w-full bg-zinc-50 object-cover" />
            <figcaption className="flex items-center gap-1 p-2.5">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-charcoal">{item.name}</span>
                <span className="block text-[11px] text-zinc-500">
                  {formatSize(item.size)} {item.source === "builtin" ? "· built in" : ""}
                </span>
              </span>
              <button
                type="button"
                aria-label="Copy image address"
                title="Copy image address"
                onClick={async () => {
                  await navigator.clipboard.writeText(item.url);
                  setCopied(item.url);
                  setTimeout(() => setCopied(null), 1500);
                }}
                className="grid size-8 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-charcoal"
              >
                {copied === item.url ? <Check size={16} className="text-brand-green" /> : <Copy size={16} />}
              </button>
              {item.source === "upload" ? (
                <button type="button" aria-label="Delete image" title="Delete image" onClick={() => remove(item.url)} className="grid size-8 place-items-center rounded-lg text-zinc-500 hover:bg-coral/10 hover:text-coral">
                  <Trash size={16} />
                </button>
              ) : null}
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
