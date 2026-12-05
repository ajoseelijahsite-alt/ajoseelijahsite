import { handle, json, requireAdmin } from "@/lib/http";
import { mediaMode } from "@/lib/storage/media";
import { storageMode } from "@/lib/storage/kv";

export const GET = handle(async (req: Request) => {
  const user = await requireAdmin(req);
  return json({ user, storage: storageMode(), media: mediaMode() });
});
