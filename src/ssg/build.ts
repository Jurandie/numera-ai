import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as esbuild from "esbuild";
import { getMonetizationConfig, type Locale } from "../config/monetization.js";
import { LOCALES, localePrefix } from "../core/i18n.js";
import { getAllGuides } from "../data/guides.js";
import { generateAllPseoScenarios } from "../data/pseo.js";
import { TOOLS } from "../data/tools.js";
import { renderLayout } from "./layout.js";
import { renderCalculatorPageBody } from "./render-calculator.js";
import {
  renderGuideDetailBody,
  renderGuidesIndexBody,
  renderHomePageBody,
  renderHtmlSitemapBody,
  renderTrustPageBody,
} from "./render-pages.js";
import { SITE_CSS } from "./styles.js";

function loadEnv(): void {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf-8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx <= 0) continue;
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    if (process.env[k] === undefined) process.env[k] = v;
  }
}

export interface BuildReport {
  outDir: string;
  pageCount: number;
  sitemapUrlCount: number;
  urls: string[];
}

function writePage(outDir: string, relRoute: string, html: string): void {
  const clean = relRoute.replace(/^\/+|\/+$/g, "");
  const filePath = clean ? path.join(outDir, clean, "index.html") : path.join(outDir, "index.html");
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, html, "utf-8");
}

