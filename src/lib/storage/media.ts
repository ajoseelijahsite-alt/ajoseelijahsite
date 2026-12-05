import { del, list, put } from "@vercel/blob";
import { AwsClient } from "aws4fetch";
import { promises as fs } from "node:fs";
import path from "node:path";
import builtin from "./builtin-media.json";

export type MediaItem = {
  url: string;
  name: string;
  size: number;
  uploadedAt: string | null;
  source: "upload" | "builtin";
};

export type MediaMode = "s3" | "blob" | "local" | "unconfigured";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
export const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

/*
 * S3-compatible storage (Neon object storage in production). Objects go in a
 * public-read bucket and are served straight from it.
 */
function s3Config() {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3?.replace(/\/+$/, "");
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
  if (!endpoint || !accessKeyId || !secretAccessKey) return null;
  const bucket = process.env.S3_BUCKET || "public-bucket";
  return {
    bucket,
    base: `${endpoint}/${bucket}`,
    publicBase: (process.env.S3_PUBLIC_URL || `${endpoint}/${bucket}`).replace(/\/+$/, ""),
    client: new AwsClient({ accessKeyId, secretAccessKey, region: process.env.AWS_REGION || "us-east-1", service: "s3" }),
  };
}

async function s3(input: string, init?: RequestInit) {
  const cfg = s3Config()!;
  const res = await cfg.client.fetch(input, init);
  if (!res.ok) throw new Error(`Storage request failed (${res.status}).`);
  return res;
}

const xmlValues = (xml: string, tag: string) => [...xml.matchAll(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "g"))].map((m) => m[1]);

export function mediaMode(): MediaMode {
  if (s3Config()) return "s3";
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  if (process.env.VERCEL) return "unconfigured";
  return "local";
}

// Local development only: uploads live in .data/uploads and are served by /media/[file].
export const LOCAL_DIR = path.join(process.cwd(), ".data", "uploads");

function safeBaseName(name: string) {
  const stem = name.replace(/\.[^.]+$/, "").toLowerCase();
  return stem.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "image";
}

export async function uploadMedia(file: File): Promise<MediaItem> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) throw new Error("Only JPG, PNG, WebP, AVIF and GIF images can be uploaded.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("Images must be 8 MB or smaller.");
  const name = `${safeBaseName(file.name)}-${Date.now().toString(36)}.${ext}`;
  const mode = mediaMode();

  if (mode === "s3") {
    const cfg = s3Config()!;
    const key = `uploads/${name}`;
    await s3(`${cfg.base}/${key}`, {
      method: "PUT",
      body: new Uint8Array(await file.arrayBuffer()),
      headers: { "Content-Type": file.type, "Cache-Control": "public, max-age=31536000, immutable" },
    });
    return { url: `${cfg.publicBase}/${key}`, name, size: file.size, uploadedAt: new Date().toISOString(), source: "upload" };
  }
  if (mode === "blob") {
    const blob = await put(`uploads/${name}`, file, { access: "public", contentType: file.type });
    return { url: blob.url, name, size: file.size, uploadedAt: new Date().toISOString(), source: "upload" };
  }
  if (mode === "local") {
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_DIR, name), Buffer.from(await file.arrayBuffer()));
    return { url: `/media/${name}`, name, size: file.size, uploadedAt: new Date().toISOString(), source: "upload" };
  }
  throw new Error(
    "Image uploads are not connected. Add the AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY storage keys to the Vercel environment variables, then redeploy.",
  );
}

async function listUploads(): Promise<MediaItem[]> {
  const uploads: MediaItem[] = [];
  const mode = mediaMode();
  if (mode === "s3") {
    const cfg = s3Config()!;
    let token: string | undefined;
    do {
      const params = new URLSearchParams({ "list-type": "2", prefix: "uploads/", "max-keys": "1000" });
      if (token) params.set("continuation-token", token);
      const xml = await (await s3(`${cfg.base}?${params}`)).text();
      for (const block of xmlValues(xml, "Contents")) {
        const key = xmlValues(block, "Key")[0];
        if (!key) continue;
        uploads.push({
          url: `${cfg.publicBase}/${key}`,
          name: key.replace(/^uploads\//, ""),
          size: Number(xmlValues(block, "Size")[0] ?? 0),
          uploadedAt: xmlValues(block, "LastModified")[0] ?? null,
          source: "upload",
        });
      }
      token = xmlValues(xml, "IsTruncated")[0] === "true" ? xmlValues(xml, "NextContinuationToken")[0] : undefined;
    } while (token);
  } else if (mode === "blob") {
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: "uploads/", cursor, limit: 1000 });
      for (const b of page.blobs) {
        uploads.push({
          url: b.url,
          name: b.pathname.replace(/^uploads\//, ""),
          size: b.size,
          uploadedAt: new Date(b.uploadedAt).toISOString(),
          source: "upload",
        });
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
  } else if (mode === "local") {
    try {
      for (const f of await fs.readdir(LOCAL_DIR)) {
        const stat = await fs.stat(path.join(LOCAL_DIR, f));
        uploads.push({ url: `/media/${f}`, name: f, size: stat.size, uploadedAt: stat.mtime.toISOString(), source: "upload" });
      }
    } catch {
      // No uploads yet.
    }
  }
  return uploads.sort((a, b) => (b.uploadedAt ?? "").localeCompare(a.uploadedAt ?? ""));
}

/** Uploaded images plus the built-in ones. If the upload store is unreachable, built-ins still load. */
export async function listMedia(): Promise<{ items: MediaItem[]; warning: string | null }> {
  const shipped: MediaItem[] = builtin.map((b) => ({ ...b, uploadedAt: null, source: "builtin" as const }));
  try {
    return { items: [...(await listUploads()), ...shipped], warning: null };
  } catch (error) {
    console.error("Could not list uploaded images", error);
    return { items: shipped, warning: "Uploaded images could not be loaded right now. Built-in images are shown; try again in a minute." };
  }
}

export async function deleteMedia(url: string): Promise<void> {
  const mode = mediaMode();
  if (mode === "s3") {
    const cfg = s3Config()!;
    const prefix = `${cfg.publicBase}/uploads/`;
    const name = url.startsWith(prefix) ? url.slice(prefix.length) : "";
    if (/^[a-z0-9-]+\.[a-z]+$/.test(name)) {
      await s3(`${cfg.base}/uploads/${name}`, { method: "DELETE" });
      return;
    }
  }
  if (mode === "blob" && /\.public\.blob\.vercel-storage\.com\/uploads\//.test(url)) {
    await del(url);
    return;
  }
  if (mode === "local" && url.startsWith("/media/")) {
    const file = path.join(LOCAL_DIR, path.basename(url));
    await fs.rm(file, { force: true });
    return;
  }
  throw new Error("Only uploaded images can be deleted. Built-in images ship with the site.");
}
