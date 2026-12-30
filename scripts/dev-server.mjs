import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PORT || 4173);
const DIST = path.resolve(process.cwd(), "dist");
const BASE_PATH = (process.env.BASE_PATH ?? "/numera-ai").replace(/\/+$/, "");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  let rel = urlPath;
  if (BASE_PATH && rel.startsWith(BASE_PATH)) {
    rel = rel.slice(BASE_PATH.length) || "/";
  }

  let candidate = path.join(DIST, rel);
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    candidate = path.join(candidate, "index.html");
  } else if (!fs.existsSync(candidate)) {
    const withIndex = path.join(DIST, rel, "index.html");
    candidate = fs.existsSync(withIndex) ? withIndex : path.join(DIST, "404.html");
  }

  const ext = path.extname(candidate);
  const status = candidate.endsWith("404.html") && rel !== "/404.html" ? 404 : 200;
  res.writeHead(status, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(candidate).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`🌐 NumeraAI local preview running at http://localhost:${PORT}${BASE_PATH || ""}/`);
});
