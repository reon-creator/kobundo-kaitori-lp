import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";

const files = [
  "index.html",
  "story.html",
  "styles.css",
  "script.js",
  "assets/hero-antique.jpg",
  "assets/antique-corridor.jpg",
  "assets/kobundo-logo.png",
  "assets/kobundo-logo-transparent.png",
  "assets/photos/appraisal-tansu.jpg",
  "assets/photos/art-appraisal.jpg",
  "assets/photos/box-appraisal.jpg",
  "assets/photos/customer-consultation.jpg",
  "assets/photos/representative.jpg",
  "assets/photos/retro-tv.jpg"
];

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png"
};

await rm("dist", { recursive: true, force: true });
await mkdir("dist/server", { recursive: true });
await mkdir("dist/.openai", { recursive: true });

const assets = {};
for (const file of files) {
  const source = await readFile(file);
  assets[`/${file}`] = {
    mime: mimeTypes[extname(file).toLowerCase()] ?? "application/octet-stream",
    body: source.toString("base64")
  };
}
assets["/"] = assets["/index.html"];

const server = `const assets = ${JSON.stringify(assets)};

function decodeBase64(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.endsWith("/") && url.pathname !== "/" ? url.pathname.slice(0, -1) : url.pathname;
    const asset = assets[path] || assets[path + ".html"];
    if (!asset) {
      return new Response("Not found", { status: 404 });
    }
    return new Response(decodeBase64(asset.body), {
      headers: {
        "content-type": asset.mime,
        "cache-control": asset.mime.startsWith("image/") ? "public, max-age=31536000, immutable" : "public, max-age=300"
      }
    });
  }
};
`;

await writeFile(join("dist", "server", "index.js"), server);
await writeFile(join("dist", ".openai", "hosting.json"), JSON.stringify({ project_id: "appgprj_6a58a899326c819187cb2b5e1291cadc" }, null, 2));
