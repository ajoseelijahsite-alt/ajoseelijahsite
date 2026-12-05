import { assertSameOrigin, handle, HttpError, json, rateLimit, readJson } from "@/lib/http";
import { createLead, LeadInputSchema } from "@/lib/leads";
import { StorageNotConfiguredError } from "@/lib/storage/kv";

export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  await rateLimit("contact", req, 8, 60 * 60);
  const body = (await readJson(req, 16 * 1024)) as Record<string, unknown>;
  // Honeypot: real visitors never see or fill the "company" field.
  if (typeof body?.company === "string" && body.company.trim() !== "") return json({ ok: true });
  const parsed = LeadInputSchema.safeParse(body);
  if (!parsed.success) throw new HttpError(422, parsed.error.issues[0]?.message ?? "Please check the form.");
  try {
    await createLead(parsed.data);
  } catch (error) {
    if (error instanceof StorageNotConfiguredError) {
      throw new HttpError(503, "The form is unavailable right now. Please call or email us directly.");
    }
    throw error;
  }
  return json({ ok: true });
});
