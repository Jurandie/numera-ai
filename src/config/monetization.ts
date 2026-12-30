export type Locale = "en" | "pt" | "es";
export type ToolCategory =
  | "salary"
  | "mortgage"
  | "compound"
  | "fire"
  | "freelance"
  | "loan"
  | "rent-vs-buy"
  | "vat";

export interface AffiliateOffer {
  id: string;
  categories: ToolCategory[];
  badge: Record<Locale, string>;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  cta: Record<Locale, string>;
  url: string;
  payoutNote: string;
}

export interface AdsterraConfig {
  enabled: boolean;
  topBanner728: { key: string; scriptUrl: string; width: number; height: number };
  sidebarBanner300: { key: string; scriptUrl: string; width: number; height: number };
  midNative: { containerId: string; scriptUrl: string };
}

export interface SiteMonetizationConfig {
  siteName: string;
  siteUrl: string;
  basePath: string;
  contactEmail: string;
  adsterra: AdsterraConfig;
  adsenseClientId: string;
  adsenseSlots: {
    top: string;
    mid: string;
    sidebar: string;
    bottom: string;
  };
  ga4MeasurementId: string;
  stripeProMonthlyUrl: string;
  stripeProAnnualUrl: string;
  indexNowKey: string;
  affiliates: AffiliateOffer[];
}

