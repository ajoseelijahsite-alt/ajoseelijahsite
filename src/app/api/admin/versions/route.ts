import { z } from "zod";
import { listVersions, restoreVersion } from "@/lib/content/store";
import { handle, HttpError, json, readJson, requireAdmin } from "@/lib/http";

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  const versions = (await listVersions()).map(({ content: _content, ...meta }) => meta);
  return json({ versions });
});

const Body = z.object({ id: z.string().max(40) });

export const POST = handle(async (req: Request) => {
  const user = await requireAdmin(req);
  const { id } = Body.parse(await readJson(req, 2048));
  const content = await restoreVersion(id, user.email);
  if (!content) throw new HttpError(404, "That version no longer exists.");
  return json({ content });
});
