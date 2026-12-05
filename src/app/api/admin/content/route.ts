import { z } from "zod";
import { defaultContent } from "@/lib/content/defaults";
import { readContentUncached, saveContent } from "@/lib/content/store";
import { handle, json, readJson, requireAdmin } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  return json({ content: await readContentUncached(), defaults: defaultContent });
});

const Body = z.object({ content: z.unknown(), note: z.string().max(200).optional() });

export const PUT = handle(async (req: Request) => {
  const user = await requireAdmin(req);
  const { content, note } = Body.parse(await readJson(req, 1024 * 1024));
  const saved = await saveContent(content, user.email, note || "Saved from admin");
  return json({ content: saved });
});
