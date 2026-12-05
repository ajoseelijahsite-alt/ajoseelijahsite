import { z } from "zod";
import { createAdmin, listAdmins, removeAdmin, setPassword } from "@/lib/auth/users";
import { handle, HttpError, json, readJson, requireAdmin } from "@/lib/http";

const password = z.string().min(10, "Passwords need at least 10 characters.").max(200);

export const GET = handle(async (req: Request) => {
  await requireAdmin(req);
  return json({ users: await listAdmins() });
});

const Create = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(160),
  name: z.string().trim().min(1, "Enter a name.").max(80),
  role: z.enum(["owner", "editor"]),
  password,
});

export const POST = handle(async (req: Request) => {
  const user = await requireAdmin(req, "owner");
  try {
    await createAdmin(Create.parse(await readJson(req, 4096)), user.email);
  } catch (error) {
    if (error instanceof z.ZodError) throw error;
    throw new HttpError(400, error instanceof Error ? error.message : "Could not add that admin.");
  }
  return json({ users: await listAdmins() });
});

const Remove = z.object({ email: z.string().max(160) });

export const DELETE = handle(async (req: Request) => {
  const user = await requireAdmin(req, "owner");
  const { email } = Remove.parse(await readJson(req, 2048));
  if (email.trim().toLowerCase() === user.email) throw new HttpError(400, "You cannot remove your own account.");
  try {
    await removeAdmin(email);
  } catch (error) {
    throw new HttpError(400, error instanceof Error ? error.message : "Could not remove that admin.");
  }
  return json({ users: await listAdmins() });
});

const ChangePassword = z.object({ email: z.string().max(160).optional(), password });

/** Admins can change their own password; the owner can reset anyone's. */
export const PATCH = handle(async (req: Request) => {
  const user = await requireAdmin(req);
  const body = ChangePassword.parse(await readJson(req, 4096));
  const target = body.email?.trim().toLowerCase() || user.email;
  if (target !== user.email && user.role !== "owner") throw new HttpError(403, "Only the owner can reset other passwords.");
  try {
    await setPassword(target, body.password);
  } catch (error) {
    throw new HttpError(400, error instanceof Error ? error.message : "Could not change the password.");
  }
  return json({ ok: true });
});
