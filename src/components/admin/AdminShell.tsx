"use client";

import {
  ArrowSquareOut,
  BookOpenText,
  ClockCounterClockwise,
  EnvelopeSimple,
  GearSix,
  House,
  ImagesSquare,
  Package as PackageIcon,
  List,
  SignOut,
  SquaresFour,
  UsersThree,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { api, useAdmin } from "./AdminProvider";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: SquaresFour },
  { href: "/admin/home", label: "Homepage", icon: House },
  { href: "/admin/packages", label: "Packages", icon: PackageIcon },
  { href: "/admin/book", label: "Book page", icon: BookOpenText },
  { href: "/admin/settings", label: "Site settings", icon: GearSix },
  { href: "/admin/media", label: "Media library", icon: ImagesSquare },
  { href: "/admin/enquiries", label: "Enquiries", icon: EnvelopeSimple },
  { href: "/admin/history", label: "History", icon: ClockCounterClockwise },
  { href: "/admin/team", label: "Team", icon: UsersThree },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, dirty, saving, save, discard, loadError, draft, storage } = useAdmin();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);

  async function logout() {
    if (dirty && !window.confirm("You have unpublished changes. Log out anyway?")) return;
    await api("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    window.location.href = "/admin/login";
  }

  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col gap-1 p-4">
      <Link href="/admin" className="mb-6 flex items-center gap-3 px-2 pt-1">
        <Image src="/images/icon1.png" alt="" width={36} height={33} className="h-8 w-auto" />
        <span className="leading-tight">
          <span className="block text-sm font-bold text-charcoal">Ajose Elijah</span>
          <span className="block text-xs text-zinc-500">Website admin</span>
        </span>
      </Link>
      {NAV.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition ${
              active ? "text-charcoal" : "text-zinc-600 hover:bg-zinc-100 hover:text-charcoal"
            }`}
          >
            {active ? <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-zinc-200" /> : null}
            <Icon size={19} weight={active ? "fill" : "regular"} className={`relative ${active ? "text-coral" : ""}`} />
            <span className="relative">{item.label}</span>
          </Link>
        );
      })}
      <div className="mt-auto flex flex-col gap-1 border-t border-zinc-200 pt-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-zinc-600 hover:bg-zinc-100 hover:text-charcoal">
          <ArrowSquareOut size={19} /> View live site
        </a>
        <button type="button" onClick={logout} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-medium text-zinc-600 hover:bg-zinc-100 hover:text-charcoal">
          <SignOut size={19} /> Log out
        </button>
        {user ? (
          <p className="truncate px-3 pt-2 text-xs text-zinc-500" title={user.email}>
            Signed in as {user.email}
          </p>
        ) : null}
      </div>
    </nav>
  );

  return (
    <div className="min-h-[100dvh] bg-zinc-50 text-charcoal">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-zinc-200 bg-zinc-50 lg:block">{sidebar}</aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open admin menu" className="grid size-10 place-items-center rounded-xl hover:bg-zinc-100">
          <List size={22} />
        </button>
        <span className="text-sm font-bold">Website admin</span>
        <span className="size-10" />
      </header>

      <AnimatePresence>
        {menuOpen ? (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-charcoal/40 lg:hidden" onClick={() => setMenuOpen(false)} />
            <motion.aside initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }} className="fixed inset-y-0 left-0 z-50 w-72 bg-zinc-50 shadow-xl lg:hidden">
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close admin menu" className="absolute right-3 top-3 grid size-9 place-items-center rounded-xl hover:bg-zinc-100">
                <X size={18} />
              </button>
              {sidebar}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-5xl px-4 pb-36 pt-6 sm:px-8 sm:pt-10">
          {storage === "unconfigured" ? (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-brand-yellow/50 bg-brand-yellow/10 p-4 text-sm">
              <WarningCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-[#b38900]" />
              <p>
                <strong>Saving is not connected yet.</strong> The site is showing its built-in content. Add DATABASE_URL (Neon
                Postgres) to the Vercel environment variables, then redeploy.
              </p>
            </div>
          ) : null}
          {loadError ? (
            <p className="rounded-2xl border border-coral/30 bg-white p-6 text-coral">{loadError}</p>
          ) : !draft ? (
            <div className="space-y-4">
              <div className="h-9 w-64 animate-pulse rounded-xl bg-zinc-200" />
              <div className="h-40 animate-pulse rounded-3xl bg-zinc-200/70" />
              <div className="h-40 animate-pulse rounded-3xl bg-zinc-200/70" />
            </div>
          ) : (
            children
          )}
        </div>
      </main>

      <AnimatePresence>
        {dirty ? (
          <motion.div
            initial={{ y: 120 }}
            animate={{ y: 0 }}
            exit={{ y: 120 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-5 lg:pl-[17rem]"
          >
            <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 rounded-2xl bg-charcoal px-4 py-3 text-white shadow-2xl sm:px-5">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-yellow opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-brand-yellow" />
              </span>
              <p className="mr-auto text-sm font-medium">You have unpublished changes</p>
              <button type="button" onClick={discard} disabled={saving} className="rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white">
                Discard
              </button>
              <button
                type="button"
                onClick={() => save()}
                disabled={saving}
                className="rounded-full bg-coral px-5 py-2 text-sm font-semibold text-white shadow-glow transition hover:bg-coral-deep disabled:opacity-60"
              >
                {saving ? "Publishing..." : "Publish changes"}
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[1.9rem] font-bold leading-tight tracking-tight text-charcoal">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-[15px] text-zinc-600">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({ title, description, children, actions }: { title?: string; description?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-7">
      {title ? (
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-charcoal">{title}</h2>
            {description ? <p className="mt-0.5 text-sm text-zinc-500">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}
