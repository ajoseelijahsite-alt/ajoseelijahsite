import { z } from "zod";
import { handle, json, readJson, requireAdmin } from "@/lib/http";
import { deleteLead, listLeads, setLeadRead } from "@/lib/leads";

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  return json({ leads: await listLeads() });
});

const Patch = z.object({ id: z.string().max(40), read: z.boolean() });

export const PATCH = handle(async (req: Request) => {
  await requireAdmin(req);
  const { id, read } = Patch.parse(await readJson(req, 2048));
  await setLeadRead(id, read);
  return json({ ok: true });
});

const Delete = z.object({ id: z.string().max(40) });

export const DELETE = handle(async (req: Request) => {
  await requireAdmin(req);
  const { id } = Delete.parse(await readJson(req, 2048));
  await deleteLead(id);
  return json({ ok: true });
});
