import { cp, mkdir, rm } from "node:fs/promises";

const files = [
  "index.html",
  "story.html",
  "styles.css",
  "script.js",
  "assets"
];

await rm("dist-vercel", { recursive: true, force: true });
await mkdir("dist-vercel", { recursive: true });

for (const file of files) {
  await cp(file, `dist-vercel/${file}`, { recursive: true });
}
