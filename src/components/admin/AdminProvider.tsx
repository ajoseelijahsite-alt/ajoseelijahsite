"use client";

import { CheckCircle, WarningCircle, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { SiteContent } from "@/lib/content/schema";

export type AdminUser = { email: string; name: string; role: "owner" | "editor" };
type Toast = { id: number; kind: "success" | "error"; message: string };

type Ctx = {
  user: AdminUser | null;
  storage: "postgres" | "redis" | "local" | "unconfigured" | null;
  media: "s3" | "blob" | "local" | "unconfigured" | null;
  draft: SiteContent | null;
  defaults: SiteContent | null;
  dirty: boolean;
  saving: boolean;
  loadError: string | null;
  setDraft: (updater: (c: SiteContent) => SiteContent) => void;
  save: (note?: string) => Promise<boolean>;
  discard: () => void;
  replaceSaved: (content: SiteContent) => void;
  toast: (kind: Toast["kind"], message: string) => void;
};

const AdminContext = createContext<Ctx | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}

/** fetch wrapper for the admin API: JSON in/out, clear error messages, login redirect on 401. */
export async function api<T>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const res = await fetch(url, {
    ...rest,
    headers: json !== undefined ? { "Content-Type": "application/json", ...rest.headers } : rest.headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    cache: "no-store",
  });
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (res.status === 401) {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
  }
  if (!res.ok) throw new Error(body.error ?? `Request failed (${res.status})`);
  return body;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [storage, setStorage] = useState<Ctx["storage"]>(null);
  const [media, setMedia] = useState<Ctx["media"]>(null);
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [draft, setDraftState] = useState<SiteContent | null>(null);
  const [defaults, setDefaults] = useState<SiteContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  const toast = useCallback((kind: Toast["kind"], message: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, kind, message }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 9000 : 4000);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const me = await api<{ user: AdminUser; storage: Ctx["storage"]; media: Ctx["media"] }>("/api/admin/me");
        setUser(me.user);
        setStorage(me.storage);
        setMedia(me.media);
        const data = await api<{ content: SiteContent; defaults: SiteContent }>("/api/admin/content");
        setSaved(data.content);
        setDraftState(data.content);
        setDefaults(data.defaults);
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : "Could not load the admin.");
      }
    })();
  }, []);

  const dirty = useMemo(() => Boolean(draft && saved && JSON.stringify(draft) !== JSON.stringify(saved)), [draft, saved]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setDraft = useCallback((updater: (c: SiteContent) => SiteContent) => {
    setDraftState((c) => (c ? updater(c) : c));
  }, []);

  const save = useCallback(
    async (note?: string) => {
      if (!draft) return false;
      setSaving(true);
      try {
        const res = await api<{ content: SiteContent }>("/api/admin/content", { method: "PUT", json: { content: draft, note } });
        setSaved(res.content);
        setDraftState(res.content);
        toast("success", "Published. The live site is updated.");
        return true;
      } catch (error) {
        toast("error", error instanceof Error ? error.message : "Could not save.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [draft, toast],
  );

  const discard = useCallback(() => setDraftState(saved), [saved]);
  const replaceSaved = useCallback((content: SiteContent) => {
    setSaved(content);
    setDraftState(content);
  }, []);

  const value: Ctx = { user, storage, media, draft, defaults, dirty, saving, loadError, setDraft, save, discard, replaceSaved, toast };

  return (
    <AdminContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[80] flex w-[min(92vw,380px)] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              role={t.kind === "error" ? "alert" : "status"}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg ${
                t.kind === "error" ? "border-coral/30 bg-white text-charcoal" : "border-brand-green/30 bg-white text-charcoal"
              }`}
            >
              {t.kind === "error" ? (
                <WarningCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-coral" />
              ) : (
                <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-brand-green" />
              )}
              <p className="flex-1 leading-snug">{t.message}</p>
              <button type="button" aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>
                <X size={16} className="text-zinc-400" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </AdminContext.Provider>
  );
}
