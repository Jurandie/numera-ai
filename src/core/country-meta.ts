import type { CountryCode } from "./finance.js";

/**
 * Server-side / SSG-only country authority names so long descriptive strings
 * are never bundled into the browser client JavaScript.
 */
export const COUNTRY_TAX_AUTHORITIES: Record<CountryCode, string> = {
  US: "IRS Federal (Single Filer) + FICA",
  UK: "HMRC PAYE + Class 1 National Insurance",
  CH: "Direct Federal + Avg Cantonal/Municipal (Zurich Benchmark) + AHV/BVG",
  AU: "ATO Stage 3 Resident Tax Brackets + Medicare Levy (2%)",
  DE: "Bundesfinanzministerium (Tax Class I)",
  PT: "Autoridade Tributária (IRS) + Segurança Social (11%)",
  ES: "Agencia Tributaria (IRPF) + Seguridad Social",
  FR: "DGFiP Barème Impôt sur le Revenu + Cotisations",
  IT: "Agenzia delle Entrate (IRPEF 3-band) + INPS (9.19%)",
  BE: "FPS Finance (IPP) + ONSS/RSZ (13.07%)",
  IE: "Revenue Ireland (PAYE + PRSI + USC)",
  NL: "Belastingdienst Box 1 (incl. Volksverzekeringen)",
  CA: "CRA Federal + Avg Provincial (Ontario Benchmark) + CPP/EI",
  BR: "Receita Federal (IRPF) + INSS (CLT)",
};
