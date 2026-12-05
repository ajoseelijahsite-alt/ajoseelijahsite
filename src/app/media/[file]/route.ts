import { promises as fs } from "node:fs";
import path from "node:path";
import { LOCAL_DIR, mediaMode } from "@/lib/storage/media";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
};

// Serves images uploaded during local development. In production uploads
// live on Vercel Blob and this route always returns 404.
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const ext = file.split(".").pop()?.toLowerCase() ?? "";
  if (mediaMode() !== "local" || !/^[a-z0-9-]+\.[a-z]+$/.test(file) || !TYPES[ext]) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const data = await fs.readFile(path.join(LOCAL_DIR, path.basename(file)));
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": TYPES[ext], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
