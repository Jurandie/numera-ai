import type { Locale, ToolCategory } from "../config/monetization.js";
import { COUNTRY_TAX_AUTHORITIES } from "../core/country-meta.js";
import { COUNTRY_TAX_MODELS, type CountryCode } from "../core/finance.js";
import { formatMoney } from "../core/i18n.js";

export interface PseoScenario {
  path: string;
  locale: Locale;
  toolId: ToolCategory;
  title: string;
  h1: string;
  metaDescription: string;
  intro: string;
  params: Record<string, number | string>;
  faqs: Array<{ q: string; a: string }>;
}

export function generateAllPseoScenarios(): PseoScenario[] {
  const scenarios: PseoScenario[] = [];

  // ------------------------------------------------------------------
  // 1. SALARY AFTER TAX — 14 Countries × Rich Brackets (EN, PT, ES) (~190 pages)
  // ------------------------------------------------------------------
  const salaryPlans: Array<{
    locale: Locale;
    segment: string;
    country: CountryCode;
    countrySlug: string;
    amounts: number[];
  }> = [
    // Tier-1 High-RPM English (US, UK, CH, AU, CA, DE, IE, NL, PT, ES, FR, IT, BE)
    { locale: "en", segment: "salary", country: "US", countrySlug: "us", amounts: [40000, 45000, 50000, 55000, 60000, 65000, 70000, 75000, 85000, 90000, 100000, 110000, 120000, 130000, 140000, 150000, 180000, 200000, 250000, 300000] },
    { locale: "en", segment: "salary", country: "UK", countrySlug: "uk", amounts: [25000, 30000, 35000, 40000, 45000, 50000, 55000, 60000, 65000, 70000, 80000, 90000, 100000, 125000, 150000] },
    { locale: "en", segment: "salary", country: "CH", countrySlug: "switzerland", amounts: [70000, 80000, 90000, 95000, 100000, 110000, 120000, 130000, 140000, 150000, 160000, 180000, 200000, 220000] },
    { locale: "en", segment: "salary", country: "AU", countrySlug: "australia", amounts: [60000, 70000, 85000, 95000, 100000, 110000, 120000, 140000, 150000, 180000, 200000] },
    { locale: "en", segment: "salary", country: "DE", countrySlug: "germany", amounts: [40000, 45000, 50000, 55000, 60000, 65000, 70000, 75000, 80000, 90000, 100000, 110000, 130000] },
    { locale: "en", segment: "salary", country: "IE", countrySlug: "ireland", amounts: [40000, 45000, 50000, 60000, 70000, 75000, 90000, 100000, 120000] },
    { locale: "en", segment: "salary", country: "NL", countrySlug: "netherlands", amounts: [40000, 45000, 55000, 60000, 70000, 75000, 90000, 110000] },
    { locale: "en", segment: "salary", country: "CA", countrySlug: "canada", amounts: [50000, 60000, 70000, 80000, 90000, 100000, 120000, 130000, 160000] },
    { locale: "en", segment: "salary", country: "PT", countrySlug: "portugal", amounts: [20000, 25000, 30000, 35000, 45000, 50000, 60000, 70000, 90000] },
    { locale: "en", segment: "salary", country: "ES", countrySlug: "spain", amounts: [25000, 30000, 35000, 45000, 55000, 60000, 80000, 100000] },
    { locale: "en", segment: "salary", country: "FR", countrySlug: "france", amounts: [35000, 40000, 50000, 55000, 70000, 90000] },
    { locale: "en", segment: "salary", country: "IT", countrySlug: "italy", amounts: [30000, 35000, 45000, 50000, 70000, 90000] },
    { locale: "en", segment: "salary", country: "BE", countrySlug: "belgium", amounts: [40000, 45000, 55000, 60000, 80000, 100000] },
    // High-Volume Portuguese (Portugal, Brasil, Suíça, Alemanha, Irlanda, EUA, Reino Unido, Espanha, França)
    { locale: "pt", segment: "pt/salario", country: "PT", countrySlug: "portugal", amounts: [12000, 14000, 15000, 16000, 18000, 20000, 22000, 25000, 28000, 30000, 32000, 35000, 40000, 45000, 50000, 55000, 60000, 70000, 80000, 100000] },
    { locale: "pt", segment: "pt/salario", country: "BR", countrySlug: "brasil", amounts: [24000, 30000, 36000, 42000, 48000, 60000, 72000, 84000, 96000, 100000, 120000, 150000, 180000, 200000, 240000] },
    { locale: "pt", segment: "pt/salario", country: "CH", countrySlug: "suica", amounts: [70000, 80000, 90000, 100000, 120000, 150000] },
    { locale: "pt", segment: "pt/salario", country: "DE", countrySlug: "alemanha", amounts: [45000, 55000, 65000, 75000, 85000, 100000] },
    { locale: "pt", segment: "pt/salario", country: "IE", countrySlug: "irlanda", amounts: [45000, 50000, 70000, 90000] },
    { locale: "pt", segment: "pt/salario", country: "US", countrySlug: "eua", amounts: [60000, 75000, 100000, 140000] },
    { locale: "pt", segment: "pt/salario", country: "UK", countrySlug: "reino-unido", amounts: [40000, 50000, 60000, 85000] },
    { locale: "pt", segment: "pt/salario", country: "ES", countrySlug: "espanha", amounts: [25000, 30000, 45000, 60000] },
    { locale: "pt", segment: "pt/salario", country: "FR", countrySlug: "franca", amounts: [40000, 55000, 75000] },
    // High-Volume Spanish (España, Suiza, Alemania, EE.UU., Reino Unido, Portugal, Irlanda, Italia, Países Bajos)
    { locale: "es", segment: "es/salario", country: "ES", countrySlug: "espana", amounts: [18000, 20000, 22000, 24000, 25000, 28000, 30000, 32000, 35000, 36000, 40000, 45000, 50000, 55000, 60000, 70000, 80000, 90000, 120000] },
    { locale: "es", segment: "es/salario", country: "CH", countrySlug: "suiza", amounts: [80000, 90000, 100000, 110000, 140000] },
    { locale: "es", segment: "es/salario", country: "DE", countrySlug: "alemania", amounts: [45000, 50000, 65000, 80000, 100000] },
    { locale: "es", segment: "es/salario", country: "US", countrySlug: "eeuu", amounts: [60000, 70000, 100000, 130000] },
    { locale: "es", segment: "es/salario", country: "UK", countrySlug: "reino-unido", amounts: [45000, 65000, 90000] },
    { locale: "es", segment: "es/salario", country: "PT", countrySlug: "portugal", amounts: [30000, 45000] },
    { locale: "es", segment: "es/salario", country: "IE", countrySlug: "irlanda", amounts: [55000, 75000] },
    { locale: "es", segment: "es/salario", country: "IT", countrySlug: "italia", amounts: [35000, 50000] },
  ];

  for (const plan of salaryPlans) {
    const c = COUNTRY_TAX_MODELS[plan.country];
    const taxAuthority = COUNTRY_TAX_AUTHORITIES[plan.country];
    for (const gross of plan.amounts) {
      const formatted = formatMoney(gross, c.symbol, plan.locale);
      const cName = c.names[plan.locale];
      if (plan.locale === "en") {
        scenarios.push({
          path: `/${plan.segment}/${plan.countrySlug}-${gross}`,
          locale: "en",
          toolId: "salary",
          title: `${formatted} Salary After Tax in ${cName} (2026 Breakdown) | NumeraAI`,
          h1: `${formatted} Gross Salary After Tax in ${cName} (2026)`,
          metaDescription: `Exact 2026 take-home pay breakdown for a ${formatted} annual salary in ${cName}: income tax, social security, monthly net pay, and effective tax rate.`,
          intro: `If you earn ${formatted} gross per year in ${cName}, your monthly take-home pay follows ${taxAuthority}. Inspect the exact pre-computed 2026 breakdown and adjust pension deductions or payment cycles below.`,
          params: { country: plan.country, grossAnnual: gross, paymentsPerYear: c.defaultPaymentsPerYear, pensionPct: 0 },
          faqs: [
            { q: `How much is ${formatted} per month after tax in ${cName}?`, a: `See the pre-calculated Net Monthly KPI above across ${c.defaultPaymentsPerYear} annual payments under ${taxAuthority}.` },
            { q: `How can I reduce income tax on ${formatted} in ${cName}?`, a: `Contributing to pre-tax pension or retirement accounts reduces taxable income at your marginal tax bracket. Adjust Pre-Tax Pension % above to see exact savings.` },
          ],
        });
      } else if (plan.locale === "pt") {
        scenarios.push({
          path: `/${plan.segment}/${plan.countrySlug}-${gross}`,
          locale: "pt",
          toolId: "salary",
          title: `Quanto é ${formatted} Brutos em Salário Líquido em ${cName} (2026) | NumeraAI`,
          h1: `${formatted} Brutos Anuais em ${cName}: Salário Líquido 2026`,
          metaDescription: `Descubra o salário líquido mensal de ${formatted} brutos anuais em ${cName} em 2026: IRS/IRPF, Segurança Social, taxa efetiva e otimização fiscal.`,
          intro: `Um salário bruto anual de ${formatted} em ${cName} segue as regras de ${taxAuthority}. Consulte o cálculo líquido imediato (${c.defaultPaymentsPerYear} meses) e personalize contribuições de reforma no simulador.`,
          params: { country: plan.country, grossAnnual: gross, paymentsPerYear: c.defaultPaymentsPerYear, pensionPct: 0 },
          faqs: [
            { q: `Quanto recebo por mês líquido com ${formatted} anuais em ${cName}?`, a: `O valor líquido mensal exato aparece no cartão principal acima, já descontando imposto progressivo e Segurança Social.` },
            { q: `Posso alternar entre 12 e 14 meses?`, a: `Sim — alterne o seletor de meses por ano no simulador acima para ver com ou sem subsídios em duodécimos.` },
          ],
        });
      } else {
        scenarios.push({
          path: `/${plan.segment}/${plan.countrySlug}-${gross}`,
          locale: "es",
          toolId: "salary",
          title: `Cuánto es ${formatted} Brutos en Salario Neto en ${cName} (2026) | NumeraAI`,
          h1: `Salario Neto de ${formatted} Brutos en ${cName} (2026)`,
          metaDescription: `Cálculo exacto del sueldo neto mensual para ${formatted} brutos anuales en ${cName}: IRPF, Seguridad Social y tipo efectivo 2026.`,
          intro: `Con un salario bruto anual de ${formatted} en ${cName}, tu neto real depende de ${taxAuthority}. Revisa el desglose para ${c.defaultPaymentsPerYear} pagas y personaliza aportaciones en el simulador.`,
          params: { country: plan.country, grossAnnual: gross, paymentsPerYear: c.defaultPaymentsPerYear, pensionPct: 0 },
          faqs: [
            { q: `¿Cuánto queda limpio al mes ganando ${formatted} al año en ${cName}?`, a: `Consulta la tarjeta principal superior para ver el sueldo neto mensual exacto tras impuestos.` },
            { q: `¿Sirve para 12 y 14 pagas?`, a: `Sí, cambia el selector de pagas anuales en el simulador al instante.` },
          ],
        });
      }
    }
  }

  // ------------------------------------------------------------------
  // 2. CROSS-COUNTRY JOB OFFER COMPARISONS (High-Viral Backlink Magnets — 36 pages!)
  // ------------------------------------------------------------------
  const offerPairs: Array<{ a: CountryCode; gA: number; b: CountryCode; gB: number; slug: string }> = [
    { a: "US", gA: 120000, b: "UK", gB: 80000, slug: "us-120k-vs-uk-80k" },
    { a: "UK", gA: 70000, b: "DE", gB: 80000, slug: "uk-70k-vs-germany-80k" },
    { a: "DE", gA: 75000, b: "CH", gB: 120000, slug: "germany-75k-vs-switzerland-120k" },
    { a: "PT", gA: 45000, b: "DE", gB: 75000, slug: "portugal-45k-vs-germany-75k" },
    { a: "PT", gA: 40000, b: "CH", gB: 110000, slug: "portugal-40k-vs-switzerland-110k" },
    { a: "PT", gA: 40000, b: "IE", gB: 75000, slug: "portugal-40k-vs-ireland-75k" },
    { a: "ES", gA: 45000, b: "DE", gB: 75000, slug: "spain-45k-vs-germany-75k" },
    { a: "ES", gA: 45000, b: "CH", gB: 115000, slug: "spain-45k-vs-switzerland-115k" },
    { a: "ES", gA: 45000, b: "NL", gB: 75000, slug: "spain-45k-vs-netherlands-75k" },
    { a: "FR", gA: 60000, b: "CH", gB: 115000, slug: "france-60k-vs-switzerland-115k" },
    { a: "US", gA: 110000, b: "CA", gB: 120000, slug: "us-110k-vs-canada-120k" },
    { a: "UK", gA: 65000, b: "AU", gB: 125000, slug: "uk-65k-vs-australia-125k" },
    { a: "US", gA: 150000, b: "CH", gB: 150000, slug: "us-150k-vs-switzerland-150k" },
    { a: "BR", gA: 180000, b: "PT", gB: 45000, slug: "brazil-180k-vs-portugal-45k" },
    { a: "PT", gA: 35000, b: "ES", gB: 45000, slug: "portugal-35k-vs-spain-45k" },
    { a: "IT", gA: 45000, b: "CH", gB: 110000, slug: "italy-45k-vs-switzerland-110k" },
    { a: "UK", gA: 60000, b: "NL", gB: 70000, slug: "uk-60k-vs-netherlands-70k" },
    { a: "DE", gA: 65000, b: "NL", gB: 75000, slug: "germany-65k-vs-netherlands-75k" },
  ];

  for (const op of offerPairs) {
    const cA = COUNTRY_TAX_MODELS[op.a];
    const cB = COUNTRY_TAX_MODELS[op.b];
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const fA = formatMoney(op.gA, cA.symbol, locale);
      const fB = formatMoney(op.gB, cB.symbol, locale);
      const nA = cA.names[locale];
      const nB = cB.names[locale];
      const prefix = locale === "en" ? "/compare" : locale === "pt" ? "/pt/comparar" : "/es/comparar";
      scenarios.push({
        path: `${prefix}/${op.slug}`,
        locale,
        toolId: "offer-compare",
        title:
          locale === "pt"
            ? `${fA} em ${nA} vs. ${fB} em ${nB}: Qual Paga Mais Líquido? | NumeraAI`
            : locale === "es"
              ? `${fA} en ${nA} vs. ${fB} en ${nB}: ¿Cuál Paga Más Neto? | NumeraAI`
              : `${fA} in ${nA} vs. ${fB} in ${nB}: Net Pay After Tax Comparison | NumeraAI`,
        h1:
          locale === "pt"
            ? `${fA} em ${nA} vs. ${fB} em ${nB} (Líquido Mensal 2026)`
            : locale === "es"
              ? `${fA} en ${nA} vs. ${fB} en ${nB} (Salario Neto 2026)`
              : `${fA} in ${nA} vs. ${fB} in ${nB} (After-Tax Take-Home Pay)`,
        metaDescription:
          locale === "pt"
            ? `Comparação real do salário líquido mensal em euros entre ${fA} em ${nA} e ${fB} em ${nB} após impostos e Segurança Social.`
            : locale === "es"
              ? `Comparativa real de salario neto mensual en euros entre ${fA} en ${nA} y ${fB} en ${nB} tras impuestos locales.`
              : `Side-by-side after-tax EUR net monthly salary comparison between ${fA} in ${nA} and ${fB} in ${nB}.`,
        intro:
          locale === "pt"
            ? `Compare lado a lado o rendimento líquido real (normalizado em EUR/mês) entre uma proposta de ${fA} em ${nA} e ${fB} em ${nB}, já descontando impostos progressivos e segurança social de cada país.`
            : locale === "es"
              ? `Compara cara a cara el ingreso neto real (normalizado en EUR/mes) entre ${fA} en ${nA} y ${fB} en ${nB}, tras impuestos y cotizaciones de ambos países.`
              : `Compare exact monthly take-home pay normalized to EUR between ${fA} in ${nA} and ${fB} in ${nB}, applying each country's 2026 progressive tax and social security schedules.`,
        params: { countryA: op.a, grossA: op.gA, countryB: op.b, grossB: op.gB },
        faqs: [
          {
            q:
              locale === "pt"
                ? `Qual das duas propostas deixa mais dinheiro líquido por mês?`
                : locale === "es"
                  ? `¿Cuál de las dos ofertas deja más dinero limpio al mes?`
                  : `Which offer yields higher monthly net pay in EUR?`,
            a:
              locale === "pt"
                ? `O cartão vencedor acima mostra a diferença líquida exata em EUR/mês e o ganho percentual após impostos.`
                : locale === "es"
                  ? `La tarjeta ganadora superior muestra la diferencia exacta en EUR/mes y el porcentaje neto tras impuestos.`
                  : `See the Winning Offer card above for the exact monthly EUR difference and effective tax rates in both countries.`,
          },
        ],
      });
    }
  }

  // ------------------------------------------------------------------
  // 3. DIVIDEND PASSIVE INCOME TARGETS (€300 to €5,000/month — 36 pages!)
  // ------------------------------------------------------------------
  const divPlans = [
    { init: 10000, monthly: 300, years: 15, label: "300-monthly-15y" },
    { init: 15000, monthly: 500, years: 10, label: "500-monthly-10y" },
    { init: 20000, monthly: 500, years: 15, label: "500-monthly-15y" },
    { init: 25000, monthly: 500, years: 20, label: "500-monthly-20y" },
    { init: 30000, monthly: 750, years: 15, label: "750-monthly-15y" },
    { init: 25000, monthly: 1000, years: 10, label: "1000-monthly-10y" },
    { init: 50000, monthly: 1000, years: 15, label: "1000-monthly-15y" },
    { init: 50000, monthly: 1000, years: 20, label: "1000-monthly-20y" },
    { init: 100000, monthly: 1000, years: 10, label: "100k-portfolio-10y" },
    { init: 250000, monthly: 500, years: 10, label: "250k-portfolio-10y" },
    { init: 300000, monthly: 0, years: 10, label: "300k-dividend-income" },
    { init: 500000, monthly: 0, years: 10, label: "500k-dividend-income" },
  ];

  for (const dp of divPlans) {
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const fInit = formatMoney(dp.init, "€", locale);
      const prefix = locale === "en" ? "/dividends" : locale === "pt" ? "/pt/dividendos" : "/es/dividendos";
      const tax = locale === "pt" ? 28 : locale === "es" ? 21 : 20;
      scenarios.push({
        path: `${prefix}/${dp.label}`,
        locale,
        toolId: "dividends",
        title:
          locale === "pt"
            ? `Dividendos com ${fInit} + ${dp.monthly} €/mês (${dp.years} Anos) — Renda Passiva | NumeraAI`
            : locale === "es"
              ? `Dividendos con ${fInit} + ${dp.monthly} €/mes (${dp.years} Años) — Renta Pasiva | NumeraAI`
              : `Dividend Income on ${fInit} + €${dp.monthly}/mo (${dp.years} Years DRIP) | NumeraAI`,
        h1:
          locale === "pt"
            ? `Renda Passiva em Dividendos: ${fInit} + ${dp.monthly} €/mês em ${dp.years} Anos`
            : locale === "es"
              ? `Renta Pasiva en Dividendos: ${fInit} + ${dp.monthly} €/mes en ${dp.years} Años`
              : `Dividend Snowball: ${fInit} + €${dp.monthly}/Month Over ${dp.years} Years`,
        metaDescription:
          locale === "pt"
            ? `Simulação de dividendos líquidos mensais com reinvestimento (DRIP) a partir de ${fInit} e ${dp.monthly} €/mês durante ${dp.years} anos.`
            : locale === "es"
              ? `Simulación de dividendos netos mensuales con reinversión (DRIP) partiendo de ${fInit} y ${dp.monthly} €/mes durante ${dp.years} años.`
              : `Exact projected monthly net dividend passive income starting with ${fInit} plus €${dp.monthly}/month over ${dp.years} years with DRIP.`,
        intro:
          locale === "pt"
            ? `Partindo de ${fInit} investidos e reforçando ${dp.monthly} €/mês com reinvestimento automático de dividendos (DRIP) durante ${dp.years} anos, veja quanto rendimento passivo mensal líquido constrói.`
            : locale === "es"
              ? `Partiendo de ${fInit} invertidos más ${dp.monthly} €/mes con reinversión automática de dividendos (DRIP) durante ${dp.years} años, descubre tu renta pasiva neta mensual.`
              : `Starting with ${fInit} invested plus €${dp.monthly}/month with automatic dividend reinvestment (DRIP) over ${dp.years} years, explore your projected monthly passive cashflow below.`,
        params: { initialPortfolio: dp.init, monthlyInvestment: dp.monthly, dividendYieldPct: 4.2, dividendGrowthPct: 4.5, dividendTaxPct: tax, years: dp.years },
        faqs: [
          {
            q:
              locale === "pt"
                ? `Quanto capital em dividendos gera 1.000 €/mês líquidos?`
                : locale === "es"
                  ? `¿Cuánto capital en dividendos genera 1.000 €/mes netos?`
                  : `How much dividend portfolio generates €1,000/month net?`,
            a:
              locale === "pt"
                ? `O quarto cartão acima calcula o capital exato necessário para 1.000 €/mês líquidos já descontando o imposto sobre dividendos.`
                : locale === "es"
                  ? `La cuarta tarjeta superior muestra el capital exacto necesario para 1.000 €/mes netos tras retención fiscal.`
                  : `See the "Capital for €1,000/mo" card above for the exact after-tax portfolio size at your chosen dividend yield.`,
          },
        ],
      });
    }
  }

  // ------------------------------------------------------------------
  // 4. MORTGAGE SCENARIOS — EN, PT, ES (36 pages)
  // ------------------------------------------------------------------
  const mortgageAmounts = [120000, 150000, 180000, 200000, 250000, 300000, 350000, 400000, 500000, 600000, 750000, 1000000];
  for (const price of mortgageAmounts) {
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const f = formatMoney(price, "€", locale);
      const path =
        locale === "en"
          ? `/mortgage/${price}-home-loan`
          : locale === "pt"
            ? `/pt/credito-habitacao/${price}-euros`
            : `/es/hipoteca/${price}-euros`;
      scenarios.push({
        path,
        locale,
        toolId: "mortgage",
        title:
          locale === "pt"
            ? `Simulador Crédito Habitação ${f} — Prestação e Euribor 2026 | NumeraAI`
            : locale === "es"
              ? `Hipoteca de ${f} — Cuota Mensual, Intereses y Euríbor 2026 | NumeraAI`
              : `${f} Home Mortgage Payment Calculator & Stress Test (2026) | NumeraAI`,
        h1:
          locale === "pt"
            ? `Crédito Habitação de ${f}: Prestação Mensal & Teste de Stress`
            : locale === "es"
              ? `Simulador Hipoteca de ${f}: Cuota Mensual y Amortización`
              : `${f} Property Mortgage Payment & Amortization Schedule`,
        metaDescription:
          locale === "pt"
            ? `Calcule a prestação mensal, juros totais, teste de stress Euribor +2% e plano de amortização para casa de ${f}.`
            : locale === "es"
              ? `Calcula la cuota mensual, intereses totales, estrés de tipos +2% y tabla anual para una vivienda de ${f}.`
              : `Exact monthly mortgage payment, total interest, +2% rate stress test, and 30-year amortization for a ${f} property.`,
        intro:
          locale === "pt"
            ? `Na compra de uma casa de ${f} com 20% de entrada (${formatMoney(price * 0.2, "€", "pt")}), o empréstimo é de ${formatMoney(price * 0.8, "€", "pt")}. Simule prestação, Euribor +2% e amortizações antecipadas.`
            : locale === "es"
              ? `Para una vivienda de ${f} con el 20% de entrada (${formatMoney(price * 0.2, "€", "es")}), la hipoteca es de ${formatMoney(price * 0.8, "€", "es")}. Analiza cuota, intereses y amortización abajo.`
              : `Buying a ${f} property with 20% down means financing ${formatMoney(price * 0.8, "€", "en")}. Inspect 30-year monthly payments, +2% rate stress test, and extra payment savings below.`,
        params: { propertyPrice: price, downPaymentPct: 20, annualInterestPct: locale === "es" ? 3.6 : 3.8, termYears: 30, extraMonthlyPayment: 150 },
        faqs: [
          {
            q: locale === "pt" ? `Qual a prestação mensal para uma casa de ${f}?` : locale === "es" ? `¿Cuál es la cuota mensual de una casa de ${f}?` : `What is the monthly payment on a ${f} home?`,
            a: locale === "pt" ? `Com 20% de entrada a 30 anos, consulte a prestação mensal exata e o teste de stress Euribor +2% acima.` : locale === "es" ? `Con un 20% de entrada a 30 años, revisa la cuota mensual exacta y el test de estrés superior.` : `With 20% down over 30 years, see the exact monthly payment and +2% stress test in the interactive calculator above.`,
          },
        ],
      });
    }
  }

  // ------------------------------------------------------------------
  // 5. COMPOUND INTEREST SCENARIOS — EN, PT, ES (42 pages)
  // ------------------------------------------------------------------
  const compoundSpecs = [
    { monthly: 100, years: 20 },
    { monthly: 200, years: 20 },
    { monthly: 250, years: 25 },
    { monthly: 300, years: 20 },
    { monthly: 500, years: 10 },
    { monthly: 500, years: 15 },
    { monthly: 500, years: 20 },
    { monthly: 500, years: 30 },
    { monthly: 750, years: 20 },
    { monthly: 1000, years: 10 },
    { monthly: 1000, years: 15 },
    { monthly: 1000, years: 20 },
    { monthly: 1500, years: 20 },
    { monthly: 2000, years: 15 },
  ];

  for (const sp of compoundSpecs) {
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const path =
        locale === "en"
          ? `/compound/invest-${sp.monthly}-monthly-${sp.years}-years`
          : locale === "pt"
            ? `/pt/juros-compostos/investir-${sp.monthly}-euros-mes-${sp.years}-anos`
            : `/es/interes-compuesto/invertir-${sp.monthly}-euros-mes-${sp.years}-anos`;
      scenarios.push({
        path,
        locale,
        toolId: "compound",
        title:
          locale === "pt"
            ? `Investir ${sp.monthly} €/mês Durante ${sp.years} Anos — Juros Compostos | NumeraAI`
            : locale === "es"
              ? `Invertir ${sp.monthly} €/mes Durante ${sp.years} Años — Interés Compuesto | NumeraAI`
              : `Investing €${sp.monthly}/Month for ${sp.years} Years — Compound Interest | NumeraAI`,
        h1:
          locale === "pt"
            ? `Quanto Rende Investir ${sp.monthly} €/mês Durante ${sp.years} Anos?`
            : locale === "es"
              ? `¿Cuánto Crecen ${sp.monthly} €/mes en ${sp.years} Años con Interés Compuesto?`
              : `How Much Does €${sp.monthly}/Month Grow Over ${sp.years} Years?`,
        metaDescription:
          locale === "pt"
            ? `Simulação de juros compostos investindo ${sp.monthly} €/mês por ${sp.years} anos a 7,5%/ano, ajustada à inflação e mais-valias.`
            : locale === "es"
              ? `Cálculo de interés compuesto invirtiendo ${sp.monthly} €/mes durante ${sp.years} años al 7,5% anual con inflación real.`
              : `Exact compound interest value of investing €${sp.monthly}/month for ${sp.years} years at 7.5% return, adjusted for inflation and taxes.`,
        intro:
          locale === "pt"
            ? `Investir ${sp.monthly} €/mês durante ${sp.years} anos totaliza ${formatMoney(sp.monthly * 12 * sp.years, "€", "pt")} reforçados. Veja o efeito bola de neve e o poder de compra real ajustado à inflação.`
            : locale === "es"
              ? `Invertir ${sp.monthly} €/mes durante ${sp.years} años suma ${formatMoney(sp.monthly * 12 * sp.years, "€", "es")} aportados. Consulta el valor nominal y real descontando inflación.`
              : `Investing €${sp.monthly}/month for ${sp.years} years equals €${(sp.monthly * 12 * sp.years).toLocaleString("en-US")} contributed — see how compounding multiplies wealth after inflation and taxes.`,
        params: { initialAmount: 2000, monthlyContribution: sp.monthly, annualReturnPct: 7.5, years: sp.years, inflationPct: 2.5, capitalGainsTaxPct: locale === "pt" ? 28 : locale === "es" ? 21 : 20 },
        faqs: [
          {
            q: locale === "pt" ? `Quanto acumulo investindo ${sp.monthly} €/mês por ${sp.years} anos?` : locale === "es" ? `¿Cuánto acumularé con ${sp.monthly} €/mes durante ${sp.years} años?` : `What is €${sp.monthly}/month worth after ${sp.years} years?`,
            a: locale === "pt" ? `Consulte o valor nominal, o valor real ajustado à inflação e o líquido de impostos nos cartões acima.` : locale === "es" ? `Revisa el valor nominal, el valor real tras inflación y el neto de impuestos arriba.` : `See the Future Value, Real Value, and After-Tax cards above with full year-by-year table.`,
          },
        ],
      });
    }
  }

  // ------------------------------------------------------------------
  // 6. SAVINGS GOALS, INFLATION, FIRE, FREELANCE, VAT (~90 pages)
  // ------------------------------------------------------------------
  const savingsTargets = [10000, 20000, 50000, 100000, 250000, 500000];
  for (const tgt of savingsTargets) {
    const yrs = tgt >= 250000 ? 12 : tgt >= 100000 ? 8 : 5;
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const f = formatMoney(tgt, "€", locale);
      const prefix = locale === "en" ? "/savings-goal" : locale === "pt" ? "/pt/poupar" : "/es/ahorrar";
      scenarios.push({
        path: `${prefix}/save-${tgt}-in-${yrs}-years`,
        locale,
        toolId: "savings-goal",
        title:
          locale === "pt"
            ? `Como Juntar ${f} em ${yrs} Anos — Quanto Poupar por Mês | NumeraAI`
            : locale === "es"
              ? `Cómo Ahorrar ${f} en ${yrs} Años — Ahorro Mensual Necesario | NumeraAI`
              : `How to Save ${f} in ${yrs} Years — Monthly Savings Plan | NumeraAI`,
        h1:
          locale === "pt"
            ? `Quanto Poupar por Mês para Juntar ${f} em ${yrs} Anos?`
            : locale === "es"
              ? `¿Cuánto Ahorrar al Mes para Juntar ${f} en ${yrs} Años?`
              : `Monthly Deposit Needed to Save ${f} in ${yrs} Years`,
        metaDescription:
          locale === "pt"
            ? `Calcule exatamente quanto precisa poupar por mês para acumular ${f} em ${yrs} anos contando com juros compostos.`
            : locale === "es"
              ? `Calcula cuánto ahorrar cada mes para reunir ${f} en ${yrs} años aprovechando intereses compuestos.`
              : `Find the exact monthly saving required to reach ${f} in ${yrs} years including compound yield.`,
        intro:
          locale === "pt"
            ? `Quer acumular ${f} em ${yrs} anos (entrada de casa, fundo de emergência ou reserva de investimento)? Veja o esforço mensal exato abaixo.`
            : locale === "es"
              ? `¿Quieres reunir ${f} en ${yrs} años para entrada de vivienda o fondo de emergencia? Descubre tu cuota mensual exacta.`
              : `Targeting ${f} in ${yrs} years for a home deposit, emergency fund, or investment milestone? Check your exact monthly saving target below.`,
        params: { targetAmount: tgt, initialSavings: Math.round(tgt * 0.1), years: yrs, annualYieldPct: 4.5 },
        faqs: [
          {
            q: locale === "pt" ? `Quanto devo pôr de lado por mês para chegar a ${f}?` : locale === "es" ? `¿Cuánto apartar al mes para lograr ${f}?` : `How much should I save monthly to reach ${f}?`,
            a: locale === "pt" ? `Veja o valor exato no cartão principal "Poupança Mensal Necessária" e ajuste o prazo ou taxa de juro.` : locale === "es" ? `Consulta la tarjeta principal "Ahorro Mensual Necesario" y personaliza tu rentabilidad.` : `See the Required Monthly Saving KPI above and adjust your starting balance or yield rate.`,
          },
        ],
      });
    }
  }

  const inflationAmounts = [10000, 25000, 50000, 100000, 250000];
  for (const amt of inflationAmounts) {
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const f = formatMoney(amt, "€", locale);
      const prefix = locale === "en" ? "/inflation" : locale === "pt" ? "/pt/inflacao" : "/es/inflacion";
      scenarios.push({
        path: `${prefix}/${amt}-in-15-years`,
        locale,
        toolId: "inflation",
        title:
          locale === "pt"
            ? `Quanto Valem ${f} Daqui a 15 Anos com Inflação? | NumeraAI`
            : locale === "es"
              ? `¿Cuánto Valdrán ${f} Dentro de 15 Años con Inflación? | NumeraAI`
              : `What Will ${f} Be Worth in 15 Years After Inflation? | NumeraAI`,
        h1:
          locale === "pt"
            ? `Poder de Compra de ${f} em 15 Anos (Efeito da Inflação)`
            : locale === "es"
              ? `Poder Adquisitivo de ${f} en 15 Años por la Inflación`
              : `Purchasing Power of ${f} Over 15 Years After Inflation`,
        metaDescription:
          locale === "pt"
            ? `Descubra quanto poder de compra ${f} parados no banco perdem em 15 anos a 3% de inflação anual.`
            : locale === "es"
              ? `Calcula cuánto poder adquisitivo pierden ${f} parados en el banco durante 15 años con un 3% de inflación.`
              : `Calculate how much real purchasing power ${f} in idle cash loses over 15 years at 3% annual inflation.`,
        intro:
          locale === "pt"
            ? `Deixar ${f} parados à ordem perde poder de compra silenciosamente todos os anos. Veja a erosão exata em 15 anos na curva visual abaixo.`
            : locale === "es"
              ? `Dejar ${f} sin rentabilizar pierde poder adquisitivo cada año. Observa la erosión acumulada a 15 años en la curva inferior.`
              : `Holding ${f} in uninvested cash silently erodes real purchasing power every year. Explore the 15-year erosion curve below.`,
        params: { amountToday: amt, annualInflationPct: 3.0, years: 15 },
        faqs: [
          {
            q: locale === "pt" ? `Quanto perde ${f} com 3% de inflação em 15 anos?` : locale === "es" ? `¿Cuánto pierden ${f} con 3% de inflación en 15 años?` : `How much does ${f} lose at 3% inflation over 15 years?`,
            a: locale === "pt" ? `Os cartões acima mostram o poder de compra real restante e o montante equivalente futuro necessário.` : locale === "es" ? `Las tarjetas superiores muestran el poder adquisitivo real restante y el importe futuro equivalente.` : `Check the Future Purchasing Power and Equivalent Future Cost cards above.`,
          },
        ],
      });
    }
  }

  const fireMonthly = [1000, 1200, 1500, 2000, 2500, 3000, 3500, 4000, 5000, 6000];
  for (const exp of fireMonthly) {
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const path =
        locale === "en"
          ? `/fire/retire-on-${exp}-per-month`
          : locale === "pt"
            ? `/pt/fire/viver-de-rendimentos-${exp}-euros-mes`
            : `/es/fire/vivir-de-rentas-${exp}-euros-mes`;
      scenarios.push({
        path,
        locale,
        toolId: "fire",
        title:
          locale === "pt"
            ? `Quanto Precisa para Ganhar ${exp} €/mês de Renda Passiva (FIRE) | NumeraAI`
            : locale === "es"
              ? `Cuánto Necesitas para Vivir de Rentas con ${exp} €/mes (FIRE) | NumeraAI`
              : `How Much Do You Need to Retire on €${exp}/Month? (FIRE) | NumeraAI`,
        h1:
          locale === "pt"
            ? `Viver de Rendimentos com ${exp} €/mês: Meta FIRE Exata`
            : locale === "es"
              ? `Vivir de Rentas con ${exp} €/mes: Objetivo FIRE Exacto`
              : `Retiring Early on €${exp}/Month: Exact FIRE Target`,
        metaDescription:
          locale === "pt"
            ? `Capital exato necessário para gerar ${exp} €/mês de renda passiva sustentável pela regra dos 4% e em quantos anos lá chega.`
            : locale === "es"
              ? `Capital exacto para generar ${exp} €/mes de ingresos pasivos sostenibles con la regla del 4% y años restantes.`
              : `Exact Lean, Standard (4% rule), and Fat FIRE portfolio required to generate €${exp}/month in sustainable passive income.`,
        intro:
          locale === "pt"
            ? `Para gerar ${exp} €/mês (${formatMoney(exp * 12, "€", "pt")}/ano) de forma sustentável pela regra dos 4%, a meta FIRE é de ${formatMoney(exp * 12 * 25, "€", "pt")}.`
            : locale === "es"
              ? `Generar ${exp} €/mes (${formatMoney(exp * 12, "€", "es")}/año) al 4% requiere un objetivo FIRE de ${formatMoney(exp * 12 * 25, "€", "es")}.`
              : `Generating €${exp}/month (€${(exp * 12).toLocaleString("en-US")}/year) sustainably under the 4% rule requires €${(exp * 12 * 25).toLocaleString("en-US")}.`,
        params: { monthlyExpenses: exp, currentPortfolio: 25000, monthlyInvestment: Math.round(exp * 0.5), realReturnPct: 5.5, safeWithdrawalRatePct: 4 },
        faqs: [
          {
            q: locale === "pt" ? `Quanto investir para receber ${exp} €/mês sem trabalhar?` : locale === "es" ? `¿Cuánto invertir para cobrar ${exp} €/mes sin trabajar?` : `How much invested yields €${exp}/month safely?`,
            a: locale === "pt" ? `Pela regra dos 4% (25× despesas anuais), precisa de ${formatMoney(exp * 12 * 25, "€", "pt")}.` : locale === "es" ? `Con la regla del 4% necesitas aproximadamente ${formatMoney(exp * 12 * 25, "€", "es")}.` : `At a 4% safe withdrawal rate, target 25× annual spending (€${(exp * 12 * 25).toLocaleString("en-US")}).`,
          },
        ],
      });
    }
  }

  const freelanceTargets = [35000, 50000, 65000, 80000, 100000, 120000, 150000];
  for (const net of freelanceTargets) {
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const f = formatMoney(net, "€", locale);
      const path =
        locale === "en"
          ? `/freelance/hourly-rate-for-${net}-net`
          : locale === "pt"
            ? `/pt/freelancer/preco-hora-para-${net}-liquidos`
            : `/es/autonomo/tarifa-hora-para-${net}-netos`;
      scenarios.push({
        path,
        locale,
        toolId: "freelance",
        title:
          locale === "pt"
            ? `Quanto Cobrar por Hora para Ganhar ${f} Líquidos (Freelancer) | NumeraAI`
            : locale === "es"
              ? `Qué Tarifa Hora Cobrar para Ganar ${f} Netos (Autónomo) | NumeraAI`
              : `Freelance Hourly Rate to Net ${f}/Year After Tax | NumeraAI`,
        h1:
          locale === "pt"
            ? `Tarifa Hora & Dia para Ganhar ${f} Líquidos/Ano`
            : locale === "es"
              ? `Tarifa Hora y Día para Ganar ${f} Netos/Año`
              : `Freelance Hourly & Day Rate to Net ${f}/Year`,
        metaDescription:
          locale === "pt"
            ? `Preço/hora mínimo e faturação mensal necessária para levar ${f} líquidos por ano após impostos, custos e férias.`
            : locale === "es"
              ? `Tarifa mínima por hora y facturación mensual para ganar ${f} netos anuales tras impuestos y gastos.`
              : `Exact freelance hourly rate, day rate, and monthly gross billing needed to take home ${f} net after taxes and overhead.`,
        intro:
          locale === "pt"
            ? `Para levar ${f} líquidos para casa trabalhando por conta própria, precisa cobrir impostos, custos fixos, férias e horas não faturáveis.`
            : locale === "es"
              ? `Para llevarte ${f} netos trabajando como autónomo debes cubrir IRPF, cuota, gastos fijos y semanas no facturables.`
              : `Taking home ${f} net as an independent consultant requires accounting for taxes, overhead, vacation, and realistic billable utilization.`,
        params: { targetNetAnnual: net, monthlyBusinessCosts: 420, effectiveTaxPct: 32, billableHoursPerWeek: 28, workingWeeksPerYear: 44 },
        faqs: [
          {
            q: locale === "pt" ? `O IVA entra no preço/hora?` : locale === "es" ? `¿El IVA va incluido en la tarifa?` : `Does this hourly rate include VAT?`,
            a: locale === "pt" ? `Não — fature sempre o IVA à parte sobre o valor/hora líquido.` : locale === "es" ? `No — añade siempre el IVA correspondiente aparte sobre la tarifa neta.` : `No — always add applicable VAT/IVA on top of your net rate.`,
          },
        ],
      });
    }
  }

  const vatPresets: Array<{ locale: Locale; path: string; country: string; rate: number }> = [
    { locale: "en", path: "/vat/uk-20-percent", country: "United Kingdom (20% VAT)", rate: 20 },
    { locale: "en", path: "/vat/germany-19-percent", country: "Germany (19% MwSt)", rate: 19 },
    { locale: "en", path: "/vat/france-20-percent", country: "France (20% TVA)", rate: 20 },
    { locale: "en", path: "/vat/ireland-23-percent", country: "Ireland (23% VAT)", rate: 23 },
    { locale: "en", path: "/vat/switzerland-8-1-percent", country: "Switzerland (8.1% MWST)", rate: 8.1 },
    { locale: "pt", path: "/pt/iva/portugal-23-porcento", country: "Portugal (IVA 23%)", rate: 23 },
    { locale: "pt", path: "/pt/iva/portugal-13-porcento", country: "Portugal (IVA Intermédio 13%)", rate: 13 },
    { locale: "pt", path: "/pt/iva/portugal-6-porcento", country: "Portugal (IVA Reduzido 6%)", rate: 6 },
    { locale: "es", path: "/es/iva/espana-21-porcento", country: "España (IVA General 21%)", rate: 21 },
    { locale: "es", path: "/es/iva/espana-10-porcento", country: "España (IVA Reducido 10%)", rate: 10 },
  ];
  for (const vp of vatPresets) {
    scenarios.push({
      path: vp.path,
      locale: vp.locale,
      toolId: "vat",
      title: `${vp.country} Calculator — Add / Remove VAT & Margin | NumeraAI`,
      h1: `${vp.country} & Gross Profit Margin Calculator`,
      metaDescription: `Instantly add or extract ${vp.rate}% tax for ${vp.country} and calculate true net gross margin and markup.`,
      intro: `Use this instant ${vp.country} calculator to add or extract ${vp.rate}% tax while tracking your real profit margin on the net price.`,
      params: { amount: 1000, vatRatePct: vp.rate, mode: "add", unitCost: 450 },
      faqs: [{ q: `How do I extract ${vp.rate}% tax from a gross price?`, a: `Divide the gross amount by ${(1 + vp.rate / 100).toFixed(3)}. Switch Mode above to remove tax instantaneously.` }],
    });
  }

  // Auto / Personal Loan high-intent scenarios (18 pages across EN/PT/ES)
  for (const loanAmt of [5000, 10000, 15000, 20000, 30000, 50000]) {
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const f = formatMoney(loanAmt, "€", locale);
      const prefix = locale === "en" ? "/loan" : locale === "pt" ? "/pt/emprestimo" : "/es/prestamo";
      scenarios.push({
        path: `${prefix}/${loanAmt}-over-60-months`,
        locale,
        toolId: "loan",
        title:
          locale === "pt"
            ? `Empréstimo de ${f} a 60 Meses — Prestação Mensal e Juros 2026 | NumeraAI`
            : locale === "es"
              ? `Préstamo de ${f} a 60 Meses — Cuota Mensual e Intereses 2026 | NumeraAI`
              : `${f} Personal / Auto Loan Over 60 Months — Monthly Payment | NumeraAI`,
        h1:
          locale === "pt"
            ? `Simulador Crédito de ${f} a 60 Meses (Prestação & Poupança)`
            : locale === "es"
              ? `Préstamo de ${f} a 60 Meses: Cuota Mensual y Amortización`
              : `${f} Loan Over 60 Months: Monthly Payment & Early Payoff`,
        metaDescription:
          locale === "pt"
            ? `Calcule a prestação mensal, juros totais e poupança ao amortizar extra num crédito pessoal ou automóvel de ${f}.`
            : locale === "es"
              ? `Calcula la cuota mensual, intereses totales y ahorro al amortizar extra en un préstamo de ${f}.`
              : `Exact monthly payment, total interest, and early payoff savings on a ${f} personal or auto loan over 5 years.`,
        intro:
          locale === "pt"
            ? `Simule um crédito pessoal ou automóvel de ${f} a 5 anos (60 meses) e descubra quanto poupa em juros com apenas 100 €/mês de amortização extra.`
            : locale === "es"
              ? `Simula un préstamo personal o de coche de ${f} a 60 meses y comprueba cuánto ahorras amortizando 100 €/mes extra.`
              : `Simulate a ${f} auto or personal loan over 60 months and inspect how adding €100/month cuts months and interest.`,
        params: { amount: loanAmt, aprPct: 7.9, months: 60, extraMonthly: 100 },
        faqs: [
          {
            q: locale === "pt" ? `Qual a prestação mensal de ${f} a 60 meses?` : locale === "es" ? `¿Cuál es la cuota de ${f} a 60 meses?` : `What is the monthly payment on a ${f} 5-year loan?`,
            a: locale === "pt" ? `Veja a prestação mensal exata, total de juros e curva de saldo acima.` : locale === "es" ? `Consulta la cuota mensual exacta, intereses totales y curva de saldo arriba.` : `See the exact Monthly Payment KPI, interest overhead, and balance decay curve above.`,
          },
        ],
      });
    }
  }

  // Rent vs. Buy high-intent scenarios (15 pages across EN/PT/ES)
  for (const rvb of [
    { price: 200000, rent: 900 },
    { price: 250000, rent: 1100 },
    { price: 300000, rent: 1300 },
    { price: 400000, rent: 1650 },
    { price: 500000, rent: 2000 },
  ]) {
    for (const locale of ["en", "pt", "es"] as Locale[]) {
      const fP = formatMoney(rvb.price, "€", locale);
      const prefix = locale === "en" ? "/rent-vs-buy" : locale === "pt" ? "/pt/comprar-vs-arrendar" : "/es/comprar-vs-alquilar";
      scenarios.push({
        path: `${prefix}/${rvb.price}-home-vs-${rvb.rent}-rent`,
        locale,
        toolId: "rent-vs-buy",
        title:
          locale === "pt"
            ? `Comprar Casa de ${fP} ou Arrendar por ${rvb.rent} €/mês? (10 Anos) | NumeraAI`
            : locale === "es"
              ? `¿Comprar Casa de ${fP} o Alquilar por ${rvb.rent} €/mes? (10 Años) | NumeraAI`
              : `Buy a ${fP} Home vs. Rent for €${rvb.rent}/Month (10-Year Math) | NumeraAI`,
        h1:
          locale === "pt"
            ? `Comprar ${fP} vs. Arrendar por ${rvb.rent} €/mês (Património a 10 Anos)`
            : locale === "es"
              ? `Comprar ${fP} vs. Alquilar por ${rvb.rent} €/mes (Patrimonio a 10 Años)`
              : `Buy ${fP} vs. Rent at €${rvb.rent}/Month (10-Year Net Worth)`,
        metaDescription:
          locale === "pt"
            ? `Comparação patrimonial real entre comprar imóvel de ${fP} com crédito ou arrendar por ${rvb.rent} €/mês e investir a entrada num ETF.`
            : locale === "es"
              ? `Comparativa patrimonial entre comprar vivienda de ${fP} o alquilar por ${rvb.rent} €/mes e invertir la entrada en ETFs.`
              : `Compare 10-year net worth of buying a ${fP} property versus renting at €${rvb.rent}/month and investing your down payment in an ETF.`,
        intro:
          locale === "pt"
            ? `Compare o património líquido final ao fim de 10 anos entre comprar uma casa de ${fP} (20% entrada) ou arrendar por ${rvb.rent} €/mês investindo a diferença.`
            : locale === "es"
              ? `Compara el patrimonio neto a 10 años entre comprar una vivienda de ${fP} o alquilar por ${rvb.rent} €/mes invirtiendo la diferencia.`
              : `Compare 10-year net worth of buying a ${fP} home (20% down) vs. renting at €${rvb.rent}/month and investing the difference in a global ETF.`,
        params: { homePrice: rvb.price, downPaymentPct: 20, mortgageRatePct: 3.8, monthlyRent: rvb.rent, horizonYears: 10, homeAppreciationPct: 3, etfReturnPct: 7 },
        faqs: [
          {
            q: locale === "pt" ? `Compensa comprar por ${fP} ou arrendar por ${rvb.rent} €/mês?` : locale === "es" ? `¿Conviene comprar por ${fP} o alquilar por ${rvb.rent} €/mes?` : `Is it better to buy at ${fP} or rent at €${rvb.rent}/month?`,
            a: locale === "pt" ? `O cartão Vencedor e o gráfico duplo acima mostram quem constrói maior património líquido no horizonte escolhido.` : locale === "es" ? `La tarjeta Ganador y el gráfico doble superior comparan ambos patrimonios netos año a año.` : `The Winner KPI and dual-bar chart above compare exact buyer equity vs. renter ETF wealth year by year.`,
          },
        ],
      });
    }
  }

  return scenarios;
}
