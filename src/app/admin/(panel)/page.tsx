"use client";

import { ArrowRight, BookOpenText, EnvelopeSimple, GearSix, House, ImagesSquare } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader } from "@/components/admin/AdminShell";
import type { Lead } from "@/lib/leads";

export default function Dashboard() {
  const { draft, user, storage } = useAdmin();
  const [leads, setLeads] = useState<Lead[] | null>(null);

  useEffect(() => {
    api<{ leads: Lead[] }>("/api/admin/leads")
      .then((r) => setLeads(r.leads))
      .catch(() => setLeads([]));
  }, []);

  if (!draft) return null;
  const sections = draft.home.sections;
  const unread = leads?.filter((l) => !l.read).length ?? 0;
  const updated = draft.updatedBy === "default" ? "Never (showing built-in content)" : new Date(draft.updatedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

  const cards = [
    { href: "/admin/home", icon: House, title: "Homepage", text: `${sections.filter((s) => s.enabled).length} of ${sections.length} sections showing` },
    { href: "/admin/book", icon: BookOpenText, title: "Book page", text: "Sales page for The Intelligence of Wealth" },
    { href: "/admin/enquiries", icon: EnvelopeSimple, title: "Enquiries", text: leads ? `${unread} unread of ${leads.length}` : "Loading..." },
    { href: "/admin/media", icon: ImagesSquare, title: "Media library", text: "Upload and manage images" },
    { href: "/admin/settings", icon: GearSix, title: "Site settings", text: "Contact details, menu, SEO, ads" },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome${user?.name && user.name !== "Owner" ? `, ${user.name}` : ""}`}
        description="Everything on the website can be edited here. Changes go live as soon as you press Publish."
      />
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        <Stat label="Last published" value={updated} />
        <Stat label="Unread enquiries" value={leads ? String(unread) : "..."} highlight={unread > 0} />
        <Stat label="Storage" value={storage === "postgres" || storage === "redis" ? "Connected" : storage === "local" ? "Local (development)" : "Not connected"} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className="group flex items-center gap-4 rounded-3xl border border-zinc-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-charcoal">
                <Icon size={24} weight="duotone" />
              </span>
              <span className="flex-1">
                <span className="block font-semibold text-charcoal">{c.title}</span>
                <span className="block text-sm text-zinc-500">{c.text}</span>
              </span>
              <ArrowRight size={18} className="text-zinc-400 transition group-hover:translate-x-1 group-hover:text-coral" />
            </Link>
          );
        })}
      </div>
    </>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-5">
      <p className="text-[13px] font-medium text-zinc-500">{label}</p>
      <p className={`mt-1 text-lg font-bold ${highlight ? "text-coral" : "text-charcoal"}`}>{value}</p>
    </div>
  );
}
