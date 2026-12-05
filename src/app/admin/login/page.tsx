"use client";

import { Eye, EyeSlash, LockKey } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Image from "next/image";
import { useState, type FormEvent } from "react";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error ?? "Could not log in.");
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.href = next && next.startsWith("/admin") ? next : "/admin";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in.");
      setBusy(false);
    }
  }

  const input =
    "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-[15px] text-charcoal outline-none transition focus:border-coral focus:ring-4 focus:ring-coral/10";

  return (
    <main className="relative grid min-h-[100dvh] place-items-center overflow-hidden bg-zinc-50 px-4 py-10">
      <div className="contours absolute inset-0 bg-brand-spectrum opacity-25" />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-white p-7 shadow-2xl sm:p-10"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-brand-spectrum" />
        <Image src="/images/icon2.png" alt="The Ajose Elijah Company" width={160} height={49} className="h-11 w-auto" preload />
        <h1 className="mt-8 text-2xl font-bold text-charcoal">Website admin</h1>
        <p className="mt-1 text-[15px] text-zinc-600">Log in to edit the website.</p>
        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-charcoal">
            Email
            <input name="email" type="email" autoComplete="username" required className={input} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-charcoal">
            Password
            <span className="relative">
              <input name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${input} pr-12`} />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                {show ? <EyeSlash size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          {error ? (
            <p role="alert" className="rounded-xl bg-coral/10 px-4 py-3 text-sm text-coral-deep">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-coral px-6 py-3.5 text-[15px] font-semibold text-white shadow-glow transition hover:bg-coral-deep active:scale-[0.98] disabled:opacity-60"
          >
            <LockKey size={18} weight="bold" />
            {busy ? "Logging in..." : "Log in"}
          </button>
        </form>
        <p className="mt-6 text-center text-[13px] text-zinc-500">Forgot your password? Ask the site owner to reset it from Admin &gt; Team.</p>
      </motion.div>
    </main>
  );
}
