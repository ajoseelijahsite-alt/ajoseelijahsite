import { z } from "zod";
import { handle, HttpError, json, readJson, requireAdmin } from "@/lib/http";
import { deleteMedia, listMedia, MAX_UPLOAD_BYTES, uploadMedia } from "@/lib/storage/media";

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  return json({ items: await listMedia() });
});

export const POST = handle(async (req: Request) => {
  await requireAdmin(req);
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_UPLOAD_BYTES + 64 * 1024) throw new HttpError(413, "Images must be 8 MB or smaller.");
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new HttpError(400, "No image was attached.");
  try {
    return json({ item: await uploadMedia(file) });
  } catch (error) {
    throw new HttpError(400, error instanceof Error ? error.message : "Upload failed.");
  }
});

const DeleteBody = z.object({ url: z.string().max(1000) });

export const DELETE = handle(async (req: Request) => {
  await requireAdmin(req);
  const { url } = DeleteBody.parse(await readJson(req, 4096));
  try {
    await deleteMedia(url);
  } catch (error) {
    throw new HttpError(400, error instanceof Error ? error.message : "Delete failed.");
  }
  return json({ ok: true });
});
