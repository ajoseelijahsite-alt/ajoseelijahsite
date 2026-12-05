"use client";

import { CloudArrowUp, MagnifyingGlass, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/lib/storage/media";
import { api, useAdmin } from "./AdminProvider";

export function useMediaLibrary() {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      const res = await api<{ items: MediaItem[]; warning: string | null }>("/api/admin/media");
      setItems(res.items);
      setWarning(res.warning);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load images.");
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  return { items, error, warning, reload, setItems };
}

export async function uploadImage(file: File): Promise<MediaItem> {
  const form = new FormData();
  form.append("file", file);
  return (await api<{ item: MediaItem }>("/api/admin/media", { method: "POST", body: form })).item;
}

export function UploadButton({ onUploaded, label = "Upload image" }: { onUploaded: (item: MediaItem) => void; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useAdmin();
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          try {
            onUploaded(await uploadImage(file));
            toast("success", "Image uploaded.");
          } catch (err) {
            toast("error", err instanceof Error ? err.message : "Upload failed.");
          } finally {
            setBusy(false);
          }
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
      >
        <CloudArrowUp size={18} weight="bold" />
        {busy ? "Uploading..." : label}
      </button>
    </>
  );
}

export function MediaPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (url: string) => void }) {
  return <AnimatePresence>{open ? <PickerDialog onClose={onClose} onPick={onPick} /> : null}</AnimatePresence>;
}

/** Only mounted while open, so the media list is fetched when it is actually needed. */
function PickerDialog({ onClose, onPick }: { onClose: () => void; onPick: (url: string) => void }) {
  const { items, error, warning, setItems } = useMediaLibrary();
  const [query, setQuery] = useState("");
  const filtered = (items ?? []).filter((i) => i.name.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Choose an image"
            initial={{ y: 24, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 24, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 p-4 sm:p-5">
              <h2 className="mr-auto text-lg font-semibold text-charcoal">Choose an image</h2>
              <label className="relative">
                <span className="sr-only">Search images</span>
                <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  className="w-44 rounded-full border border-zinc-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-coral"
                />
              </label>
              <UploadButton
                onUploaded={(item) => {
                  setItems((list) => [item, ...(list ?? [])]);
                  onPick(item.url);
                }}
              />
              <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-zinc-100">
                <X size={18} />
              </button>
            </div>
            <div className="overflow-y-auto p-4 sm:p-5">
              {error ? <p className="text-sm text-coral">{error}</p> : null}
              {warning ? <p className="mb-4 rounded-xl bg-brand-yellow/15 px-3 py-2 text-sm text-charcoal">{warning}</p> : null}
              {!items && !error ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className="aspect-square animate-pulse rounded-2xl bg-zinc-100" />
                  ))}
                </div>
              ) : null}
              {items && !filtered.length ? <p className="py-10 text-center text-sm text-zinc-500">No images match.</p> : null}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {filtered.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => onPick(item.url)}
                    className="group overflow-hidden rounded-2xl border border-zinc-200 text-left transition hover:border-coral hover:shadow-md"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.url} alt="" loading="lazy" className="aspect-square w-full bg-zinc-50 object-cover transition group-hover:scale-[1.03]" />
                    <span className="block truncate px-3 py-2 text-xs text-zinc-600">{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
  );
}
