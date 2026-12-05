"use client";

import { Trash, UserPlus } from "@phosphor-icons/react";
import { useEffect, useState, type FormEvent } from "react";
import { api, useAdmin } from "@/components/admin/AdminProvider";
import { PageHeader, Panel } from "@/components/admin/AdminShell";
import { inputClass } from "@/components/admin/fields";

type Member = { email: string; name: string; role: "owner" | "editor"; createdAt: string; fromEnvironment?: boolean };

export default function Team() {
  const { user, toast } = useAdmin();
  const [members, setMembers] = useState<Member[] | null>(null);
  const isOwner = user?.role === "owner";

  useEffect(() => {
    api<{ users: Member[] }>("/api/admin/users")
      .then((r) => setMembers(r.users))
      .catch(() => setMembers([]));
  }, []);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const r = await api<{ users: Member[] }>("/api/admin/users", { method: "POST", json: data });
      setMembers(r.users);
      form.reset();
      toast("success", "Admin added. Share the email and password with them privately.");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not add admin.");
    }
  }

  async function remove(email: string) {
    if (!window.confirm(`Remove ${email}? They will lose access immediately.`)) return;
    try {
      const r = await api<{ users: Member[] }>("/api/admin/users", { method: "DELETE", json: { email } });
      setMembers(r.users);
      toast("success", "Admin removed.");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not remove admin.");
    }
  }

  async function changePassword(e: FormEvent<HTMLFormElement>, email?: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const password = String(new FormData(form).get("password") ?? "");
    try {
      await api("/api/admin/users", { method: "PATCH", json: { email, password } });
      form.reset();
      toast("success", "Password updated.");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not change the password.");
    }
  }

  return (
    <>
      <PageHeader title="Team" description="People who can log in to this admin. Editors can change content; only the owner manages the team." />
      <div className="flex flex-col gap-5">
        <Panel title="Admins">
          {!members ? (
            <div className="h-24 animate-pulse rounded-2xl bg-zinc-100" />
          ) : (
            <ul className="divide-y divide-zinc-100">
              {members.map((m) => (
                <li key={m.email} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-sm font-bold text-charcoal">{(m.name || m.email).slice(0, 1).toUpperCase()}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-charcoal">
                      {m.name} {m.email === user?.email ? <span className="text-sm font-normal text-zinc-500">(you)</span> : null}
                    </span>
                    <span className="block truncate text-sm text-zinc-500">{m.email}</span>
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${m.role === "owner" ? "bg-coral/10 text-coral" : "bg-zinc-100 text-zinc-600"}`}>{m.role === "owner" ? "Owner" : "Editor"}</span>
                  {isOwner && !m.fromEnvironment && m.email !== user?.email ? (
                    <button type="button" onClick={() => remove(m.email)} aria-label={`Remove ${m.email}`} className="grid size-9 place-items-center rounded-xl text-zinc-500 hover:bg-coral/10 hover:text-coral">
                      <Trash size={16} />
                    </button>
                  ) : null}
                  {isOwner && !m.fromEnvironment && m.email !== user?.email ? (
                    <form onSubmit={(e) => changePassword(e, m.email)} className="flex w-full gap-2 pl-[52px]">
                      <input name="password" type="password" minLength={10} required placeholder="Set a new password for this admin" autoComplete="new-password" className={`${inputClass} py-2 text-sm`} aria-label={`New password for ${m.email}`} />
                      <button type="submit" className="shrink-0 rounded-full border border-zinc-300 px-3.5 text-sm font-semibold hover:border-coral hover:text-coral">
                        Reset
                      </button>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {isOwner ? (
          <Panel title="Add an admin" description="For example, a team member who will manage the site day to day.">
            <form onSubmit={add} className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Name
                <input name="name" required maxLength={80} className={inputClass} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Email
                <input name="email" type="email" required maxLength={160} autoComplete="off" className={inputClass} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Password
                <input name="password" type="password" required minLength={10} autoComplete="new-password" className={inputClass} />
                <span className="text-xs font-normal text-zinc-500">At least 10 characters.</span>
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-semibold">
                Role
                <select name="role" defaultValue="editor" className={inputClass}>
                  <option value="editor">Editor: can edit all content</option>
                  <option value="owner">Owner: can also manage the team</option>
                </select>
              </label>
              <button type="submit" className="inline-flex w-fit items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">
                <UserPlus size={18} /> Add admin
              </button>
            </form>
          </Panel>
        ) : null}

        {user && !members?.find((m) => m.email === user.email)?.fromEnvironment ? (
          <Panel title="Change your password">
            <form onSubmit={(e) => changePassword(e)} className="flex flex-col gap-3 sm:flex-row">
              <input name="password" type="password" required minLength={10} autoComplete="new-password" placeholder="New password (10+ characters)" className={inputClass} aria-label="New password" />
              <button type="submit" className="shrink-0 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-white hover:bg-black">
                Update password
              </button>
            </form>
          </Panel>
        ) : (
          <Panel title="Owner password">
            <p className="text-sm text-zinc-600">
              The owner login is set in the hosting environment (ADMIN_EMAIL and ADMIN_PASSWORD in Vercel). Change it there, then redeploy.
            </p>
          </Panel>
        )}
      </div>
    </>
  );
}
