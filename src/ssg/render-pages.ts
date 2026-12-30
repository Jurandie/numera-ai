import type { Locale, SiteMonetizationConfig } from "../config/monetization.js";
import { localePrefix, UI_TEXT } from "../core/i18n.js";
import type { EditorialGuide } from "../data/guides.js";
import type { PseoScenario } from "../data/pseo.js";
import { getToolById, TOOLS } from "../data/tools.js";
import { escapeHtml, renderAdSlot } from "./layout.js";

export function renderHomePageBody(
  locale: Locale,
  scenarios: PseoScenario[],
  guides: EditorialGuide[],
  cfg: SiteMonetizationConfig
): string {
  const t = UI_TEXT[locale];
  const base = cfg.basePath;
  const prefix = localePrefix(locale, base);
  const localScenarios = scenarios.filter((s) => s.locale === locale).slice(0, 24);
  const localGuides = guides.filter((g) => g.locale === locale).slice(0, 6);

  return `
  <section class="hero">
    <div class="container">
      <div class="eyebrow">${escapeHtml(t.hero_eyebrow)}</div>
      <h1>${escapeHtml(t.hero_title)}</h1>
      <p class="lead">${escapeHtml(t.hero_sub)}</p>
      <div class="hero-cta">
        <a href="#calculators" class="btn btn-primary">${escapeHtml(t.cta_explore)}</a>
        <a href="${prefix}/guides/" class="btn btn-outline">${escapeHtml(t.cta_guides)}</a>
      </div>
    </div>
  </section>

  <section id="calculators" class="section">
    <div class="container">
      <h2 class="section-title">${escapeHtml(t.nav_calculators)} (8)</h2>
      <div class="tools-grid">
        ${TOOLS.map(
          (tool) => `
          <a href="${prefix}/${tool.slugs[locale]}/" class="card tool-card">
            <div>
              <div class="tool-icon">${tool.icon}</div>
              <h3>${escapeHtml(tool.names[locale])}</h3>
              <p>${escapeHtml(tool.shortDesc[locale])}</p>
            </div>
            <div class="tool-meta">
              <span>${escapeHtml(tool.rpmBadge)}</span>
              <span>Open →</span>
            </div>
          </a>`
        ).join("")}
      </div>
    </div>
  </section>

  <div class="container">${renderAdSlot("mid", locale, cfg)}</div>

  <section class="section">
    <div class="container">
      <div class="card">
        <h2 class="section-title" style="margin-bottom:8px">${escapeHtml(t.related_scenarios)}</h2>
        <div class="pill-list">
          ${localScenarios
            .map(
              (sc) =>
                `<a class="pill-link" href="${base}${sc.path}/">${escapeHtml(sc.h1)}</a>`
            )
            .join("")}
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <h2 class="section-title">${escapeHtml(t.related_guides)}</h2>
      <div class="tools-grid">
        ${localGuides
          .map(
            (g) => `
          <a href="${prefix}/guides/${g.slug}/" class="card tool-card">
            <div>
              <div class="partner-badge">${g.readMinutes} min · ${escapeHtml(g.publishedAt)}</div>
              <h3 style="margin-top:8px">${escapeHtml(g.title)}</h3>
              <p>${escapeHtml(g.summary)}</p>
            </div>
            <div class="tool-meta"><span>Read Guide →</span></div>
          </a>`
          )
          .join("")}
      </div>
    </div>
  </section>`;
}

export function renderGuidesIndexBody(
  locale: Locale,
  guides: EditorialGuide[],
  cfg: SiteMonetizationConfig
): string {
  const t = UI_TEXT[locale];
  const prefix = localePrefix(locale, cfg.basePath);
  const localGuides = guides.filter((g) => g.locale === locale);
  return `
  <div class="container section">
    <h1 class="page-h1">${escapeHtml(t.related_guides)} (2026)</h1>
    <p class="page-intro">Independent, formula-backed personal finance, European tax, mortgage, and investing research.</p>
    <div class="tools-grid">
      ${localGuides
        .map(
          (g) => `
        <a href="${prefix}/guides/${g.slug}/" class="card tool-card">
          <div>
            <div class="partner-badge">${g.readMinutes} min · ${escapeHtml(g.publishedAt)}</div>
            <h3 style="margin-top:8px">${escapeHtml(g.title)}</h3>
            <p>${escapeHtml(g.summary)}</p>
          </div>
          <div class="tool-meta"><span>Open Research →</span></div>
        </a>`
        )
        .join("")}
    </div>
  </div>`;
}

