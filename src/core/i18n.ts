import type { Locale } from "../config/monetization.js";

export const LOCALES: Locale[] = ["en", "pt", "es"];

export function localePrefix(locale: Locale, basePath: string): string {
  return locale === "en" ? `${basePath}` : `${basePath}/${locale}`;
}

export function formatMoney(amount: number, symbol = "€", locale: Locale = "en"): string {
  const intlLocale = locale === "pt" ? "pt-PT" : locale === "es" ? "es-ES" : "en-US";
  const formatted = new Intl.NumberFormat(intlLocale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(Number(amount) || 0));
  return locale === "en" ? `${symbol}${formatted}` : `${formatted} ${symbol}`;
}

export function formatMoneyExact(amount: number, symbol = "€", locale: Locale = "en"): string {
  const intlLocale = locale === "pt" ? "pt-PT" : locale === "es" ? "es-ES" : "en-US";
  const formatted = new Intl.NumberFormat(intlLocale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
  return locale === "en" ? `${symbol}${formatted}` : `${formatted} ${symbol}`;
}

export const UI_TEXT: Record<Locale, Record<string, string>> = {
  en: {
    tagline: "Global Financial, Tax & AI Decision Calculators",
    nav_calculators: "Calculators",
    nav_guides: "Guides",
    nav_methodology: "Methodology",
    nav_pro: "Go Ad-Free Pro",
    hero_eyebrow: "Free · Instant · 10 Countries · AI-Enhanced",
    hero_title: "Precision Financial & Tax Calculators Built for Real-World Decisions.",
    hero_sub:
      "Calculate net salary across 10 countries, stress-test mortgages, simulate compound wealth, plan FIRE retirement, and unlock personalized AI optimization insights — 100% free on the web.",
    cta_explore: "Explore All 8 Calculators",
    cta_guides: "Read 2026 Research Guides",
    ad_label: "Advertisement",
    affiliate_disclosure:
      "Disclosure: NumeraAI is supported by display ads and partner links. We may earn a commission at no extra cost to you. Formulas remain 100% independent.",
    ai_title: "AI Financial Strategy Optimizer",
    ai_btn: "Refresh AI Analysis",
    export_csv: "Export CSV",
    print_pdf: "Print / Save PDF",
    copy_link: "Copy Scenario Link",
    related_scenarios: "Popular Pre-Calculated Scenarios",
    related_guides: "In-Depth Financial Guides",
    faq_heading: "Frequently Asked Questions",
    footer_disclaimer:
      "NumeraAI provides educational financial and tax estimators based on published 2026 statutory rates. Verify final figures with a licensed accountant or financial institution.",
    cookie_title: "Your Privacy & Cookie Preferences",
    cookie_body:
      "We use essential storage to remember your preferences and advertising/analytics cookies (including Adsterra & display partners) to keep NumeraAI 100% free.",
    cookie_accept: "Accept All",
    cookie_reject: "Essential Only",
    cookie_manage: "Cookie Settings",
    pro_modal_title: "NumeraAI Pro — Ad-Free Experience & Executive Reports",
    pro_modal_sub:
      "Zero display ads, clean print-ready PDF & CSV reports, and instant scenario optimization running 100% privately in your browser.",
    footer_about: "About",
    footer_methodology: "Methodology & Sources",
    footer_privacy: "Privacy & Cookies",
    footer_terms: "Terms & Disclaimer",
    footer_contact: "Contact",
  },
  pt: {
    tagline: "Calculadoras Financeiras, Fiscais e de IA Globais",
    nav_calculators: "Calculadoras",
    nav_guides: "Guias 2026",
    nav_methodology: "Metodologia",
    nav_pro: "Pro Sem Anúncios",
    hero_eyebrow: "Grátis · Instantâneo · 10 Países · Otimizado com IA",
    hero_title: "Calculadoras Financeiras e Fiscais de Precisão para Decisões Reais.",
    hero_sub:
      "Calcule o salário líquido em 10 países (Portugal, Brasil, EUA, Alemanha, Espanha e mais), simule crédito habitação, juros compostos, reforma FIRE e receba análises estratégicas com IA — 100% gratuito na web.",
    cta_explore: "Explorar as 8 Calculadoras",
    cta_guides: "Ler Guias Financeiros 2026",
    ad_label: "Publicidade",
    affiliate_disclosure:
      "Transparência: o NumeraAI é financiado por anúncios e links de parceiros. Podemos receber comissão sem qualquer custo adicional para si. As fórmulas são 100% independentes.",
    ai_title: "Otimizador Estratégico com IA",
    ai_btn: "Atualizar Análise IA",
    export_csv: "Exportar CSV",
    print_pdf: "Imprimir / PDF",
    copy_link: "Copiar Link do Cenário",
    related_scenarios: "Cenários Populares Pré-Calculados",
    related_guides: "Guias Financeiros Detalhados",
    faq_heading: "Perguntas Frequentes",
    footer_disclaimer:
      "O NumeraAI disponibiliza simuladores educativos baseados em tabelas oficiais de 2026. Confirme sempre os valores finais com um contabilista certificado ou instituição financeira.",
    cookie_title: "Privacidade e Preferências de Cookies (RGPD)",
    cookie_body:
      "Utilizamos armazenamento essencial e cookies de publicidade/estatísticas (incluindo Adsterra e parceiros web) para manter o NumeraAI 100% gratuito.",
    cookie_accept: "Aceitar Tudo",
    cookie_reject: "Apenas Essenciais",
    cookie_manage: "Gerir Cookies",
    pro_modal_title: "NumeraAI Pro — Sem Anúncios & Relatórios Executivos",
    pro_modal_sub:
      "Navegação 100% limpa sem publicidade, relatórios executivos em PDF/CSV e otimizações financeiras instantâneas e privadas no browser.",
    footer_about: "Sobre",
    footer_methodology: "Metodologia & Fontes",
    footer_privacy: "Privacidade & Cookies",
    footer_terms: "Termos & Aviso Legal",
    footer_contact: "Contacto",
  },
  es: {
    tagline: "Calculadoras Financieras, Fiscales y de IA Globales",
    nav_calculators: "Calculadoras",
    nav_guides: "Guías 2026",
    nav_methodology: "Metodología",
    nav_pro: "Pro Sin Anuncios",
    hero_eyebrow: "Gratis · Instantáneo · 10 Países · Potenciado con IA",
    hero_title: "Calculadoras Financieras y Fiscales de Precisión para Decisiones Reales.",
    hero_sub:
      "Calcula tu salario neto en 10 países (España, EE.UU., Alemania, Portugal, Reino Unido y más), simula hipotecas, interés compuesto, retiro FIRE y obtén estrategias personalizadas con IA — 100% gratis.",
    cta_explore: "Explorar las 8 Calculadoras",
    cta_guides: "Leer Guías Financieras 2026",
    ad_label: "Publicidad",
    affiliate_disclosure:
      "Transparencia: NumeraAI se financia mediante anuncios y enlaces de socios. Podemos recibir una comisión sin coste extra para ti. Nuestras fórmulas son 100% independientes.",
    ai_title: "Optimizador Estratégico con IA",
    ai_btn: "Actualizar Análisis IA",
    export_csv: "Exportar CSV",
    print_pdf: "Imprimir / PDF",
    copy_link: "Copiar Enlace",
    related_scenarios: "Escenarios Populares Precalculados",
    related_guides: "Guías Financieras en Profundidad",
    faq_heading: "Preguntas Frecuentes",
    footer_disclaimer:
      "NumeraAI ofrece simuladores educativos basados en tablas fiscales publicadas de 2026. Verifica siempre los importes finales con un asesor fiscal o entidad financiera.",
    cookie_title: "Privacidad y Preferencias de Cookies (RGPD)",
    cookie_body:
      "Usamos almacenamiento esencial y cookies de publicidad y analítica (incluyendo Adsterra y socios web) para mantener NumeraAI 100% gratuito.",
    cookie_accept: "Aceptar Todo",
    cookie_reject: "Solo Esenciales",
    cookie_manage: "Gestionar Cookies",
    pro_modal_title: "NumeraAI Pro — Sin Anuncios e Informes Ejecutivos",
    pro_modal_sub:
      "Navegación sin anuncios, informes ejecutivos en PDF/CSV y optimizaciones financieras instantáneas y privadas en tu navegador.",
    footer_about: "Acerca de",
    footer_methodology: "Metodología y Fuentes",
    footer_privacy: "Privacidad y Cookies",
    footer_terms: "Términos y Aviso Legal",
    footer_contact: "Contacto",
  },
};
