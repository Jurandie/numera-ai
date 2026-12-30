/**
 * IndexNow Instant Search Engine Notifier (Bing, DuckDuckGo, Yahoo, Yandex, Seznam)
 * Reads all segmented sitemaps (sitemap-en.xml, sitemap-pt.xml, sitemap-es.xml) and submits every live URL.
 */
import fs from "node:fs";
import path from "node:path";

const SITE_URL = (process.env.SITE_URL || "https://jurandie.github.io/numera-ai").replace(/\/+$/, "");
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || "numeraai2026indexnowkey").trim();
const distDir = path.resolve(process.cwd(), "dist");

const urls = [];
for (const fn of ["sitemap-en.xml", "sitemap-pt.xml", "sitemap-es.xml"]) {
  const p = path.join(distDir, fn);
  if (!fs.existsSync(p)) continue;
  const xml = fs.readFileSync(p, "utf-8");
  for (const m of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    urls.push(m[1]);
  }
}

if (urls.length === 0) {
  console.error("No URLs found in dist/sitemap-*.xml. Run npm run build first.");
  process.exit(1);
}

const host = new URL(SITE_URL).host;
const payload = {
  host,
  key: INDEXNOW_KEY,
  keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
  urlList: urls.slice(0, 1000),
};

try {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const body = await res.text();
  console.log(`📡 IndexNow pinged ${payload.urlList.length} live URLs → HTTP ${res.status} ${body.slice(0, 120)}`);
} catch (err) {
  console.warn("IndexNow ping warning:", err.message);
}
