"use client";

import { EnvelopeSimple, Phone, Trash, WhatsappLogo } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { api, useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader } from "@/components/admin/AdminShell";
import type { Lead } from "@/lib/leads";

export default function Enquiries() {
  const { toast } = useAdmin();
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    api<{ leads: Lead[] }>("/api/admin/leads")
      .then((r) => setLeads(r.leads))
      .catch((e) => {
        toast("error", e instanceof Error ? e.message : "Could not load enquiries.");
        setLeads([]);
      });
  }, [toast]);

  async function setRead(id: string, read: boolean) {
    setLeads((l) => (l ?? []).map((x) => (x.id === id ? { ...x, read } : x)));
    await api("/api/admin/leads", { method: "PATCH", json: { id, read } }).catch(() => undefined);
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this enquiry permanently?")) return;
    try {
      await api("/api/admin/leads", { method: "DELETE", json: { id } });
      setLeads((l) => (l ?? []).filter((x) => x.id !== id));
      toast("success", "Enquiry deleted.");
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Could not delete.");
    }
  }

  return (
    <>
      <PageHeader title="Enquiries" description="Messages sent through the contact form on the website, newest first." />
      {!leads ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-zinc-200/70" />
          ))}
        </div>
      ) : !leads.length ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <EnvelopeSimple size={36} className="mx-auto text-zinc-300" />
          <p className="mt-3 font-semibold text-charcoal">No enquiries yet</p>
          <p className="mt-1 text-sm text-zinc-500">When someone sends the contact form, their message appears here.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {leads.map((lead) => {
            const open = openId === lead.id;
            const digits = lead.phone.replace(/\D/g, "");
            return (
              <li key={lead.id} className={`overflow-hidden rounded-2xl border bg-white ${lead.read ? "border-zinc-200" : "border-coral/40 shadow-sm"}`}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => {
                    setOpenId(open ? null : lead.id);
                    if (!lead.read) setRead(lead.id, true);
                  }}
                  className="flex w-full items-center gap-4 p-4 text-left"
                >
                  {!lead.read ? <span className="size-2.5 shrink-0 rounded-full bg-coral" aria-label="Unread" /> : <span className="size-2.5 shrink-0" />}
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-charcoal">{lead.name}</span>
                    <span className="block truncate text-sm text-zinc-500">{lead.message}</span>
                  </span>
                  <span className="shrink-0 text-xs text-zinc-500">{new Date(lead.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                </button>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="border-t border-zinc-100 p-4 pl-10">
                        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-charcoal">{lead.message}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <a href={`mailto:${lead.email}?subject=${encodeURIComponent("Re: your enquiry")}`} className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3.5 py-1.5 text-sm font-semibold hover:border-coral hover:text-coral">
                            <EnvelopeSimple size={16} /> {lead.email}
                          </a>
                          {digits ? (
                            <>
                              <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3.5 py-1.5 text-sm font-semibold hover:border-coral hover:text-coral">
                                <Phone size={16} /> {lead.phone}
                              </a>
                              <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3.5 py-1.5 text-sm font-semibold hover:border-coral hover:text-coral">
                                <WhatsappLogo size={16} /> WhatsApp
                              </a>
                            </>
                          ) : null}
                          <button type="button" onClick={() => setRead(lead.id, !lead.read)} className="rounded-full px-3.5 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100">
                            Mark as {lead.read ? "unread" : "read"}
                          </button>
                          <button type="button" onClick={() => remove(lead.id)} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm text-zinc-600 hover:bg-coral/10 hover:text-coral">
                            <Trash size={16} /> Delete
                          </button>
                        </div>
                        <p className="mt-3 text-xs text-zinc-400">Source: {lead.source}</p>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