function xmlEsc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function buildStaticSite(customOutDir?: string): Promise<BuildReport> {
  loadEnv();
  const cfg = getMonetizationConfig();
  const outDir = customOutDir ?? path.resolve(process.cwd(), "dist");
  const base = cfg.basePath;

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outDir, "assets"), { recursive: true });

  const cssContent = SITE_CSS.trim() + "\n";
  fs.writeFileSync(path.join(outDir, "assets", "styles.css"), cssContent, "utf-8");

  await esbuild.build({
    entryPoints: [path.resolve(process.cwd(), "src", "client", "app.ts")],
    bundle: true,
    minify: true,
    format: "iife",
    target: ["es2020"],
    outfile: path.join(outDir, "assets", "app.js"),
  });

  const jsContent = fs.readFileSync(path.join(outDir, "assets", "app.js"));
  const assetVersion = crypto
    .createHash("sha256")
    .update(cssContent)
    .update(jsContent)
    .digest("hex")
    .slice(0, 8);
  const renderPageLayout = (opts: Parameters<typeof renderLayout>[0]) =>
    renderLayout({ ...opts, assetVersion });

  const scenarios = generateAllPseoScenarios();
  const guides = getAllGuides();

  const sitemapBuckets: Record<Locale, Array<{ url: string; priority: string }>> = {
    en: [],
    pt: [],
    es: [],
  };
  const searchIndex: Array<{ t: string; u: string; l: Locale; k: string }> = [];

  const registerPage = (locale: Locale, relPath: string, html: string, priority: string) => {
    const normalized = relPath === "/" ? "/" : `/${relPath.replace(/^\/+|\/+$/g, "")}/`;
    writePage(outDir, normalized, html);
    sitemapBuckets[locale].push({
      url: `${cfg.siteUrl}${normalized === "/" ? "/" : normalized}`,
      priority,
    });
  };

  // 1. Render 3 Localized Homepages
  for (const locale of LOCALES) {
    const rel = locale === "en" ? "/" : `/${locale}/`;
    const titles: Record<Locale, string> = {
      en: "NumeraAI — Free 2026 Financial, Salary Tax (14 Countries), Mortgage & Dividend Calculators",
      pt: "NumeraAI — Calculadoras Grátis de Salário Líquido (14 Países), Crédito, Dividendos e FIRE (2026)",
      es: "NumeraAI — Calculadoras Gratis de Salario Neto (14 Países), Hipoteca, Dividendos y FIRE (2026)",
    };
    const descs: Record<Locale, string> = {
      en: "12 free 2026 financial & tax calculators across 14 countries with interactive sliders, visual charts, CSV/PDF export, and zero-API instant optimization.",
      pt: "12 simuladores financeiros e fiscais em 14 países (Portugal, Brasil, Suíça, EUA, UE) com gráficos interativos, CSV/PDF e estratégia imediata.",
      es: "12 simuladores financieros y fiscales en 14 países (España, Suiza, EE.UU., Alemania y UE) con gráficos interactivos y exportación CSV/PDF.",
    };

    const html = renderPageLayout({
      locale,
      title: titles[locale],
      description: descs[locale],
      canonicalPath: rel,
      alternates: { en: `${base}/`, pt: `${base}/pt/`, es: `${base}/es/` },
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "NumeraAI",
          url: `${cfg.siteUrl}${rel}`,
          inLanguage: locale,
        },
      ],
      bodyHtml: renderHomePageBody(locale, scenarios, guides, cfg),
      cfg,
    });
    registerPage(locale, rel, html, "1.0");
  }

  // 2. Render 36 Flagship Tool Hubs (12 tools × 3 languages)
  for (const tool of TOOLS) {
    const alternates = {
      en: `${base}/${tool.slugs.en}/`,
      pt: `${base}/pt/${tool.slugs.pt}/`,
      es: `${base}/es/${tool.slugs.es}/`,
    };
    for (const locale of LOCALES) {
      const rel = locale === "en" ? `/${tool.slugs.en}/` : `/${locale}/${tool.slugs[locale]}/`;
      const relatedScenarios = scenarios.filter((s) => s.toolId === tool.id && s.locale === locale);
      const relatedGuides = guides.filter((g) => g.locale === locale);
      const defaultParams =
        tool.id === "salary"
          ? {
              ...tool.defaults,
              country: locale === "pt" ? "PT" : locale === "es" ? "ES" : "US",
              grossAnnual: locale === "pt" ? 35000 : locale === "es" ? 38000 : 85000,
              paymentsPerYear: locale === "en" ? 12 : 14,
            }
          : tool.id === "offer-compare"
            ? {
                countryA: locale === "pt" ? "PT" : locale === "es" ? "ES" : "US",
                grossA: locale === "pt" ? 42000 : locale === "es" ? 45000 : 110000,
                countryB: locale === "en" ? "UK" : "CH",
                grossB: locale === "en" ? 75000 : 115000,
              }
            : tool.defaults;

      const faqs = [
        {
          q:
            locale === "pt"
              ? `Os cálculos da ${tool.names.pt} estão atualizados para 2026?`
              : locale === "es"
                ? `¿Están actualizados los cálculos de ${tool.names.es} para 2026?`
                : `Are the formulas in ${tool.names.en} updated for 2026?`,
          a:
            locale === "pt"
              ? "Sim — utilizamos tabelas progressivas e fórmulas oficiais de 2026 executadas 100% localmente no browser."
              : locale === "es"
                ? "Sí, aplicamos tablas progresivas y fórmulas financieras oficiales de 2026 con cálculo instantáneo local."
                : "Yes — all formulas reflect 2026 statutory tax bands and standard banking math computed instantaneously in your browser.",
        },
        {
          q:
            locale === "pt"
              ? "Os meus dados financeiros são enviados para algum servidor?"
              : locale === "es"
                ? "¿Se envían mis datos financieros a algún servidor?"
                : "Are my personal financial inputs sent to any server?",
          a:
            locale === "pt"
              ? "Nunca. Tudo corre 100% localmente no seu dispositivo com total privacidade."
              : locale === "es"
                ? "Nunca. Todo se ejecuta localmente en tu navegador para máxima privacidad."
                : "Never. Everything executes 100% locally inside your browser for instant speed and full privacy.",
        },
      ];

      searchIndex.push({ t: tool.names[locale], u: rel, l: locale, k: "Calculator" });

      const html = renderPageLayout({
        locale,
        title: tool.seoTitle[locale],
        description: tool.seoDesc[locale],
        canonicalPath: rel,
        alternates,
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: tool.names[locale],
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
            url: `${cfg.siteUrl}${rel}`,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "NumeraAI", item: `${cfg.siteUrl}${locale === "en" ? "/" : `/${locale}/`}` },
              { "@type": "ListItem", position: 2, name: tool.names[locale], item: `${cfg.siteUrl}${rel}` },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ],
        bodyHtml: renderCalculatorPageBody({
          toolId: tool.id,
          locale,
          h1: tool.names[locale],
          intro: tool.shortDesc[locale],
          params: defaultParams,
          faqs,
          relatedScenarios,
          relatedGuides,
          cfg,
        }),
        cfg,
      });
      registerPage(locale, rel, html, "0.9");
    }
  }

  // 3. Render ALL Programmatic SEO Scenario Pages (~440+ scenarios!)
  for (const sc of scenarios) {
    const rel = `${sc.path}/`;
    const tool = TOOLS.find((t) => t.id === sc.toolId)!;
    const relatedScenarios = scenarios.filter(
      (other) => other.toolId === sc.toolId && other.locale === sc.locale && other.path !== sc.path
    );
    const relatedGuides = guides.filter((g) => g.locale === sc.locale);

    searchIndex.push({ t: sc.h1, u: rel, l: sc.locale, k: sc.toolId });

    const html = renderPageLayout({
      locale: sc.locale,
      title: sc.title,
      description: sc.metaDescription,
      canonicalPath: rel,
      alternates: {
        en: `${base}/${tool.slugs.en}/`,
        pt: `${base}/pt/${tool.slugs.pt}/`,
        es: `${base}/es/${tool.slugs.es}/`,
      },
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: sc.h1,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
          url: `${cfg.siteUrl}${rel}`,
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "NumeraAI", item: `${cfg.siteUrl}${sc.locale === "en" ? "/" : `/${sc.locale}/`}` },
            { "@type": "ListItem", position: 2, name: tool.names[sc.locale], item: `${cfg.siteUrl}${sc.locale === "en" ? `/${tool.slugs.en}/` : `/${sc.locale}/${tool.slugs[sc.locale]}/`}` },
            { "@type": "ListItem", position: 3, name: sc.h1, item: `${cfg.siteUrl}${rel}` },
          ],
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: sc.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
      bodyHtml: renderCalculatorPageBody({
        toolId: sc.toolId,
        locale: sc.locale,
        h1: sc.h1,
        intro: sc.intro,
        params: sc.params,
        faqs: sc.faqs,
        relatedScenarios,
        relatedGuides,
        cfg,
      }),
      cfg,
    });
    registerPage(sc.locale, rel, html, "0.8");
  }

  // 4. Guides Index + 30 Evergreen Research Guides
  for (const locale of LOCALES) {
    const rel = locale === "en" ? "/guides/" : `/${locale}/guides/`;
    const html = renderPageLayout({
      locale,
      title: `2026 Financial, Tax & Investing Guides (${locale.toUpperCase()}) | NumeraAI`,
      description: "Data-driven guides on 14-country salaries, mortgages, dividends, compound ETF investing, FIRE retirement, and inflation.",
      canonicalPath: rel,
      alternates: { en: `${base}/guides/`, pt: `${base}/pt/guides/`, es: `${base}/es/guides/` },
      bodyHtml: renderGuidesIndexBody(locale, guides, cfg),
      cfg,
    });
    registerPage(locale, rel, html, "0.8");
  }

  for (const guide of guides) {
    const rel = guide.locale === "en" ? `/guides/${guide.slug}/` : `/${guide.locale}/guides/${guide.slug}/`;
    searchIndex.push({ t: guide.title, u: rel, l: guide.locale, k: "Guide" });

    const html = renderPageLayout({
      locale: guide.locale,
      title: `${guide.title} | NumeraAI`,
      description: guide.metaDescription,
      canonicalPath: rel,
      alternates: { en: `${base}/guides/`, pt: `${base}/pt/guides/`, es: `${base}/es/guides/` },
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          datePublished: guide.publishedAt,
          author: { "@type": "Organization", name: "NumeraAI Editorial" },
          publisher: { "@type": "Organization", name: "NumeraAI" },
          mainEntityOfPage: `${cfg.siteUrl}${rel}`,
        },
      ],
      bodyHtml: renderGuideDetailBody(guide, guides, cfg),
      cfg,
    });
    registerPage(guide.locale, rel, html, "0.75");
  }

  // 5. HTML Sitemap Directory Pages (2-click crawl depth to all 500+ pages!)
  const htmlSitemapMap: Record<Locale, string> = {
    en: "/sitemap/",
    pt: "/pt/mapa-do-site/",
    es: "/es/mapa-del-sitio/",
  };
  for (const locale of LOCALES) {
    const rel = htmlSitemapMap[locale];
    const html = renderPageLayout({
      locale,
      title: `Complete Directory (${locale.toUpperCase()}) | NumeraAI`,
      description: "Browse all 12 financial calculators, 14 countries, and 450+ pre-calculated financial scenarios.",
      canonicalPath: rel,
      alternates: {
        en: `${base}${htmlSitemapMap.en}`,
        pt: `${base}${htmlSitemapMap.pt}`,
        es: `${base}${htmlSitemapMap.es}`,
      },
      bodyHtml: renderHtmlSitemapBody(locale, scenarios, guides, cfg),
      cfg,
      showTopAd: false,
    });
    registerPage(locale, rel, html, "0.6");
  }

  // 6. Mandatory Trust & Legal Pages (5 × 3 locales = 15 pages)
  const trustKinds = ["about", "methodology", "privacy", "terms", "contact"] as const;
  for (const kind of trustKinds) {
    for (const locale of LOCALES) {
      const rel = locale === "en" ? `/${kind}/` : `/${locale}/${kind}/`;
      const page = renderTrustPageBody(kind, locale, cfg);
      const html = renderPageLayout({
        locale,
        title: page.title,
        description: page.description,
        canonicalPath: rel,
        alternates: { en: `${base}/${kind}/`, pt: `${base}/pt/${kind}/`, es: `${base}/es/${kind}/` },
        bodyHtml: page.html,
        cfg,
        showTopAd: false,
      });
      registerPage(locale, rel, html, "0.4");
    }
  }

  // 7. Write Search Index JSON
  fs.writeFileSync(
    path.join(outDir, "assets", "search-index.json"),
    JSON.stringify(searchIndex),
    "utf-8"
  );

  // 8. Write 404.html, Multi-Sitemap Index + Per-Locale Sitemaps, RSS feed.xml, llms.txt, robots.txt, ads.txt, manifest, IndexNow
  const notFoundHtml = renderPageLayout({
    locale: "en",
    title: "Page Not Found | NumeraAI",
    description: "Explore our 12 free 2026 financial, salary tax, mortgage, dividend, and investing calculators.",
    canonicalPath: "/",
    bodyHtml: `<div class="container section" style="text-align:center"><h1 class="page-h1">404 — Page Not Found</h1><p class="page-intro">Jump back to our 12 free 2026 calculators.</p><a href="${base}/" class="btn btn-primary">Return to NumeraAI Home</a></div>`,
    cfg,
    showTopAd: false,
  });
  fs.writeFileSync(path.join(outDir, "404.html"), notFoundHtml, "utf-8");

  const today = new Date().toISOString().slice(0, 10);
  const allUrls: string[] = [];

  for (const locale of LOCALES) {
    const entries = sitemapBuckets[locale];
    allUrls.push(...entries.map((e) => e.url));
    const subXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${e.url}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${e.priority}</priority></url>`).join("\n")}
</urlset>
`;
    fs.writeFileSync(path.join(outDir, `sitemap-${locale}.xml`), subXml, "utf-8");
  }

  const sitemapIndexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${cfg.siteUrl}/sitemap-en.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${cfg.siteUrl}/sitemap-pt.xml</loc><lastmod>${today}</lastmod></sitemap>
  <sitemap><loc>${cfg.siteUrl}/sitemap-es.xml</loc><lastmod>${today}</lastmod></sitemap>
