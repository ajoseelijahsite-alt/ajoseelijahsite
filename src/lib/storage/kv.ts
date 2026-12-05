import { neon } from "@neondatabase/serverless";
import { Redis } from "@upstash/redis";
import { promises as fs } from "node:fs";
import path from "node:path";

/*
 * Tiny key-value layer, picked from the environment:
 *   postgres     Neon Postgres via DATABASE_URL (production)
 *   redis        Upstash Redis via KV_REST_API_URL / KV_REST_API_TOKEN (alternative)
 *   local        a JSON file in .data/ (local development without a database)
 *   unconfigured deployed with no database: reads fall back to defaults, writes fail
 */

export type StorageMode = "postgres" | "redis" | "local" | "unconfigured";

export class StorageNotConfiguredError extends Error {
  constructor() {
    super(
      "Content storage is not connected. Add DATABASE_URL (Neon Postgres) to the Vercel environment variables, then redeploy.",
    );
    this.name = "StorageNotConfiguredError";
  }
}

function redisEnv() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

export function storageMode(): StorageMode {
  if (process.env.DATABASE_URL) return "postgres";
  if (redisEnv()) return "redis";
  if (process.env.VERCEL) return "unconfigured";
  return "local";
}

export interface KV {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  hget<T>(key: string, field: string): Promise<T | null>;
  hset(key: string, field: string, value: unknown): Promise<void>;
  hdel(key: string, field: string): Promise<void>;
  hgetall<T>(key: string): Promise<Record<string, T>>;
  /** Push to the front of a list and keep only the newest `max` items. */
  pushCapped(key: string, value: unknown, max: number): Promise<void>;
  range<T>(key: string, limit: number): Promise<T[]>;
  /** Increment a counter that expires `ttlSeconds` after its first hit. */
  hit(key: string, ttlSeconds: number): Promise<number>;
  /** Current value of a `hit` counter (0 if missing or expired). */
  hits(key: string): Promise<number>;
}

/*
 * Postgres implementation. Four small tables, created on first use, hold
 * plain values, hashes (field maps), capped lists and expiring counters.
 */
function postgresKV(): KV {
  const sql = neon(process.env.DATABASE_URL!);
  let ready: Promise<unknown> | null = null;
  const ensure = () =>
    (ready ??= sql
      .transaction([
        sql`create table if not exists site_kv (key text primary key, value jsonb not null, updated_at timestamptz not null default now())`,
        sql`create table if not exists site_hash (key text not null, field text not null, value jsonb not null, updated_at timestamptz not null default now(), primary key (key, field))`,
        sql`create table if not exists site_list (id bigserial primary key, key text not null, value jsonb not null, created_at timestamptz not null default now())`,
        sql`create index if not exists site_list_key_id on site_list (key, id desc)`,
        sql`create table if not exists site_counter (key text primary key, n integer not null, expires_at timestamptz not null)`,
      ])
      .catch((error: unknown) => {
        // Another instance creating the same tables at the same moment is fine.
        if (/already exists|duplicate key/i.test(String((error as Error)?.message))) return;
        ready = null;
        throw error;
      }));
  const q = async <R = Record<string, unknown>>(text: string, params: unknown[] = []) => {
    await ensure();
    return (await sql.query(text, params)) as R[];
  };
  const json = (v: unknown) => JSON.stringify(v);

  return {
    async get<T>(key: string) {
      const rows = await q<{ value: T }>("select value from site_kv where key = $1", [key]);
      return rows[0]?.value ?? null;
    },
    async set(key, value) {
      await q(
        "insert into site_kv (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()",
        [key, json(value)],
      );
    },
    async hget<T>(key: string, field: string) {
      const rows = await q<{ value: T }>("select value from site_hash where key = $1 and field = $2", [key, field]);
      return rows[0]?.value ?? null;
    },
    async hset(key, field, value) {
      await q(
        "insert into site_hash (key, field, value) values ($1, $2, $3::jsonb) on conflict (key, field) do update set value = excluded.value, updated_at = now()",
        [key, field, json(value)],
      );
    },
    async hdel(key, field) {
      await q("delete from site_hash where key = $1 and field = $2", [key, field]);
    },
    async hgetall<T>(key: string) {
      const rows = await q<{ field: string; value: T }>("select field, value from site_hash where key = $1", [key]);
      return Object.fromEntries(rows.map((r) => [r.field, r.value])) as Record<string, T>;
    },
    async pushCapped(key, value, max) {
      await q("insert into site_list (key, value) values ($1, $2::jsonb)", [key, json(value)]);
      await q(
        "delete from site_list where key = $1 and id not in (select id from site_list where key = $1 order by id desc limit $2)",
        [key, max],
      );
    },
    async range<T>(key: string, limit: number) {
      const rows = await q<{ value: T }>("select value from site_list where key = $1 order by id desc limit $2", [key, limit]);
      return rows.map((r) => r.value);
    },
    async hit(key, ttlSeconds) {
      const rows = await q<{ n: number }>(
        `insert into site_counter (key, n, expires_at) values ($1, 1, now() + make_interval(secs => $2))
         on conflict (key) do update set
           n = case when site_counter.expires_at < now() then 1 else site_counter.n + 1 end,
           expires_at = case when site_counter.expires_at < now() then now() + make_interval(secs => $2) else site_counter.expires_at end
         returning n`,
        [key, ttlSeconds],
      );
      return Number(rows[0]?.n ?? 0);
    },
    async hits(key) {
      const rows = await q<{ n: number }>("select n from site_counter where key = $1 and expires_at >= now()", [key]);
      return Number(rows[0]?.n ?? 0);
    },
  };
}