function normalizeBasePath(raw: string | undefined): string {
  if (!raw || raw === "/") return "";
  const trimmed = raw.trim().replace(/\/+$/, "");
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function getMonetizationConfig(): SiteMonetizationConfig {
  const basePath = normalizeBasePath(process.env.BASE_PATH ?? "/numera-ai");
  const siteUrl = (process.env.SITE_URL || "https://jurandie.github.io/numera-ai").replace(/\/+$/, "");

  return {
    siteName: "NumeraAI",
    siteUrl,
    basePath,
    contactEmail: "editorial@numeraai.com",
    adsterra: {
      enabled: (process.env.DISABLE_ADSTERRA || "") !== "1",
      topBanner728: {
        key: process.env.ADSTERRA_TOP_KEY || "27a61c2470e801e8fa309cd60ac8f88f",
        scriptUrl:
          process.env.ADSTERRA_TOP_SRC ||
          "https://bauval.org/22/27a61c2470e801e8fa309cd60ac8f88f",
        width: 728,
        height: 90,
      },
      sidebarBanner300: {
        key: process.env.ADSTERRA_SIDEBAR_KEY || "381ff532a1a931e91bf8a05ae642f812",
        scriptUrl:
          process.env.ADSTERRA_SIDEBAR_SRC ||
          "https://bauval.org/22/381ff532a1a931e91bf8a05ae642f812",
        width: 300,
        height: 250,
      },
      midNative: {
        containerId:
          process.env.ADSTERRA_NATIVE_CONTAINER ||
          "container-16f67c2cc43044a097d7d52e623aed1b",
        scriptUrl:
          process.env.ADSTERRA_NATIVE_SRC ||
          "https://bauval.org/21/16f67c2cc43044a097d7d52e623aed1b",
      },
    },
    adsenseClientId: (process.env.ADSENSE_CLIENT_ID || "").trim(),
    adsenseSlots: {
      top: (process.env.ADSENSE_SLOT_TOP || "").trim(),
      mid: (process.env.ADSENSE_SLOT_MID || "").trim(),
      sidebar: (process.env.ADSENSE_SLOT_SIDEBAR || "").trim(),
      bottom: (process.env.ADSENSE_SLOT_BOTTOM || "").trim(),
    },
    ga4MeasurementId: (process.env.GA4_MEASUREMENT_ID || "").trim(),
    stripeProMonthlyUrl: (process.env.STRIPE_PRO_MONTHLY_URL || "").trim(),
    stripeProAnnualUrl: (process.env.STRIPE_PRO_ANNUAL_URL || "").trim(),
    indexNowKey: (process.env.INDEXNOW_KEY || "numeraai2026indexnowkey").trim(),
    affiliates: [
      {
        id: "etf-brokers",
        categories: ["compound", "fire"],
        badge: {
          en: "Partner Comparison · Investing",
          pt: "Parceiro Recomendado · Investimento",
          es: "Socio Recomendado · Inversión",
        },
        title: {
          en: "Compare 0% Commission Global ETF & Index Brokers (EU / US / UK)",
          pt: "Compare Corretoras Reguladas na UE para ETFs Globais sem Comissões",
          es: "Compara Brókeres Regulados en la UE para ETFs Globales sin Comisiones",
        },
        description: {
          en: "Reducing investment fees from 1.5% to 0.15% can preserve tens of thousands in compound returns over 20 years.",
          pt: "Reduzir comissões de 1,5% para 0,15% pode preservar dezenas de milhares de euros em juros compostos ao longo de 20 anos.",
          es: "Reducir comisiones del 1,5% al 0,15% puede ahorrar decenas de miles de euros en interés compuesto a 20 años.",
        },
        cta: {
          en: "Compare Regulated Brokers →",
          pt: "Comparar Corretoras UE →",
          es: "Comparar Brókeres UE →",
        },
        // Replace with your live Awin / TradeDoubler / FinanceAds / PartnerStack affiliate URL
        url: `${basePath}/guides/best-low-fee-etf-brokers-2026/`,
        payoutNote: "Finance Affiliate CPA: €35 – €120 / funded account",
      },
      {
        id: "mortgage-compare",
        categories: ["mortgage", "rent-vs-buy", "loan"],
        badge: {
          en: "Partner Comparison · Mortgages & Credit",
          pt: "Comparador · Crédito Habitação & Taxas",
          es: "Comparador · Hipotecas y Préstamos",
        },
        title: {
          en: "Compare Fixed vs. Variable Mortgage Rates Across Top Lenders",
          pt: "Compare Spreads e Taxa Fixa vs. Variável nos Bancos Europeus",
          es: "Compara Tipos Fijos vs. Variables en los Principales Bancos",
        },
        description: {
          en: "Even a 0.35% lower interest rate on a €250,000 mortgage saves over €17,000 in total interest.",
          pt: "Baixar apenas 0,35% na taxa de juro num crédito de 250.000 € poupa mais de 17.000 € em juros totais.",
          es: "Reducir solo un 0,35% el tipo de interés en una hipoteca de 250.000 € ahorra más de 17.000 € en intereses.",
        },
        cta: {
          en: "Check Current Rate Benchmarks →",
          pt: "Ver Comparativo de Taxas →",
          es: "Ver Comparativa de Tipos →",
        },
        url: `${basePath}/guides/mortgage-stress-test-euribor-2026/`,
        payoutNote: "Mortgage Lead CPA: €25 – €90 / qualified inquiry",
      },
      {
        id: "multi-currency-bank",
        categories: ["salary", "freelance", "vat"],
        badge: {
          en: "Partner Comparison · Cross-Border Banking",
          pt: "Parceiro · Contas Multimoeda & Freelancers",
          es: "Socio · Cuentas Multidivisa y Autónomos",
        },
        title: {
          en: "Save on FX Fees & International Invoices with Multi-Currency Accounts",
          pt: "Receba em EUR, USD e GBP sem Comissões Ocultas de Câmbio",
          es: "Cobra en EUR, USD y GBP sin Comisiones Ocultas de Cambio",
        },
        description: {
          en: "Ideal for remote workers, expats, and European freelancers billing international clients in EUR, USD, or GBP.",
          pt: "Ideal para trabalhadores remotos, emigrantes e freelancers europeus que faturam clientes internacionais.",
          es: "Ideal para trabajadores remotos y autónomos que facturan a clientes internacionales en varias divisas.",
        },
        cta: {
          en: "Explore Cross-Border Accounts →",
          pt: "Explorar Contas Internacionais →",
          es: "Explorar Cuentas Internacionales →",
        },
        url: `${basePath}/guides/european-salary-tax-comparison-2026/`,
        payoutNote: "Fintech / Wise / Revolut Business Affiliate: €15 – €60 / account",
      },
    ],
  };
}
