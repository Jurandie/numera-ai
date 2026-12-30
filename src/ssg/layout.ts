import type { Locale, SiteMonetizationConfig } from "../config/monetization.js";
import { localePrefix, UI_TEXT } from "../core/i18n.js";

export function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderAdSlot(
  position: "top" | "mid" | "sidebar" | "bottom",
  locale: Locale,
  cfg: SiteMonetizationConfig
): string {
  const label = UI_TEXT[locale].ad_label;
  const slotId = cfg.adsenseSlots[position] || "";
  const hasLiveAdsense = Boolean(cfg.adsenseClientId && slotId);

  let innerHtml = "";

  if (cfg.adsterra.enabled) {
    if (position === "top") {
      const b = cfg.adsterra.topBanner728;
      innerHtml = `
      <div class="ad-frame-wrap">
        <script>
          atOptions = {
            'key' : '${b.key}',
            'format' : 'iframe',
            'height' : ${b.height},
            'width' : ${b.width},
            'params' : {}
          };
        </script>
        <script data-cfasync="false" src="${b.scriptUrl}"></script>
      </div>`;
    } else if (position === "sidebar") {
      const b = cfg.adsterra.sidebarBanner300;
      innerHtml = `
      <div class="ad-frame-wrap">
        <script>
          atOptions = {
            'key' : '${b.key}',
            'format' : 'iframe',
            'height' : ${b.height},
            'width' : ${b.width},
            'params' : {}
          };
        </script>
        <script data-cfasync="false" src="${b.scriptUrl}"></script>
      </div>`;
    } else if (position === "mid" || position === "bottom") {
      const n = cfg.adsterra.midNative;
      innerHtml = `
      <div class="ad-native-wrap">
        <script async fetchpriority="high" data-cfasync="false" src="${n.scriptUrl}"></script>
        <div id="${n.containerId}"></div>
      </div>`;
    }
  } else if (hasLiveAdsense) {
    innerHtml = `<ins class="adsbygoogle" style="display:block;width:100%" data-ad-client="${escapeHtml(cfg.adsenseClientId)}" data-ad-slot="${escapeHtml(slotId)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
  } else {
    innerHtml = `<div class="ad-slot-placeholder">Display Ad Slot (${position.toUpperCase()})</div>`;
  }

  return `
  <aside class="ad-slot ad-slot-${position}" data-ad-position="${position}" aria-label="${escapeHtml(label)}">
    <div class="ad-slot-label">${escapeHtml(label)}</div>
    ${innerHtml}
  </aside>`;
}

export interface PageShellParams {
  locale: Locale;
  title: string;
  description: string;
  canonicalPath: string; // without basePath, e.g. "/" or "/pt/salario/portugal-35000/"
  alternates?: Partial<Record<Locale, string>>;
  jsonLd?: Array<Record<string, unknown>>;
  bodyHtml: string;
  cfg: SiteMonetizationConfig;
  showTopAd?: boolean;
  assetVersion?: string;
}

export function renderLayout(p: PageShellParams): string {
  const t = UI_TEXT[p.locale];
  const base = p.cfg.basePath;
  const cleanRel = p.canonicalPath.startsWith("/") ? p.canonicalPath : `/${p.canonicalPath}`;
  const canonicalUrl = `${p.cfg.siteUrl}${cleanRel === "/" ? "/" : cleanRel}`;

  const homeUrl = `${localePrefix(p.locale, base)}/`;
  const guidesUrl = `${localePrefix(p.locale, base)}/guides/`;
  const methodUrl = `${localePrefix(p.locale, base)}/methodology/`;
  const aboutUrl = `${localePrefix(p.locale, base)}/about/`;
  const privacyUrl = `${localePrefix(p.locale, base)}/privacy/`;
  const termsUrl = `${localePrefix(p.locale, base)}/terms/`;
  const contactUrl = `${localePrefix(p.locale, base)}/contact/`;

  const altEn = p.alternates?.en ?? `${base}/`;
  const altPt = p.alternates?.pt ?? `${base}/pt/`;
  const altEs = p.alternates?.es ?? `${base}/es/`;

  const hreflangTags = [
    `<link rel="alternate" hreflang="en" href="${p.cfg.siteUrl}${altEn.replace(base, "")}" />`,
    `<link rel="alternate" hreflang="pt" href="${p.cfg.siteUrl}${altPt.replace(base, "")}" />`,
    `<link rel="alternate" hreflang="es" href="${p.cfg.siteUrl}${altEs.replace(base, "")}" />`,
    `<link rel="alternate" hreflang="x-default" href="${p.cfg.siteUrl}${altEn.replace(base, "")}" />`,
  ].join("\n    ");

  const ldScripts = (p.jsonLd ?? [])
    .map(
      (obj) =>
        `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`
    )
    .join("\n    ");

  const runtimeCfg = JSON.stringify({
    locale: p.locale,
    basePath: base,
    adsenseClientId: p.cfg.adsenseClientId,
    ga4MeasurementId: p.cfg.ga4MeasurementId,
    stripeProMonthlyUrl: p.cfg.stripeProMonthlyUrl,
    stripeProAnnualUrl: p.cfg.stripeProAnnualUrl,
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="${p.locale}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="google-site-verification" content="CNsWF0J3ZGBBBnHoQifDstwsNOTsO83r8a51blcri_E" />
    <meta name="msvalidate.01" content="95206EBC2ACF0A1695CA171EC1C919D3" />
    <title>${escapeHtml(p.title)}</title>
    <meta name="description" content="${escapeHtml(p.description)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    ${hreflangTags}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${escapeHtml(p.cfg.siteName)}" />
    <meta property="og:title" content="${escapeHtml(p.title)}" />
    <meta property="og:description" content="${escapeHtml(p.description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#0b1f3a" />
    <link rel="manifest" href="${base}/manifest.webmanifest" />
    <link rel="alternate" type="application/rss+xml" title="NumeraAI Financial Research Feed" href="${p.cfg.siteUrl}/feed.xml" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="${base}/assets/styles.css${p.assetVersion ? `?v=${p.assetVersion}` : ""}" />
    ${ldScripts}
  </head>
  <body>
    <header class="site-header">
      <div class="container header-inner">
        <a href="${homeUrl}" class="brand">
          <span class="brand-mark">N%</span>
          <span>Numera<em>AI</em></span>
        </a>

        <nav class="nav-links" aria-label="Primary">
          <a href="${homeUrl}#calculators">${escapeHtml(t.nav_calculators)}</a>
          <a href="${guidesUrl}">${escapeHtml(t.nav_guides)}</a>
          <a href="${methodUrl}">${escapeHtml(t.nav_methodology)}</a>
          <a href="${p.locale === "pt" ? `${base}/pt/mapa-do-site/` : p.locale === "es" ? `${base}/es/mapa-del-sitio/` : `${base}/sitemap/`}">${escapeHtml(t.nav_sitemap)}</a>
        </nav>

        <div class="header-actions">
          <div class="lang-pills" aria-label="Language switcher">
            <a href="${altEn}" class="${p.locale === "en" ? "active" : ""}">EN</a>
            <a href="${altPt}" class="${p.locale === "pt" ? "active" : ""}">PT</a>
            <a href="${altEs}" class="${p.locale === "es" ? "active" : ""}">ES</a>
          </div>
          <button type="button" class="btn btn-primary btn-sm btn-pro" data-open-pro="1">✨ <span class="pro-label-full">${escapeHtml(t.nav_pro)}</span><span class="pro-label-short">Pro</span></button>
        </div>
      </div>
    </header>
    <nav class="mobile-nav" aria-label="Mobile navigation">
      <a href="${homeUrl}#calculators">${escapeHtml(t.nav_calculators)} (12)</a>
      <a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "salario-liquido" : p.locale === "es" ? "salario-neto" : "salary-after-tax"}/">${p.locale === "pt" ? "Salário Líquido" : p.locale === "es" ? "Salario Neto" : "Salary Tax"}</a>
      <a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "credito-habitacao" : p.locale === "es" ? "calculadora-hipoteca" : "mortgage-calculator"}/">${p.locale === "pt" ? "Crédito" : p.locale === "es" ? "Hipoteca" : "Mortgage"}</a>
      <a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "calculadora-dividendos" : p.locale === "es" ? "calculadora-dividendos" : "dividend-income-calculator"}/">${p.locale === "pt" ? "Dividendos" : p.locale === "es" ? "Dividendos" : "Dividends"}</a>
      <a href="${guidesUrl}">${escapeHtml(t.nav_guides)}</a>
      <a href="${p.locale === "pt" ? `${base}/pt/mapa-do-site/` : p.locale === "es" ? `${base}/es/mapa-del-sitio/` : `${base}/sitemap/`}">${escapeHtml(t.nav_sitemap)}</a>
    </nav>

    ${p.showTopAd !== false ? `<div class="container">${renderAdSlot("top", p.locale, p.cfg)}</div>` : ""}

    <main>
      ${p.bodyHtml}
    </main>

    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-col">
            <a href="${homeUrl}" class="brand" style="color:#fff">
              <span class="brand-mark" style="background:#047857">N%</span>
              <span>Numera<em style="color:#6ee7b7">AI</em></span>
            </a>
            <p style="margin:12px 0 0;font-size:0.82rem;line-height:1.6;max-width:440px;">
              ${escapeHtml(t.footer_disclaimer)}
            </p>
            <p style="margin:10px 0 0;font-size:0.75rem;color:#94a3b8;">
              ${escapeHtml(t.affiliate_disclosure)}
            </p>
          </div>
          <div class="footer-col">
            <h4>${escapeHtml(t.nav_calculators)}</h4>
            <ul>
              <li><a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "salario-liquido" : p.locale === "es" ? "salario-neto" : "salary-after-tax"}/">${p.locale === "pt" ? "Salário Líquido (14 Países)" : p.locale === "es" ? "Salario Neto (14 Países)" : "Salary After Tax (14 Countries)"}</a></li>
              <li><a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "comparar-propostas-salario" : p.locale === "es" ? "comparar-ofertas-salario" : "compare-job-offers"}/">${p.locale === "pt" ? "Comparar Propostas Internacionais" : p.locale === "es" ? "Comparar Ofertas Internacionales" : "International Offer Comparison"}</a></li>
              <li><a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "credito-habitacao" : p.locale === "es" ? "calculadora-hipoteca" : "mortgage-calculator"}/">${p.locale === "pt" ? "Crédito Habitação & Euribor" : p.locale === "es" ? "Hipoteca y Estrés Euríbor" : "Mortgage & Euribor Stress Test"}</a></li>
              <li><a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "juros-compostos" : p.locale === "es" ? "interes-compuesto" : "compound-interest"}/">${p.locale === "pt" ? "Juros Compostos & Inflação" : p.locale === "es" ? "Interés Compuesto e Inflación" : "Compound Interest & Inflation"}</a></li>
              <li><a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "calculadora-dividendos" : p.locale === "es" ? "calculadora-dividendos" : "dividend-income-calculator"}/">${p.locale === "pt" ? "Renda Passiva em Dividendos" : p.locale === "es" ? "Renta Pasiva en Dividendos" : "Dividend Passive Income (DRIP)"}</a></li>
              <li><a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "reforma-fire" : p.locale === "es" ? "retiro-fire" : "fire-retirement"}/">${p.locale === "pt" ? "Reforma Antecipada FIRE" : p.locale === "es" ? "Retiro Anticipado FIRE" : "FIRE Early Retirement"}</a></li>
              <li><a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "meta-de-poupanca" : p.locale === "es" ? "meta-de-ahorro" : "savings-goal-calculator"}/">${p.locale === "pt" ? "Plano de Meta de Poupança" : p.locale === "es" ? "Plan de Meta de Ahorro" : "Savings Goal Planner"}</a></li>
              <li><a href="${localePrefix(p.locale, base)}/${p.locale === "pt" ? "calculadora-inflacao" : p.locale === "es" ? "calculadora-inflacion" : "inflation-calculator"}/">${p.locale === "pt" ? "Inflação & Poder de Compra" : p.locale === "es" ? "Inflación y Poder Adquisitivo" : "Inflation Purchasing Power"}</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>${escapeHtml(t.footer_trust)}</h4>
            <ul>
              <li><a href="${aboutUrl}">${escapeHtml(t.footer_about)}</a></li>
              <li><a href="${methodUrl}">${escapeHtml(t.footer_methodology)}</a></li>
              <li><a href="${privacyUrl}">${escapeHtml(t.footer_privacy)}</a></li>
              <li><a href="${termsUrl}">${escapeHtml(t.footer_terms)}</a></li>
              <li><a href="${contactUrl}">${escapeHtml(t.footer_contact)}</a></li>
              <li><a href="${p.locale === "pt" ? `${base}/pt/mapa-do-site/` : p.locale === "es" ? `${base}/es/mapa-del-sitio/` : `${base}/sitemap/`}">${escapeHtml(t.nav_sitemap)}</a></li>
              <li><button type="button" data-open-consent="1" style="background:none;border:none;padding:0;color:#6ee7b7;font:inherit;cursor:pointer;">${escapeHtml(t.cookie_manage)}</button></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 NumeraAI · ${escapeHtml(t.tagline)}</span>
          <span>EN · PT · ES · Sitemap & IndexNow Enabled</span>
        </div>
      </div>
    </footer>

    <!-- EU GDPR Cookie Consent Banner -->
    <div id="gdpr-banner" class="cookie-banner" role="dialog" aria-label="Cookie consent">
      <div class="cookie-text">
        <strong>${escapeHtml(t.cookie_title)}</strong>
        <p>${escapeHtml(t.cookie_body)} <a href="${privacyUrl}" style="color:#6ee7b7;text-decoration:underline">${escapeHtml(t.footer_privacy)}</a></p>
      </div>
      <div class="cookie-actions">
        <button type="button" class="btn btn-outline btn-sm" data-consent="essential">${escapeHtml(t.cookie_reject)}</button>
        <button type="button" class="btn btn-emerald btn-sm" data-consent="accepted">${escapeHtml(t.cookie_accept)}</button>
      </div>
    </div>

    <!-- Self-Serve Pro Ad-Free Modal -->
    <div id="pro-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="NumeraAI Pro">
      <div class="modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
          <span class="eyebrow" style="margin:0">✨ NumeraAI Pro</span>
          <button type="button" data-close-pro="1" style="background:none;border:none;font-size:1.3rem;cursor:pointer;color:#64748b">&times;</button>
        </div>
        <h2 style="margin:12px 0 6px;font-size:1.35rem;color:var(--navy)">${escapeHtml(t.pro_modal_title)}</h2>
        <p style="margin:0 0 18px;font-size:0.87rem;color:var(--ink-soft)">${escapeHtml(t.pro_modal_sub)}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
          <div class="kpi" style="text-align:center">
            <div class="kpi-label">${escapeHtml(t.pro_monthly)}</div>
            <div class="kpi-value" style="color:var(--navy)">€7</div>
            <div class="kpi-sub">${escapeHtml(t.pro_per_mo)}</div>
          </div>
          <div class="kpi emerald" style="text-align:center">
            <div class="kpi-label">${escapeHtml(t.pro_annual)}</div>
            <div class="kpi-value">€29</div>
            <div class="kpi-sub">${escapeHtml(t.pro_per_yr)}</div>
          </div>
        </div>
        <div style="display:grid;gap:8px">
          <a id="pro-annual-cta" href="${escapeHtml(p.cfg.stripeProAnnualUrl || "#activate-pro")}" target="${p.cfg.stripeProAnnualUrl ? "_blank" : "_self"}" rel="noopener" class="btn btn-emerald" data-pro-checkout="annual">${escapeHtml(t.pro_cta_annual)}</a>
          <a id="pro-monthly-cta" href="${escapeHtml(p.cfg.stripeProMonthlyUrl || "#activate-pro")}" target="${p.cfg.stripeProMonthlyUrl ? "_blank" : "_self"}" rel="noopener" class="btn btn-primary" data-pro-checkout="monthly">${escapeHtml(t.pro_cta_monthly)}</a>
          <button type="button" class="btn btn-outline btn-sm" data-toggle-pro-preview="1">${escapeHtml(t.pro_preview_on)}</button>
        </div>
      </div>
    </div>

    <script>window.__NUMERA_CFG__ = ${runtimeCfg};</script>
    <script src="${base}/assets/app.js${p.assetVersion ? `?v=${p.assetVersion}` : ""}" defer></script>
  </body>
</html>`;
}
