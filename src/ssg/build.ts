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
  renderTrustPageBody,
} from "./render-pages.js";
import { SITE_CSS } from "./styles.js";

// Load .env if present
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

export async function buildStaticSite(customOutDir?: string): Promise<BuildReport> {
  loadEnv();
  const cfg = getMonetizationConfig();
  const outDir = customOutDir ?? path.resolve(process.cwd(), "dist");
  const base = cfg.basePath;

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outDir, "assets"), { recursive: true });

  // 1. Write CSS & compile browser runtime JS via esbuild
  fs.writeFileSync(path.join(outDir, "assets", "styles.css"), SITE_CSS.trim() + "\n", "utf-8");

  await esbuild.build({
    entryPoints: [path.resolve(process.cwd(), "src", "client", "app.ts")],
    bundle: true,
    minify: true,
    format: "iife",
    target: ["es2020"],
    outfile: path.join(outDir, "assets", "app.js"),
  });

  const scenarios = generateAllPseoScenarios();
  const guides = getAllGuides();
  const sitemapEntries: Array<{ url: string; priority: string }> = [];

  const registerPage = (relPath: string, html: string, priority: string) => {
    const normalized = relPath === "/" ? "/" : `/${relPath.replace(/^\/+|\/+$/g, "")}/`;
    writePage(outDir, normalized, html);
    sitemapEntries.push({
      url: `${cfg.siteUrl}${normalized === "/" ? "/" : normalized}`,
      priority,
    });
  };

  // 2. Render 3 Localized Homepages (/, /pt/, /es/)
  for (const locale of LOCALES) {
    const rel = locale === "en" ? "/" : `/${locale}/`;
    const titles: Record<Locale, string> = {
      en: "NumeraAI — Free 2026 Financial, Salary Tax, Mortgage & Compound Calculators",
      pt: "NumeraAI — Calculadoras Grátis de Salário Líquido, Crédito Habitação, Juros e FIRE (2026)",
      es: "NumeraAI — Calculadoras Gratis de Salario Neto, Hipoteca, Interés Compuesto y FIRE (2026)",
    };
    const descs: Record<Locale, string> = {
      en: "Instant financial & tax calculators across 10 countries (US, UK, EU, Canada, Brazil) with real 2026 formulas, visual charts, CSV export, and AI optimization.",
      pt: "Simuladores financeiros e fiscais precisos em 10 países (Portugal, Brasil, EUA e Europa) com gráficos, exportação CSV/PDF e estratégia IA.",
      es: "Simuladores financieros y fiscales precisos en 10 países (España, EE.UU., Alemania y Europa) con gráficos, exportación CSV/PDF y estrategia IA.",
    };

    const html = renderLayout({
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
    registerPage(rel, html, "1.0");
  }

  // 3. Render 24 Flagship Tool Hub Pages (8 tools × 3 languages)
  for (const tool of TOOLS) {
    const alternates = {
      en: `${base}/${tool.slugs.en}/`,
      pt: `${base}/pt/${tool.slugs.pt}/`,
      es: `${base}/es/${tool.slugs.es}/`,
    };
    for (const locale of LOCALES) {
      const rel = locale === "en" ? `/${tool.slugs.en}/` : `/${locale}/${tool.slugs[locale]}/`;
      const relatedScenarios = scenarios.filter(
        (s) => s.toolId === tool.id && s.locale === locale
      );
      const relatedGuides = guides.filter((g) => g.locale === locale);
      const defaultParams =
        tool.id === "salary"
          ? {
              ...tool.defaults,
              country: locale === "pt" ? "PT" : locale === "es" ? "ES" : "US",
              grossAnnual: locale === "pt" ? 35000 : locale === "es" ? 38000 : 85000,
              paymentsPerYear: locale === "en" ? 12 : 14,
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
              ? "Sim — utilizamos tabelas progressivas e fórmulas oficiais de 2026 com execução instantânea e transparente no browser."
              : locale === "es"
                ? "Sí, aplicamos tablas progresivas y fórmulas financieras oficiales de 2026 con cálculo instantáneo."
                : "Yes — all formulas reflect 2026 statutory tax bands and standard banking amortization math computed instantaneously in your browser.",
        },
        {
          q:
            locale === "pt"
              ? "Os meus dados financeiros ficam guardados no servidor?"
              : locale === "es"
                ? "¿Se guardan mis datos financieros en algún servidor?"
                : "Are my personal financial inputs stored on your servers?",
          a:
            locale === "pt"
              ? "Não. Os cálculos correm 100% localmente no seu dispositivo para máxima privacidade e rapidez."
              : locale === "es"
                ? "No. Todos los cálculos se ejecutan localmente en tu navegador para máxima privacidad."
                : "No. Calculations run locally inside your browser for instant speed and full privacy.",
        },
      ];

      const html = renderLayout({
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
      registerPage(rel, html, "0.9");
    }
  }

  // 4. Render ALL 170+ Programmatic SEO Scenario Pages!
  for (const sc of scenarios) {
    const rel = `${sc.path}/`;
    const relatedScenarios = scenarios.filter(
      (other) => other.toolId === sc.toolId && other.locale === sc.locale && other.path !== sc.path
    );
    const relatedGuides = guides.filter((g) => g.locale === sc.locale);

    const html = renderLayout({
      locale: sc.locale,
      title: sc.title,
      description: sc.metaDescription,
      canonicalPath: rel,
      alternates: {
        en: `${base}/${TOOLS.find((t) => t.id === sc.toolId)!.slugs.en}/`,
        pt: `${base}/pt/${TOOLS.find((t) => t.id === sc.toolId)!.slugs.pt}/`,
        es: `${base}/es/${TOOLS.find((t) => t.id === sc.toolId)!.slugs.es}/`,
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
    registerPage(rel, html, "0.8");
  }

  // 5. Render Guides Index (3 locales) + All Evergreen Research Guides (18+ dynamic)
  for (const locale of LOCALES) {
    const rel = locale === "en" ? "/guides/" : `/${locale}/guides/`;
    const html = renderLayout({
      locale,
      title: `2026 Financial, Tax & Investing Guides (${locale.toUpperCase()}) | NumeraAI`,
      description: "Data-driven guides on European salaries, mortgages, compound ETF investing, FIRE retirement, and freelance pricing.",
      canonicalPath: rel,
      alternates: { en: `${base}/guides/`, pt: `${base}/pt/guides/`, es: `${base}/es/guides/` },
      bodyHtml: renderGuidesIndexBody(locale, guides, cfg),
      cfg,
    });
    registerPage(rel, html, "0.8");
  }

  for (const guide of guides) {
    const rel =
      guide.locale === "en"
        ? `/guides/${guide.slug}/`
        : `/${guide.locale}/guides/${guide.slug}/`;
    const html = renderLayout({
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
    registerPage(rel, html, "0.75");
  }

  // 6. Render Mandatory AdSense / E-E-A-T Trust & Legal Pages (5 × 3 locales = 15 pages)
  const trustKinds = ["about", "methodology", "privacy", "terms", "contact"] as const;
  for (const kind of trustKinds) {
    for (const locale of LOCALES) {
      const rel = locale === "en" ? `/${kind}/` : `/${locale}/${kind}/`;
      const page = renderTrustPageBody(kind, locale, cfg);
      const html = renderLayout({
        locale,
        title: page.title,
        description: page.description,
        canonicalPath: rel,
        alternates: {
          en: `${base}/${kind}/`,
          pt: `${base}/pt/${kind}/`,
          es: `${base}/es/${kind}/`,
        },
        bodyHtml: page.html,
        cfg,
        showTopAd: false,
      });
      registerPage(rel, html, "0.4");
    }
  }

  // 7. Write 404.html, sitemap.xml, robots.txt, ads.txt, manifest.webmanifest, IndexNow key, .nojekyll
  const notFoundHtml = renderLayout({
    locale: "en",
    title: "Page Not Found | NumeraAI",
    description: "Explore our free 2026 financial, salary tax, mortgage, and investing calculators.",
    canonicalPath: "/",
    bodyHtml: `<div class="container section" style="text-align:center"><h1 class="page-h1">404 — Page Not Found</h1><p class="page-intro">Jump back to our free 2026 calculators.</p><a href="${base}/" class="btn btn-primary">Return to NumeraAI Home</a></div>`,
    cfg,
    showTopAd: false,
  });
  fs.writeFileSync(path.join(outDir, "404.html"), notFoundHtml, "utf-8");

  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (e) =>
      `  <url><loc>${e.url}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${e.priority}</priority></url>`
  )
  .join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemapXml, "utf-8");

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${cfg.siteUrl}/sitemap.xml
`;
  fs.writeFileSync(path.join(outDir, "robots.txt"), robotsTxt, "utf-8");

  const pubNumeric = cfg.adsenseClientId.replace(/^ca-/, "");
  const adsTxt = pubNumeric
    ? `google.com, ${pubNumeric}, DIRECT, f08c47fec0942fa0\n`
    : `# Replace pub-0000000000000000 with your Google AdSense Publisher ID via ADSENSE_CLIENT_ID\n# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n`;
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

  // IndexNow verification file
  fs.writeFileSync(path.join(outDir, `${cfg.indexNowKey}.txt`), cfg.indexNowKey, "utf-8");
  // Prevent GitHub Pages Jekyll from ignoring files
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf-8");

  console.log(
    `✅ NumeraAI SSG built ${sitemapEntries.length} static SEO pages into ${outDir}`
  );

  return {
    outDir,
    pageCount: sitemapEntries.length,
    sitemapUrlCount: sitemapEntries.length,
    urls: sitemapEntries.map((e) => e.url),
  };
}

// Run when invoked directly via CLI
if (process.argv[1] && process.argv[1].endsWith("build.ts")) {
  buildStaticSite().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
