/**
 * Inspect all untracked webp images in public/images/official/
 * Outputs JSON with dimensions, file size, and computed SHA256.
 */
import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import sharp from "sharp";

const dir = "public/images/official";
const files = (await readdir(dir)).filter(
  (f) => f.endsWith(".webp") && f.match(/^[0-9a-f-]{36}/)
);

const results = [];
for (const name of files.sort()) {
  const path = join(dir, name);
  const bytes = await readFile(path);
  const sha256 = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
  let width = null, height = null, format = null;
  try {
    const meta = await sharp(bytes).metadata();
    width = meta.width;
    height = meta.height;
    format = meta.format;
  } catch {}
  results.push({ name, size: bytes.length, sha256, width, height, format });
}

// Also list tracked originals
const tracked = (await readdir(dir)).filter(f => f.match(/^\d{2}\.webp$/));
console.log(JSON.stringify({ untracked: results, tracked }, null, 2));
