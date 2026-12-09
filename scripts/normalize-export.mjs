import { readdir, rename } from "node:fs/promises";
import path from "node:path";

const output = path.resolve("out");
const files = await readdir(output, { recursive: true, withFileTypes: true });
let normalized = 0;

// Next.js can emit nested RSC segment files on Windows. Static links expect dot-separated names.
for (const file of files) {
  if (!file.isFile() || !file.name.endsWith(".txt")) continue;
  const source = path.join(file.parentPath ?? file.path, file.name);
  const parts = path.relative(output, source).split(path.sep);
  const marker = parts.findIndex((part) => part === "__next" || part.startsWith("__next."));
  if (marker < 0 || marker === parts.length - 1) continue;
  const target = path.join(output, ...parts.slice(0, marker), parts.slice(marker).join("."));
  await rename(source, target);
  normalized++;
}
if (normalized) console.log(`Normalized ${normalized} static route segments.`);
