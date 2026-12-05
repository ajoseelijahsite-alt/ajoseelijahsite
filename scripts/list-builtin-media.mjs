// Writes src/lib/storage/builtin-media.json: the images shipped in public/images,
// so the admin media library can offer them on Vercel (where public/ is not readable).
// Runs automatically before `dev` and `build`.
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "public", "images");
const items = readdirSync(dir)
  .filter((f) => /\.(png|jpe?g|webp|avif|gif)$/i.test(f))
  .sort((a, b) => a.localeCompare(b))
  .map((f) => ({ url: `/images/${f}`, name: f, size: statSync(join(dir, f)).size }));
writeFileSync(join(root, "src", "lib", "storage", "builtin-media.json"), JSON.stringify(items, null, 2) + "\n");
console.log(`builtin media: ${items.length} images`);
