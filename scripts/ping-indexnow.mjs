/**
 * IndexNow Instant Search Engine Notifier (Bing, Yandex, Seznam, Naver)
 * Automatically submits all URLs from dist/sitemap.xml after every production deploy.
 */
import fs from "node:fs";
import path from "node:path";

const SITE_URL = (process.env.SITE_URL || "https://jurandie.github.io/numera-ai").replace(/\/+$/, "");
const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || "numeraai2026indexnowkey").trim();
const sitemapPath = path.resolve(process.cwd(), "dist", "sitemap.xml");

if (!fs.existsSync(sitemapPath)) {
  console.error("dist/sitemap.xml not found. Run npm run build first.");
  process.exit(1);
}

const xml = fs.readFileSync(sitemapPath, "utf-8");
const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map((m) => m[1]);
const host = new URL(SITE_URL).host;

const payload = {
  host,
  key: INDEXNOW_KEY,
  keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
  urlList: urls.slice(0, 500),
};

try {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  console.log(`📡 IndexNow ping for ${payload.urlList.length} URLs → HTTP ${res.status}`);
} catch (err) {
  console.warn("IndexNow ping warning:", err.message);
}
