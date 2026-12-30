import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { describe, expect, it } from "vitest";
import { buildStaticSite } from "../src/ssg/build";

describe("NumeraAI v2.0 Programmatic SEO Static Site Audit", () => {
  it("generates 600+ SEO pages, multi-sitemaps, RSS, llms.txt, search index, 100% PT/ES localization, and live Adsterra slots", async () => {
    const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), "numera-ssg-v2-"));
    const report = await buildStaticSite(tmpOut);

    expect(report.pageCount).toBeGreaterThanOrEqual(600);

    for (const file of [
      "index.html",
      "pt/index.html",
      "es/index.html",
      "sitemap.xml",
      "sitemap-en.xml",
      "sitemap-pt.xml",
      "sitemap-es.xml",
      "sitemap/index.html",
      "pt/mapa-do-site/index.html",
      "es/mapa-del-sitio/index.html",
      "feed.xml",
      "llms.txt",
      "robots.txt",
      "ads.txt",
      "assets/styles.css",
      "assets/app.js",
      "assets/search-index.json",
    ]) {
      expect(fs.existsSync(path.join(tmpOut, file)), `Missing ${file}`).toBe(true);
    }

    // Multi-sitemap index check
    const smIndex = fs.readFileSync(path.join(tmpOut, "sitemap.xml"), "utf-8");
    expect(smIndex).toContain("<sitemapindex");
    expect(smIndex).toContain("sitemap-en.xml");
    expect(smIndex).toContain("sitemap-pt.xml");
    expect(smIndex).toContain("sitemap-es.xml");

    // Search index check
    const idx = JSON.parse(fs.readFileSync(path.join(tmpOut, "assets", "search-index.json"), "utf-8"));
    expect(idx.length).toBeGreaterThanOrEqual(580);

    // 100% PT localization check (no English form labels leaked!)
    const ptSalary = fs.readFileSync(path.join(tmpOut, "pt", "salario", "portugal-35000", "index.html"), "utf-8");
    expect(ptSalary).toContain("Salário Bruto Anual");
    expect(ptSalary).toContain("Líquido Mensal");
    expect(ptSalary).toContain("Segurança Social");
    expect(ptSalary).toContain("Pontuação:");
    expect(ptSalary).not.toContain("Gross Annual Salary");
    expect(ptSalary).not.toContain("Score:");
    expect(ptSalary).not.toContain("Gemini 4");
    expect(ptSalary).toContain("pro-label-short");
    expect(ptSalary).toContain('data-next-links="1"');
    expect(ptSalary).toContain('type="range"');
    expect(ptSalary).toContain('"@type":"BreadcrumbList"');
    expect(ptSalary).toContain("27a61c2470e801e8fa309cd60ac8f88f");
    expect(ptSalary).toContain("381ff532a1a931e91bf8a05ae642f812");
    expect(ptSalary).toContain("container-16f67c2cc43044a097d7d52e623aed1b");

    // PT HTML sitemap subtitle must be 100% Portuguese
    const ptSitemap = fs.readFileSync(path.join(tmpOut, "pt", "mapa-do-site", "index.html"), "utf-8");
    expect(ptSitemap).toContain("12 calculadoras ·");
    expect(ptSitemap).not.toContain("pre-calculated scenarios");

    // Mobile CSS anti-overflow check
    const css = fs.readFileSync(path.join(tmpOut, "assets", "styles.css"), "utf-8");
    expect(css).toContain("grid-template-columns: minmax(0, 1fr)");
    expect(css).toContain(".pro-label-short");

    // Check new flagship calculators exist in production output
    expect(fs.existsSync(path.join(tmpOut, "compare", "portugal-40k-vs-switzerland-110k", "index.html"))).toBe(true);
    expect(fs.existsSync(path.join(tmpOut, "pt", "dividendos", "500-monthly-15y", "index.html"))).toBe(true);
    expect(fs.existsSync(path.join(tmpOut, "es", "ahorrar", "save-50000-in-5-years", "index.html"))).toBe(true);
    expect(fs.existsSync(path.join(tmpOut, "salary", "switzerland-130000", "index.html"))).toBe(true);
    expect(fs.existsSync(path.join(tmpOut, "salary", "australia-120000", "index.html"))).toBe(true);

    // Lightweight JS bundle (< 75 KB)
    const jsSize = fs.statSync(path.join(tmpOut, "assets", "app.js")).size;
    expect(jsSize).toBeLessThan(75 * 1024);

    fs.rmSync(tmpOut, { recursive: true, force: true });
  });
});