function redisKV(): KV {
  const redis = new Redis(redisEnv()!);
  return {
    async get<T>(key: string) {
      return (await redis.get<T>(key)) ?? null;
    },
    async set(key, value) {
      await redis.set(key, value);
    },
    async hget<T>(key: string, field: string) {
      return (await redis.hget<T>(key, field)) ?? null;
    },
    async hset(key, field, value) {
      await redis.hset(key, { [field]: value });
    },
    async hdel(key, field) {
      await redis.hdel(key, field);
    },
    async hgetall<T>(key: string) {
      return ((await redis.hgetall<Record<string, T>>(key)) ?? {}) as Record<string, T>;
    },
    async pushCapped(key, value, max) {
      await redis.lpush(key, value);
      await redis.ltrim(key, 0, max - 1);
    },
    async range<T>(key: string, limit: number) {
      return redis.lrange<T>(key, 0, limit - 1);
    },
    async hit(key, ttlSeconds) {
      const n = await redis.incr(key);
      if (n === 1) await redis.expire(key, ttlSeconds);
      return n;
    },
    async hits(key) {
      return Number((await redis.get<number>(key)) ?? 0);
    },
  };
}

type LocalStore = {
  kv: Record<string, unknown>;
  hashes: Record<string, Record<string, unknown>>;
  lists: Record<string, unknown[]>;
  counters: Record<string, { n: number; exp: number }>;
};

function localKV(): KV {
  const file = path.join(process.cwd(), ".data", "store.json");
  let queue: Promise<unknown> = Promise.resolve();

  async function load(): Promise<LocalStore> {
    try {
      return JSON.parse(await fs.readFile(file, "utf8")) as LocalStore;
    } catch {
      return { kv: {}, hashes: {}, lists: {}, counters: {} };
    }
  }

  async function save(store: LocalStore) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(store, null, 1));
    await fs.rename(tmp, file);
  }

  // Serialise writes so concurrent requests never clobber each other.
  function mutate<R>(fn: (s: LocalStore) => R): Promise<R> {
    const run = queue.then(async () => {
      const store = await load();
      const result = fn(store);
      await save(store);
      return result;
    });
    queue = run.catch(() => undefined);
    return run;
  }

  const clone = <T>(v: unknown) => (v === undefined ? null : (structuredClone(v) as T));

  return {
    async get<T>(key: string) {
      return clone<T>((await load()).kv[key]);
    },
    async set(key, value) {
      await mutate((s) => void (s.kv[key] = value));
    },
    async hget<T>(key: string, field: string) {
      return clone<T>((await load()).hashes[key]?.[field]);
    },
    async hset(key, field, value) {
      await mutate((s) => void ((s.hashes[key] ??= {})[field] = value));
    },
    async hdel(key, field) {
      await mutate((s) => void delete s.hashes[key]?.[field]);
    },
    async hgetall<T>(key: string) {
      return (clone<Record<string, T>>((await load()).hashes[key]) ?? {}) as Record<string, T>;
    },
    async pushCapped(key, value, max) {
      await mutate((s) => {
        s.lists[key] = [value, ...(s.lists[key] ?? [])].slice(0, max);
      });
    },
    async range<T>(key: string, limit: number) {
      return (clone<T[]>((await load()).lists[key]?.slice(0, limit)) ?? []) as T[];
    },
    async hit(key, ttlSeconds) {
      return mutate((s) => {
        const now = Date.now();
        const c = s.counters[key];
        if (!c || c.exp < now) s.counters[key] = { n: 1, exp: now + ttlSeconds * 1000 };
        else c.n += 1;
        return s.counters[key].n;
      });
    },
    async hits(key) {
      const c = (await load()).counters[key];
      return c && c.exp >= Date.now() ? c.n : 0;
    },
  };
}

function unconfiguredKV(): KV {
  const fail = async (): Promise<never> => {
    throw new StorageNotConfiguredError();
  };
  return {
    get: async () => null,
    set: fail,
    hget: async () => null,
    hset: fail,
    hdel: fail,
    hgetall: async () => ({}),
    pushCapped: fail,
    range: async () => [],
    hit: async () => 0,
    hits: async () => 0,
  };
}

let instance: KV | null = null;

export function kv(): KV {
  if (!instance) {
    const mode = storageMode();
    instance =
      mode === "postgres" ? postgresKV() : mode === "redis" ? redisKV() : mode === "local" ? localKV() : unconfiguredKV();
  }
  return instance;
}