export function renderGuideDetailBody(
  guide: EditorialGuide,
  allGuides: EditorialGuide[],
  cfg: SiteMonetizationConfig
): string {
  const base = cfg.basePath;
  const prefix = localePrefix(guide.locale, base);
  const tool = getToolById(guide.category);
  const toolUrl = `${prefix}/${tool.slugs[guide.locale]}/`;
  const otherGuides = allGuides
    .filter((g) => g.locale === guide.locale && g.slug !== guide.slug)
    .slice(0, 5);

  return `
  <div class="container">
    <nav class="breadcrumbs">
      <a href="${prefix}/">NumeraAI</a> <span>/</span>
      <a href="${prefix}/guides/">Guides</a> <span>/</span>
      <span>${escapeHtml(guide.title)}</span>
    </nav>

    <div class="page-grid">
      <article class="card prose">
        <div class="eyebrow">${guide.readMinutes} min read · Updated ${escapeHtml(guide.publishedAt)}</div>
        <h1 class="page-h1">${escapeHtml(guide.title)}</h1>
        <p class="page-intro">${escapeHtml(guide.summary)}</p>

        <div class="kpi emerald" style="margin:18px 0">
          <div class="kpi-label">Key Takeaways</div>
          <ul style="margin:8px 0 0;padding-left:18px;font-size:0.88rem;color:#064e3b">
            ${guide.keyTakeaways.map((k) => `<li>${escapeHtml(k)}</li>`).join("")}
          </ul>
        </div>

        ${guide.sections
          .map(
            (sec, idx) => `
          <h2>${escapeHtml(sec.heading)}</h2>
          ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          ${idx === 0 ? renderAdSlot("mid", guide.locale, cfg) : ""}`
          )
          .join("")}

        <div style="margin-top:26px;padding:18px;border-radius:14px;background:var(--navy);color:#fff;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px">
          <div>
            <strong style="font-size:1rem;display:block">Run Your Own Numbers Instantly</strong>
            <span style="font-size:0.82rem;color:#cbd5e1">${escapeHtml(tool.names[guide.locale])}</span>
          </div>
          <a href="${toolUrl}" class="btn btn-emerald">Launch Free Calculator →</a>
        </div>
      </article>

      <aside class="sidebar">
        ${renderAdSlot("sidebar", guide.locale, cfg)}
        <div class="card">
          <h3 style="margin:0 0 10px;font-size:0.95rem;color:var(--navy)">More Research Guides</h3>
          <ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;font-size:0.83rem">
            ${otherGuides
              .map(
                (og) =>
                  `<li><a href="${prefix}/guides/${og.slug}/" style="font-weight:700;color:var(--navy)">${escapeHtml(og.title)}</a></li>`
              )
              .join("")}
          </ul>
        </div>
      </aside>
    </div>
  </div>`;
}

