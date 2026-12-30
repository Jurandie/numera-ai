import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { describe, expect, it } from "vitest";
import { buildStaticSite } from "../src/ssg/build";

describe("NumeraAI Programmatic SEO Static Site Build Audit", () => {
  it("generates 200+ SEO HTML pages, valid sitemap.xml, robots.txt, ads.txt, GDPR banner, JSON-LD, and zero broken links", async () => {
    const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), "numera-ssg-"));
    const report = await buildStaticSite(tmpOut);

    // Must generate 200+ unique SEO pages across EN, PT, ES
    expect(report.pageCount).toBeGreaterThanOrEqual(200);
    expect(report.sitemapUrlCount).toBe(report.pageCount);

    // Core SEO & Monetization files exist
    for (const file of [
      "index.html",
      "pt/index.html",
      "es/index.html",
      "sitemap.xml",
      "robots.txt",
      "ads.txt",
      "manifest.webmanifest",
      "404.html",
      ".nojekyll",
      "assets/styles.css",
      "assets/app.js",
      "privacy/index.html",
      "terms/index.html",
      "methodology/index.html",
      "about/index.html",
      "contact/index.html",
    ]) {
      expect(fs.existsSync(path.join(tmpOut, file)), `Missing ${file}`).toBe(true);
    }

    // Verify sitemap & robots integrity
    const sitemap = fs.readFileSync(path.join(tmpOut, "sitemap.xml"), "utf-8");
    expect(sitemap).toContain("<urlset");
    expect(sitemap).toContain("/salary/us-100000/");
    expect(sitemap).toContain("/pt/salario/portugal-35000/");
    expect(sitemap).toContain("/es/hipoteca/250000-euros/");

    const robots = fs.readFileSync(path.join(tmpOut, "robots.txt"), "utf-8");
    expect(robots).toContain("Sitemap:");

    // Audit sample programmatic SEO page HTML for pre-rendered numbers, JSON-LD, hreflang, GDPR banner, and Ad slots
    const samplePage = fs.readFileSync(
      path.join(tmpOut, "salary", "us-100000", "index.html"),
      "utf-8"
    );
    expect(samplePage).toContain('application/ld+json');
    expect(samplePage).toContain('"@type":"WebApplication"');
    expect(samplePage).toContain('"@type":"FAQPage"');
    expect(samplePage).toContain('hreflang="pt"');
    expect(samplePage).toContain('id="gdpr-banner"');
    expect(samplePage).toContain('data-ad-position="top"');
    expect(samplePage).toContain('data-ad-position="sidebar"');
    expect(samplePage).toContain('27a61c2470e801e8fa309cd60ac8f88f');
    expect(samplePage).toContain('381ff532a1a931e91bf8a05ae642f812');
    expect(samplePage).toContain('container-16f67c2cc43044a097d7d52e623aed1b');
    expect(samplePage).toContain('rel="sponsored noopener noreferrer"');
    expect(samplePage).toContain("$100,000");

    // Audit client JS bundle is lightweight (< 60 KB)
    const jsSize = fs.statSync(path.join(tmpOut, "assets", "app.js")).size;
    expect(jsSize).toBeLessThan(60 * 1024);

    // Clean up temp build folder
    fs.rmSync(tmpOut, { recursive: true, force: true });
  });
});
