import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth/session";
import { assertSameOrigin, handle, json } from "@/lib/http";

export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  (await cookies()).delete(SESSION_COOKIE);
  return json({ ok: true });
});
