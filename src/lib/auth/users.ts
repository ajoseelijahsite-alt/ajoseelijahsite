import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { kv } from "@/lib/storage/kv";
import type { Role, Session } from "./session";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const ADMINS_KEY = "site:admins";

export type AdminUser = {
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
  createdBy: string;
};

export type PublicAdminUser = Omit<AdminUser, "passwordHash"> & { fromEnvironment?: boolean };

const normalise = (email: string) => email.trim().toLowerCase();

export function ownerEmail(): string | null {
  return process.env.ADMIN_EMAIL ? normalise(process.env.ADMIN_EMAIL) : null;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

async function checkHash(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

function sameSecret(a: string, b: string) {
  // Hash both so the comparison is constant-time regardless of length.
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

export async function authenticate(emailInput: string, password: string): Promise<Session | null> {
  const email = normalise(emailInput);
  const owner = ownerEmail();
  const ownerPassword = process.env.ADMIN_PASSWORD;

  if (owner && ownerPassword && email === owner) {
    return sameSecret(password, ownerPassword) ? { email, name: "Owner", role: "owner" } : null;
  }
  const user = await kv().hget<AdminUser>(ADMINS_KEY, email);
  if (!user) {
    // Spend comparable time so unknown emails are not distinguishable by timing.
    await hashPassword(password);
    return null;
  }
  return (await checkHash(password, user.passwordHash)) ? { email, name: user.name, role: user.role } : null;
}

/** Confirms a session still belongs to an existing account (removed admins lose access immediately). */
export async function stillValid(session: Session): Promise<boolean> {
  if (session.email === ownerEmail()) return true;
  return Boolean(await kv().hget<AdminUser>(ADMINS_KEY, session.email));
}

export async function listAdmins(): Promise<PublicAdminUser[]> {
  const stored = Object.values(await kv().hgetall<AdminUser>(ADMINS_KEY)).map(({ passwordHash: _omit, ...u }) => u);
  const owner = ownerEmail();
  const envOwner: PublicAdminUser[] = owner
    ? [{ email: owner, name: "Owner", role: "owner", createdAt: "", createdBy: "environment", fromEnvironment: true }]
    : [];
  return [...envOwner, ...stored.sort((a, b) => a.createdAt.localeCompare(b.createdAt))];
}

export async function createAdmin(input: { email: string; name: string; role: Role; password: string }, by: string) {
  const email = normalise(input.email);
  if (email === ownerEmail()) throw new Error("That email is already the owner account.");
  if (await kv().hget<AdminUser>(ADMINS_KEY, email)) throw new Error("An admin with that email already exists.");
  const user: AdminUser = {
    email,
    name: input.name.trim(),
    role: input.role,
    passwordHash: await hashPassword(input.password),
    createdAt: new Date().toISOString(),
    createdBy: by,
  };
  await kv().hset(ADMINS_KEY, email, user);
}

export async function removeAdmin(emailInput: string) {
  const email = normalise(emailInput);
  if (email === ownerEmail()) throw new Error("The owner account is set in the hosting environment and cannot be removed here.");
  await kv().hdel(ADMINS_KEY, email);
}

export async function setPassword(emailInput: string, password: string) {
  const email = normalise(emailInput);
  if (email === ownerEmail()) {
    throw new Error("The owner password is set in the hosting environment (ADMIN_PASSWORD). Change it there.");
  }
  const user = await kv().hget<AdminUser>(ADMINS_KEY, email);
  if (!user) throw new Error("Account not found.");
  await kv().hset(ADMINS_KEY, email, { ...user, passwordHash: await hashPassword(password) });
}