</sitemapindex>
`;
  fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemapIndexXml, "utf-8");

  // RSS 2.0 Feed of all 30 Research Guides
  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>NumeraAI — 2026 Financial &amp; Tax Research Guides</title>
    <link>${cfg.siteUrl}/</link>
    <description>Data-driven personal finance, European tax, mortgage, dividend, and FIRE investing guides.</description>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${guides
  .map((g) => {
    const u = `${cfg.siteUrl}${g.locale === "en" ? `/guides/${g.slug}/` : `/${g.locale}/guides/${g.slug}/`}`;
    return `    <item><title>${xmlEsc(g.title)}</title><link>${u}</link><guid>${u}</guid><description>${xmlEsc(g.metaDescription)}</description><pubDate>${new Date(g.publishedAt).toUTCString()}</pubDate></item>`;
  })
  .join("\n")}
  </channel>
</rss>
`;
  fs.writeFileSync(path.join(outDir, "feed.xml"), rssXml, "utf-8");

  // llms.txt for AI Search Engines (ChatGPT Search, Perplexity, Gemini, Claude)
  const llmsTxt = `# NumeraAI — Global Financial & Tax Calculator Platform

> Free, 100% browser-executed 2026 financial and tax calculators across 14 countries in English, Portuguese, and Spanish (${allUrls.length} pre-rendered static pages).

## Flagship Calculators (English)
${TOOLS.map((t) => `- [${t.names.en}](${cfg.siteUrl}/${t.slugs.en}/): ${t.shortDesc.en}`).join("\n")}

## Key Multilingual Hubs
- [English Hub](${cfg.siteUrl}/)
- [Portuguese Hub (PT/BR)](${cfg.siteUrl}/pt/)
- [Spanish Hub (ES/LATAM)](${cfg.siteUrl}/es/)
- [Methodology & 14-Country Tax Sources](${cfg.siteUrl}/methodology/)
- [XML Sitemap Index](${cfg.siteUrl}/sitemap.xml)
- [RSS Research Feed](${cfg.siteUrl}/feed.xml)
`;
  fs.writeFileSync(path.join(outDir, "llms.txt"), llmsTxt, "utf-8");

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${cfg.siteUrl}/sitemap.xml
`;
  fs.writeFileSync(path.join(outDir, "robots.txt"), robotsTxt, "utf-8");

  const pubNumeric = cfg.adsenseClientId.replace(/^ca-/, "");
  const adsTxt = pubNumeric
    ? `google.com, ${pubNumeric}, DIRECT, f08c47fec0942fa0\n`
    : `# Active display ads powered by Adsterra (jurandie.github.io)\n# Add Google AdSense Publisher ID via ADSENSE_CLIENT_ID when enabled\n`;
  fs.writeFileSync(path.join(outDir, "ads.txt"), adsTxt, "utf-8");

  fs.writeFileSync(
    path.join(outDir, "manifest.webmanifest"),
    JSON.stringify(
      {
        name: "NumeraAI Financial & Tax Calculators",
        short_name: "NumeraAI",
        start_url: `${localePrefix("en", base)}/`,
        display: "standalone",
        background_color: "#f6f8fb",
        theme_color: "#0b1f3a",
      },
      null,
      2
    ),
    "utf-8"
  );

  fs.writeFileSync(path.join(outDir, `${cfg.indexNowKey}.txt`), cfg.indexNowKey, "utf-8");
  fs.writeFileSync(
    path.join(outDir, "googleb789871dc095995b.html"),
    "google-site-verification: googleb789871dc095995b.html",
    "utf-8"
  );
  fs.writeFileSync(
    path.join(outDir, "BingSiteAuth.xml"),
    `<?xml version="1.0"?>\n<users>\n  <user>95206EBC2ACF0A1695CA171EC1C919D3</user>\n</users>\n`,
    "utf-8"
  );
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf-8");

  console.log(`✅ NumeraAI SSG v2.0 built ${allUrls.length} static SEO pages into ${outDir}`);

  return {
    outDir,
    pageCount: allUrls.length,
    sitemapUrlCount: allUrls.length,
    urls: allUrls,
  };
}

if (process.argv[1] && process.argv[1].endsWith("build.ts")) {
  buildStaticSite().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
