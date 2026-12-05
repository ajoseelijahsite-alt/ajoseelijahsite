import { cookies } from "next/headers";
import { z } from "zod";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from "@/lib/auth/session";
import { authenticate } from "@/lib/auth/users";
import { assertSameOrigin, failureLimit, handle, HttpError, json, readJson, recordFailure } from "@/lib/http";

const Body = z.object({ email: z.string().max(160), password: z.string().max(200) });

export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  await failureLimit("login", req, 10);
  const { email, password } = Body.parse(await readJson(req, 4096));
  const session = await authenticate(email, password);
  if (!session) {
    await recordFailure("login", req, 15 * 60);
    throw new HttpError(401, "That email and password do not match an admin account.");
  }
  (await cookies()).set(SESSION_COOKIE, await signSession(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return json({ ok: true, user: session });
});
