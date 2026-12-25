// Local server: the static app from public/ plus the functions in api/, the same layout Vercel uses.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("public", import.meta.url)), port = +process.env.PORT || 4173;
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json" };
const api = { "/api/say": (await import("./api/say.mjs")).default };
createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (Object.hasOwn(api, path)) {
      let raw = ""; for await (const c of req) { raw += c; if (raw.length > 1e4) { res.statusCode = 413; return res.end(); } }
      req.body = raw; return await api[path](req, res);
    }
    const file = normalize(join(root, path.endsWith("/") ? path + "index.html" : path));
    if (!file.startsWith(root + sep)) throw 0;
    const data = await readFile(file);
    res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream"); res.setHeader("Cache-Control", "no-cache"); res.end(data);
  } catch { res.statusCode = 404; res.end("Not found"); }
}).listen(port, "127.0.0.1", () => console.log(`Locked-In on http://localhost:${port}`));
