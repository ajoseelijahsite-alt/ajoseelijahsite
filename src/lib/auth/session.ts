import { jwtVerify, SignJWT } from "jose";

// Kept free of Node-only imports so the proxy can use it too.

export const SESSION_COOKIE = "ae_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type Role = "owner" | "editor";
export type Session = { email: string; name: string; role: Role };

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or shorter than 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(session: Session): Promise<string> {
  return new SignJWT({ name: session.name, role: session.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.email)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    const role = payload.role === "owner" ? "owner" : "editor";
    if (typeof payload.sub !== "string") return null;
    return { email: payload.sub, name: typeof payload.name === "string" ? payload.name : payload.sub, role };
  } catch {
    return null;
  }
}
