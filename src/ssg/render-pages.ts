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
  const localScenarios = scenarios.filter((s) => s.locale === locale).slice(0, 30);
  const localGuides = guides.filter((g) => g.locale === locale).slice(0, 6);
  const sitemapPath =
    locale === "pt" ? `${base}/pt/mapa-do-site/` : locale === "es" ? `${base}/es/mapa-del-sitio/` : `${base}/sitemap/`;

  return `
  <section class="hero">
    <div class="container">
      <div class="eyebrow">${escapeHtml(t.hero_eyebrow)}</div>
      <h1>${escapeHtml(t.hero_title)}</h1>
      <p class="lead">${escapeHtml(t.hero_sub)}</p>

      <!-- Instant Global Search across all 500+ Calculators & Scenarios -->
      <div class="search-box-wrap">
        <input type="search" class="search-input" data-global-search="1" placeholder="${escapeHtml(t.search_placeholder)}" aria-label="${escapeHtml(t.search_placeholder)}" autocomplete="off" />
        <div class="search-results" data-search-results="1" role="listbox"></div>
      </div>

      <div class="hero-cta">
        <a href="#calculators" class="btn btn-primary">${escapeHtml(t.cta_explore)}</a>
        <a href="${prefix}/guides/" class="btn btn-outline">${escapeHtml(t.cta_guides)}</a>
      </div>
    </div>
  </section>

  <section id="calculators" class="section">
    <div class="container">
      <h2 class="section-title">${escapeHtml(t.nav_calculators)} (${TOOLS.length})</h2>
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
              <span>${escapeHtml(t.open_calc)}</span>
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
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:8px">
          <h2 class="section-title" style="margin:0">${escapeHtml(t.related_scenarios)}</h2>
          <a href="${sitemapPath}" style="font-size:0.82rem;font-weight:700;color:var(--emerald)">${escapeHtml(t.nav_sitemap)} →</a>
        </div>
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
            <div class="tool-meta"><span>${escapeHtml(t.read_guide)}</span></div>
          </a>`
          )
          .join("")}
      </div>
    </div>
  </section>`;
}

export function renderHtmlSitemapBody(
  locale: Locale,
  scenarios: PseoScenario[],
  guides: EditorialGuide[],
  cfg: SiteMonetizationConfig
): string {
  const base = cfg.basePath;
  const prefix = localePrefix(locale, base);
  const localGuides = guides.filter((g) => g.locale === locale);
  const title =
    locale === "pt"
      ? "Mapa Completo do Site — Todas as Calculadoras & Cenários"
      : locale === "es"
        ? "Mapa Completo del Sitio — Todas las Calculadoras y Escenarios"
        : "Complete Directory — All Calculators, Countries & Scenarios";

  const scCount = scenarios.filter((s) => s.locale === locale).length;
  const introSub =
    locale === "pt"
      ? `${TOOLS.length} calculadoras · ${scCount} cenários pré-calculados · ${localGuides.length} guias`
      : locale === "es"
        ? `${TOOLS.length} calculadoras · ${scCount} escenarios precalculados · ${localGuides.length} guías`
        : `${TOOLS.length} calculators · ${scCount} pre-calculated scenarios · ${localGuides.length} guides`;

  return `
  <div class="container section">
    <h1 class="page-h1">${escapeHtml(title)}</h1>
    <p class="page-intro">${escapeHtml(introSub)}</p>

    <div style="display:grid;gap:20px">
      ${TOOLS.map((tool) => {
        const scs = scenarios.filter((s) => s.locale === locale && s.toolId === tool.id);
        return `
        <section class="card">
          <h2 style="margin:0 0 10px;font-size:1.1rem;color:var(--navy)">
            <a href="${prefix}/${tool.slugs[locale]}/">${tool.icon} ${escapeHtml(tool.names[locale])}</a>
          </h2>
          ${
            scs.length > 0
              ? `<div class="pill-list">${scs.map((s) => `<a class="pill-link" href="${base}${s.path}/">${escapeHtml(s.h1)}</a>`).join("")}</div>`
              : `<a class="pill-link" href="${prefix}/${tool.slugs[locale]}/">${escapeHtml(tool.names[locale])}</a>`
          }
        </section>`;
      }).join("")}

      <section class="card">
        <h2 style="margin:0 0 10px;font-size:1.1rem;color:var(--navy)">${escapeHtml(UI_TEXT[locale].related_guides)}</h2>
        <div class="pill-list">
          ${localGuides.map((g) => `<a class="pill-link" href="${prefix}/guides/${g.slug}/">${escapeHtml(g.title)}</a>`).join("")}
        </div>
      </section>
    </div>
  </div>`;
}

export function renderGuidesIndexBody(
  locale: Locale,
  guides: EditorialGuide[],
  cfg: SiteMonetizationConfig
): string {
  const t = UI_TEXT[locale];
  const prefix = localePrefix(locale, cfg.basePath);
  const localGuides = guides.filter((g) => g.locale === locale);
  const sub =
    locale === "pt"
      ? "Guias independentes e baseados em matemática real sobre salários europeus, crédito habitação, ETFs, dividendos e FIRE."
      : locale === "es"
        ? "Guías independientes basadas en matemáticas reales sobre salarios europeos, hipotecas, ETFs, dividendos y FIRE."
        : "Independent, formula-backed personal finance, European tax, mortgage, dividend, and investing research.";
  return `
  <div class="container section">
    <h1 class="page-h1">${escapeHtml(t.related_guides)} (2026)</h1>
    <p class="page-intro">${escapeHtml(sub)}</p>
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
          <div class="tool-meta"><span>${escapeHtml(t.read_guide)}</span></div>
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
  const t = UI_TEXT[guide.locale];
  const base = cfg.basePath;
  const prefix = localePrefix(guide.locale, base);
  const tool = getToolById(guide.category);
  const toolUrl = `${prefix}/${tool.slugs[guide.locale]}/`;
  const otherGuides = allGuides
    .filter((g) => g.locale === guide.locale && g.slug !== guide.slug)
    .slice(0, 6);

  return `
  <div class="container">
    <nav class="breadcrumbs">
      <a href="${prefix}/">NumeraAI</a> <span>/</span>
      <a href="${prefix}/guides/">${escapeHtml(t.nav_guides)}</a> <span>/</span>
      <span>${escapeHtml(guide.title)}</span>
    </nav>

    <div class="page-grid">
      <article class="card prose">
        <div class="eyebrow">${guide.readMinutes} min · ${escapeHtml(guide.publishedAt)}</div>
        <h1 class="page-h1">${escapeHtml(guide.title)}</h1>
        <p class="page-intro">${escapeHtml(guide.summary)}</p>

        <div class="kpi emerald" style="margin:18px 0">
          <div class="kpi-label">${guide.locale === "pt" ? "Pontos-Chave" : guide.locale === "es" ? "Puntos Clave" : "Key Takeaways"}</div>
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
            <strong style="font-size:1rem;display:block">${guide.locale === "pt" ? "Simule os Seus Números Agora" : guide.locale === "es" ? "Simula Tus Propios Números Ahora" : "Run Your Own Numbers Instantly"}</strong>
            <span style="font-size:0.82rem;color:#cbd5e1">${escapeHtml(tool.names[guide.locale])}</span>
          </div>
          <a href="${toolUrl}" class="btn btn-emerald">${escapeHtml(t.open_calc)}</a>
        </div>
      </article>

      <aside class="sidebar">
        ${renderAdSlot("sidebar", guide.locale, cfg)}
        <div class="card">
          <h3 style="margin:0 0 10px;font-size:0.95rem;color:var(--navy)">${escapeHtml(t.related_guides)}</h3>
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
  const dict: Record<
    typeof kind,
    Record<Locale, { title: string; description: string; sections: Array<[string, string]> }>
  > = {
    about: {
      en: {
        title: "About NumeraAI — Independent Financial & Tax Calculators",
        description: "NumeraAI builds fast, private, formula-verified financial and tax calculators across 14 countries.",
        sections: [
          ["Our Mission", "NumeraAI delivers transparent, zero-friction financial math across 14 countries (US, UK, Switzerland, Australia, Germany, Portugal, Spain, France, Italy, Belgium, Ireland, Netherlands, Canada, Brazil)."],
          ["How We Stay 100% Free", "NumeraAI is funded through clearly labeled display advertising (Adsterra / web display partners), transparent partner links, and optional Ad-Free Pro passes. Advertisers never influence our formulas."],
        ],
      },
      pt: {
        title: "Sobre o NumeraAI — Calculadoras Financeiras e Fiscais Independentes",
        description: "Conheça a missão do NumeraAI: simuladores rápidos, privados e gratuitos em 14 países.",
        sections: [
          ["A Nossa Missão", "O NumeraAI disponibiliza simuladores transparentes de salário líquido, crédito habitação, dividendos, inflação e FIRE em 14 países, 100% executados no browser do utilizador."],
          ["Como Nos Mantemos Gratuitos", "O projeto é financiado por anúncios web identificados (Adsterra e parceiros display), links de afiliados transparentes e passes opcionais Sem Anúncios."],
        ],
      },
      es: {
        title: "Acerca de NumeraAI — Calculadoras Financieras y Fiscales Independientes",
        description: "Conoce la misión de NumeraAI: simuladores rápidos, privados y gratuitos en 14 países.",
        sections: [
          ["Nuestra Misión", "NumeraAI ofrece calculadoras transparentes de salario neto, hipotecas, dividendos, inflación y FIRE en 14 países ejecutadas 100% en tu navegador."],
          ["Cómo Somos 100% Gratuitos", "El sitio se financia con anuncios web claramente identificados (Adsterra y socios display), enlaces de afiliados y pases opcionales Sin Anuncios."],
        ],
      },
    },
    methodology: {
      en: {
        title: "Editorial Methodology & 2026 Statutory Data Sources | NumeraAI",
        description: "How NumeraAI models 2026 progressive income tax brackets across 14 countries, mortgage amortization, and compounding.",
        sections: [
          ["14-Country Tax & Social Models", "All salary calculators apply 2026 progressive marginal brackets and statutory employee social security caps from IRS (US), HMRC (UK), Swiss Federal/Zurich benchmark (CH), ATO Stage 3 (AU), BMF (DE), Autoridade Tributária (PT), Agencia Tributaria (ES), DGFiP (FR), Agenzia delle Entrate (IT), FPS Finance (BE), Revenue (IE), Belastingdienst (NL), CRA (CA), and Receita Federal (BR)."],
          ["Amortization, Dividends & Inflation", "Mortgages and loans use fixed-rate annuity (PMT) monthly compounding. Compounding and inflation deflate balances by (1 + inflation)^years."],
        ],
      },
      pt: {
        title: "Metodologia & Fontes Fiscais Oficiais 2026 | NumeraAI",
        description: "Como o NumeraAI modela escalões progressivos de 14 países, amortização bancária, dividendos e inflação.",
        sections: [
          ["Tabelas Fiscais de 14 Países", "Os simuladores salariais aplicam escalões progressivos oficiais de 2026 (Autoridade Tributária PT, Receita Federal BR, Zurique CH, BMF DE, Agencia Tributaria ES, IRS EUA, HMRC UK, ATO Austrália e restantes países da UE)."],
          ["Fórmulas Financeiras", "Créditos usam sistema francês de amortização (PMT) com capitalização mensal; juros compostos e inflação descontam o poder de compra por (1 + inflação)^anos."],
        ],
      },
      es: {
        title: "Metodología y Fuentes Fiscales Oficiales 2026 | NumeraAI",
        description: "Cómo modela NumeraAI tramos progresivos de 14 países, amortización hipotecaria, dividendos e inflación.",
        sections: [
          ["Modelos Fiscales de 14 Países", "Todas las calculadoras salariales aplican tramos progresivos publicados de 2026 (Agencia Tributaria ES, Suiza, Alemania, Portugal, EE.UU., Reino Unido, Australia, Francia, Italia, Bélgica, Irlanda, Países Bajos, Canadá y Brasil)."],
          ["Fórmulas Financieras", "Las hipotecas emplean el sistema francés de cuotas constantes (PMT); la inflación descuenta el valor real por (1 + inflación)^años."],
        ],
      },
    },
    privacy: {
      en: {
        title: "Privacy Policy & EU GDPR Cookie Notice | NumeraAI",
        description: "NumeraAI privacy policy, local browser execution guarantee, and EU GDPR advertising cookie notice.",
        sections: [
          ["Calculator Inputs Stay in Your Browser", "All financial figures stay strictly inside your device's browser. NumeraAI uses zero external AI APIs and never stores or sells personal calculations."],
          ["Advertising & EU GDPR Consent", "To keep NumeraAI 100% free, third-party display networks including Adsterra (and optional web ad partners) may use cookies or anonymous identifiers. Manage preferences anytime via 'Cookie Settings' in the footer."],
          ["Your Rights (GDPR / CCPA)", `Contact ${cfg.contactEmail} for any privacy or consent requests.`],
        ],
      },
      pt: {
        title: "Política de Privacidade & Cookies RGPD | NumeraAI",
        description: "Política de privacidade do NumeraAI, processamento 100% local no browser e transparência de cookies de publicidade.",
        sections: [
          ["Os Seus Números Nunca Saem do Browser", "Todos os cálculos correm localmente no seu dispositivo sem APIs externas de IA. Não guardamos nem vendemos os seus dados financeiros."],
          ["Publicidade & Consentimento RGPD", "Para manter o NumeraAI gratuito, redes de anúncios como a Adsterra podem usar cookies ou identificadores anónimos. Pode gerir preferências em 'Gerir Cookies' no rodapé."],
          ["Os Seus Direitos RGPD", `Para questões de privacidade, contacte ${cfg.contactEmail}.`],
        ],
      },
      es: {
        title: "Política de Privacidad y Cookies RGPD | NumeraAI",
        description: "Política de privacidad de NumeraAI, cálculo 100% local en navegador y aviso de cookies publicitarias.",
        sections: [
          ["Tus Datos Se Quedan en Tu Navegador", "Todos los cálculos se ejecutan localmente sin APIs externas. No almacenamos ni vendemos tus cifras financieras personales."],
          ["Publicidad y Consentimiento RGPD", "Para mantener NumeraAI gratuito, redes publicitarias como Adsterra pueden utilizar cookies. Gestiona tus preferencias en 'Gestionar Cookies' en el pie de página."],
          ["Tus Derechos RGPD", `Para cualquier consulta de privacidad escribe a ${cfg.contactEmail}.`],
        ],
      },
    },
    terms: {
      en: {
        title: "Terms of Use & Financial Disclaimer | NumeraAI",
        description: "Educational disclaimer and partner disclosure for NumeraAI calculators.",
        sections: [
          ["Educational Use Only", "All calculators, charts, and guides are strictly educational and do not constitute licensed tax, legal, or investment advice."],
          ["Partner Disclosure", "Links marked rel='sponsored' may generate partner commissions at no extra cost to you."],
        ],
      },
      pt: {
        title: "Termos de Utilização & Aviso Legal | NumeraAI",
        description: "Aviso legal educativo e transparência de afiliados do NumeraAI.",
        sections: [
          ["Fins Estritamente Educativos", "Os simuladores e guias têm caráter informativo e não substituem aconselhamento fiscal, jurídico ou financeiro certificado."],
          ["Transparência de Parceiros", "Links identificados como patrocinados podem gerar comissão de parceiro sem custo adicional para si."],
        ],
      },
      es: {
        title: "Términos de Uso y Aviso Legal | NumeraAI",
        description: "Aviso educativo y política de enlaces de afiliado de NumeraAI.",
        sections: [
          ["Uso Estrictamente Educativo", "Las calculadoras y guías tienen fines informativos y no constituyen asesoramiento fiscal o financiero regulado."],
          ["Divulgación de Socios", "Los enlaces patrocinados pueden generar comisión sin coste adicional para el usuario."],
        ],
      },
    },
    contact: {
      en: {
        title: "Contact NumeraAI — Editorial & Partnerships",
        description: "Reach the NumeraAI team for tax bracket updates, bug reports, or direct sponsorships.",
        sections: [
          ["Editorial & Corrections", `Spotted a regional tax update or want a new country added? Email ${cfg.contactEmail}.`],
          ["Direct Sponsorships", `Regulated fintech or broker sponsorship inquiries: ${cfg.contactEmail}.`],
        ],
      },
      pt: {
        title: "Contacto NumeraAI — Editorial & Parcerias",
        description: "Contacte a equipa NumeraAI para atualizações fiscais, sugestões ou parcerias.",
        sections: [
          ["Sugestões & Atualizações Fiscais", `Encontrou uma atualização fiscal ou quer sugerir um país? Escreva para ${cfg.contactEmail}.`],
          ["Parcerias Comerciais", `Para parcerias com bancos ou corretoras reguladas: ${cfg.contactEmail}.`],
        ],
      },
      es: {
        title: "Contacto NumeraAI — Editorial y Alianzas",
        description: "Contacta con el equipo de NumeraAI para actualizaciones fiscales o patrocinios.",
        sections: [
          ["Actualizaciones Fiscales", `¿Deseas sugerir un país o actualización fiscal? Escribe a ${cfg.contactEmail}.`],
          ["Patrocinios Directos", `Para alianzas con entidades reguladas: ${cfg.contactEmail}.`],
        ],
      },
    },
  };

  const entry = dict[kind][locale];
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