export function renderTrustPageBody(
  kind: "about" | "methodology" | "privacy" | "terms" | "contact",
  locale: Locale,
  cfg: SiteMonetizationConfig
): { title: string; description: string; html: string } {
  const map: Record<typeof kind, { title: string; description: string; sections: Array<[string, string]> }> = {
    about: {
      title: "About NumeraAI — Independent Financial & Tax Calculators",
      description: "Learn about NumeraAI's mission to make transparent global salary, mortgage, tax, and compound wealth math free for everyone.",
      sections: [
        [
          "Our Mission",
          "NumeraAI builds fast, transparent, formula-verified financial and tax calculators for individuals, families, remote workers, and freelancers across Europe, North America, and Latin America.",
        ],
        [
          "How We Stay 100% Free",
          "NumeraAI is funded through clearly labeled display advertising (Google AdSense), transparent partner links, and optional Ad-Free Pro passes. Advertisers and partners never influence our mathematical formulas or calculation outputs.",
        ],
      ],
    },
    methodology: {
      title: "Editorial Methodology & 2026 Statutory Data Sources | NumeraAI",
      description: "How NumeraAI models 2026 progressive income tax brackets, social security caps, mortgage amortization, and inflation-adjusted compounding.",
      sections: [
        [
          "Income Tax & Social Security Sources",
          "All 10 country salary calculators use progressive marginal bracket algorithms calibrated to published 2026 statutory schedules from IRS (US), HMRC (UK), BMF (Germany), Autoridade Tributária (Portugal), Agencia Tributaria (Spain), DGFiP (France), Revenue Ireland, Belastingdienst (Netherlands), CRA (Canada), and Receita Federal (Brazil).",
        ],
        [
          "Mortgage & Compounding Formulas",
          "Loan and mortgage installments use standard fixed-rate annuity (PMT) amortization with monthly compounding. Compound interest models monthly compounding with explicit real purchasing-power deflation (1 + inflation)^t.",
        ],
      ],
    },
    privacy: {
      title: "Privacy Policy & EU GDPR Cookie Notice | NumeraAI",
      description: "NumeraAI privacy policy, EU GDPR consent controls, Google AdSense cookie disclosure, and zero personal data selling commitment.",
      sections: [
        [
          "Calculator Inputs Stay in Your Browser",
          "All salary, mortgage, investment, and tax calculations execute locally inside your browser. We do not store or sell your personal financial figures.",
        ],
        [
          "Advertising, Analytics & EU GDPR Consent",
          "With your explicit consent via our Cookie Banner, third-party vendors including Google (Google AdSense) may use cookies to serve relevant ads based on prior visits. You may opt out or switch to Essential Only cookies anytime via the 'Cookie Settings' link in the footer, or visit Google Ads Settings (https://adssettings.google.com).",
        ],
        [
          "Your Rights (GDPR / CCPA)",
          `You have the right to withdraw consent, request deletion, or ask privacy questions at any time by contacting ${cfg.contactEmail}.`,
        ],
      ],
    },
    terms: {
      title: "Terms of Use & Financial Disclaimer | NumeraAI",
      description: "Educational disclaimer and terms of use for NumeraAI financial calculators and AI strategy summaries.",
      sections: [
        [
          "Educational Use Only (Not Financial or Tax Advice)",
          "All calculators, charts, guides, and AI-generated optimization insights on NumeraAI are provided strictly for informational and educational planning purposes. Individual tax liability depends on personal deductions, marital status, regional surcharges, and credits.",
        ],
        [
          "Affiliate & Sponsored Disclosure",
          "Certain pages contain partner comparison links marked with rel='sponsored'. If you open an account through a partner link, NumeraAI may earn a referral fee at zero additional cost to you.",
        ],
      ],
    },
    contact: {
      title: "Contact NumeraAI — Editorial, Data Corrections & Partnerships",
      description: "Reach the NumeraAI editorial team for statutory tax updates, bug reports, or advertising partnerships.",
      sections: [
        [
          "Editorial & Data Updates",
          `Spotted a regional tax change or want a new country calculator added? Contact our team at ${cfg.contactEmail}.`,
        ],
        [
          "Sponsorships & Direct Ads",
          `For regulated financial institutions or fintech direct sponsorships, reach out via ${cfg.contactEmail} with your target country and category.`,
        ],
      ],
    },
  };

  const entry = map[kind];
  const html = `
  <div class="container section">
    <article class="card prose" style="max-width:820px;margin:0 auto">
      <div class="eyebrow">NumeraAI · ${locale.toUpperCase()}</div>
      <h1 class="page-h1">${escapeHtml(entry.title)}</h1>
      ${entry.sections.map(([h, p]) => `<h2>${escapeHtml(h)}</h2><p>${escapeHtml(p)}</p>`).join("")}
    </article>
  </div>`;

  return { title: entry.title, description: entry.description, html };
}
