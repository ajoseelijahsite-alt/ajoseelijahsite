import { cookies } from "next/headers";
import { ZodError } from "zod";
import { SESSION_COOKIE, verifySession, type Session } from "@/lib/auth/session";
import { stillValid } from "@/lib/auth/users";
import { kv, StorageNotConfiguredError } from "@/lib/storage/kv";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function json(data: unknown, init?: number | ResponseInit) {
  const options = typeof init === "number" ? { status: init } : init;
  return Response.json(data, { ...options, headers: { "Cache-Control": "no-store", ...options?.headers } });
}

/** Wrap a route handler so thrown errors become clean JSON responses. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status);
      if (error instanceof StorageNotConfiguredError) return json({ error: error.message }, 503);
      if (error instanceof ZodError) {
        const first = error.issues[0];
        const where = first?.path?.length ? ` (${first.path.join(" > ")})` : "";
        return json({ error: `Some content is not valid${where}: ${first?.message ?? "check the fields"}` }, 422);
      }
      console.error(error);
      return json({ error: "Something went wrong. Please try again." }, 500);
    }
  };
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return (forwarded?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

/** Blocks cross-site form posts against cookie-authenticated endpoints. */
export function assertSameOrigin(req: Request) {
  if (req.method === "GET" || req.method === "HEAD") return;
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) throw new HttpError(403, "Missing origin.");
  if (new URL(origin).host !== host) throw new HttpError(403, "Cross-site request blocked.");
}

export async function requireAdmin(req: Request, role?: "owner"): Promise<Session> {
  assertSameOrigin(req);
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session || !(await stillValid(session))) throw new HttpError(401, "Please log in again.");
  if (role === "owner" && session.role !== "owner") throw new HttpError(403, "Only the owner can do that.");
  return session;
}

/** Blocks once `max` failures were recorded for this visitor; record them with `recordFailure`. */
export async function failureLimit(bucket: string, req: Request, max: number) {
  if ((await kv().hits(`rl:${bucket}:${clientIp(req)}`)) >= max) {
    throw new HttpError(429, "Too many failed attempts. Please wait 15 minutes and try again.");
  }
}

export async function recordFailure(bucket: string, req: Request, windowSeconds: number) {
  await kv().hit(`rl:${bucket}:${clientIp(req)}`, windowSeconds);
}

export async function rateLimit(bucket: string, req: Request, max: number, windowSeconds: number) {
  const hits = await kv().hit(`rl:${bucket}:${clientIp(req)}`, windowSeconds);
  if (hits > max) throw new HttpError(429, "Too many attempts. Please wait a few minutes and try again.");
}

export async function readJson(req: Request, maxBytes = 512 * 1024): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "Request too large.");
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError(400, "Invalid request body.");
  }
}
