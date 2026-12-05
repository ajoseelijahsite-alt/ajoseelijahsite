import { z } from "zod";
import { kv } from "@/lib/storage/kv";

const LEADS_KEY = "site:leads";

export const LeadInputSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(1, "Please enter a message.").max(4000),
  source: z.string().trim().max(80).optional().default("Website contact form"),
});

export type Lead = z.infer<typeof LeadInputSchema> & { id: string; createdAt: string; read: boolean };

export async function createLead(input: z.infer<typeof LeadInputSchema>): Promise<Lead> {
  const lead: Lead = {
    ...input,
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    read: false,
  };
  await kv().hset(LEADS_KEY, lead.id, lead);
  return lead;
}

export async function listLeads(): Promise<Lead[]> {
  const all = Object.values(await kv().hgetall<Lead>(LEADS_KEY));
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function setLeadRead(id: string, read: boolean) {
  const lead = await kv().hget<Lead>(LEADS_KEY, id);
  if (lead) await kv().hset(LEADS_KEY, id, { ...lead, read });
}

export async function deleteLead(id: string) {
  await kv().hdel(LEADS_KEY, id);
}
