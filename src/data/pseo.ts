import type { Locale, ToolCategory } from "../config/monetization.js";
import { COUNTRY_TAX_MODELS, type CountryCode } from "../core/finance.js";
import { formatMoney } from "../core/i18n.js";

export interface PseoScenario {
  path: string; // relative path without basePath, e.g. "/salary/us-100000" or "/pt/salario/portugal-35000"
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
  // 1. SALARY AFTER TAX — 10 Countries × High-Intent Salary Brackets (EN, PT, ES)
  // ------------------------------------------------------------------
  const salaryPlans: Array<{
    locale: Locale;
    segment: string;
    country: CountryCode;
    countrySlug: string;
    amounts: number[];
  }> = [
    // Tier-1 High-RPM English (US, UK, CA, DE, IE, NL, PT, ES, FR)
    { locale: "en", segment: "salary", country: "US", countrySlug: "us", amounts: [50000, 65000, 75000, 85000, 100000, 120000, 150000, 200000] },
    { locale: "en", segment: "salary", country: "UK", countrySlug: "uk", amounts: [35000, 45000, 55000, 65000, 80000, 100000, 125000] },
    { locale: "en", segment: "salary", country: "DE", countrySlug: "germany", amounts: [45000, 55000, 65000, 75000, 90000, 110000] },
    { locale: "en", segment: "salary", country: "IE", countrySlug: "ireland", amounts: [45000, 60000, 75000, 90000, 120000] },
    { locale: "en", segment: "salary", country: "NL", countrySlug: "netherlands", amounts: [45000, 60000, 75000, 90000, 110000] },
    { locale: "en", segment: "salary", country: "CA", countrySlug: "canada", amounts: [60000, 80000, 100000, 130000] },
    { locale: "en", segment: "salary", country: "PT", countrySlug: "portugal", amounts: [25000, 35000, 50000, 70000] },
    { locale: "en", segment: "salary", country: "ES", countrySlug: "spain", amounts: [30000, 45000, 60000, 80000] },
    { locale: "en", segment: "salary", country: "FR", countrySlug: "france", amounts: [40000, 55000, 70000, 90000] },
    // High-Volume Portuguese (Portugal, Brasil, Alemanha, Irlanda, EUA)
    { locale: "pt", segment: "pt/salario", country: "PT", countrySlug: "portugal", amounts: [18000, 22000, 28000, 35000, 45000, 60000, 80000] },
    { locale: "pt", segment: "pt/salario", country: "BR", countrySlug: "brasil", amounts: [48000, 72000, 96000, 120000, 180000, 240000] },
    { locale: "pt", segment: "pt/salario", country: "DE", countrySlug: "alemanha", amounts: [50000, 65000, 85000] },
    { locale: "pt", segment: "pt/salario", country: "IE", countrySlug: "irlanda", amounts: [50000, 70000, 90000] },
    { locale: "pt", segment: "pt/salario", country: "US", countrySlug: "eua", amounts: [75000, 100000, 140000] },
    // High-Volume Spanish (España, Alemania, EE.UU., Reino Unido, Portugal)
    { locale: "es", segment: "es/salario", country: "ES", countrySlug: "espana", amounts: [24000, 30000, 36000, 45000, 55000, 70000, 90000] },
    { locale: "es", segment: "es/salario", country: "DE", countrySlug: "alemania", amounts: [50000, 65000, 80000] },
    { locale: "es", segment: "es/salario", country: "US", countrySlug: "eeuu", amounts: [70000, 100000, 130000] },
    { locale: "es", segment: "es/salario", country: "UK", countrySlug: "reino-unido", amounts: [45000, 65000] },
    { locale: "es", segment: "es/salario", country: "PT", countrySlug: "portugal", amounts: [30000, 45000] },
  ];

  for (const plan of salaryPlans) {
    const c = COUNTRY_TAX_MODELS[plan.country];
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
          metaDescription: `Exact 2026 take-home pay breakdown for a ${formatted} annual salary in ${cName}: income tax, social security, monthly net pay, effective tax rate, and AI tips.`,
          intro: `If you earn ${formatted} gross per year in ${cName}, your real monthly take-home pay depends on ${c.taxAuthority}. Below is the exact pre-computed 2026 breakdown along with an interactive calculator to adjust pension contributions or payment periods.`,
          params: {
            country: plan.country,
            grossAnnual: gross,
            paymentsPerYear: c.defaultPaymentsPerYear,
            pensionPct: 0,
          },
          faqs: [
            {
              q: `How much is ${formatted} a year per month after tax in ${cName}?`,
              a: `Use the pre-computed summary card above for the exact net monthly figure across ${c.defaultPaymentsPerYear} annual installments under ${c.taxAuthority}.`,
            },
            {
              q: `How can I lower my income tax on a ${formatted} salary in ${cName}?`,
              a: `Making pre-tax pension or retirement contributions reduces taxable income at your highest marginal bracket. Adjust the Pension % input above to simulate the exact tax savings.`,
            },
          ],
        });
      } else if (plan.locale === "pt") {
        scenarios.push({
          path: `/${plan.segment}/${plan.countrySlug}-${gross}`,
          locale: "pt",
          toolId: "salary",
          title: `Quanto é ${formatted} Brutos em Salário Líquido em ${cName} (2026) | NumeraAI`,
          h1: `${formatted} Brutos Anuais em ${cName}: Salário Líquido 2026`,
          metaDescription: `Descubra o salário líquido mensal de ${formatted} brutos anuais em ${cName} em 2026: IRS/IRPF, Segurança Social, taxa efetiva e dicas de otimização IA.`,
          intro: `Um rendimento bruto anual de ${formatted} em ${cName} está sujeito às regras de ${c.taxAuthority}. Consulte abaixo o cálculo líquido imediato (${c.defaultPaymentsPerYear} meses) e personalize contribuições de reforma no simulador interativo.`,
          params: {
            country: plan.country,
            grossAnnual: gross,
            paymentsPerYear: c.defaultPaymentsPerYear,
            pensionPct: 0,
          },
          faqs: [
            {
              q: `Quanto recebo por mês líquido com ${formatted} anuais em ${cName}?`,
              a: `O valor líquido mensal exato encontra-se destacado no cartão principal acima, já descontando imposto progressivo e contribuições sociais.`,
            },
            {
              q: `Posso simular em 12 ou 14 meses?`,
              a: `Sim — alterne o seletor de pagamentos anuais entre 12 e 14 meses no simulador acima para ver o valor com ou sem duodécimos.`,
            },
          ],
        });
      } else {
        scenarios.push({
          path: `/${plan.segment}/${plan.countrySlug}-${gross}`,
          locale: "es",
          toolId: "salary",
          title: `Cuánto es ${formatted} Brutos en Salario Neto en ${cName} (2026) | NumeraAI`,
          h1: `Salario Neto de ${formatted} Brutos en ${cName} (2026)`,
          metaDescription: `Cálculo exacto del sueldo neto mensual para ${formatted} brutos anuales en ${cName}: IRPF, Seguridad Social, tipo efectivo y optimización IA.`,
          intro: `Con un salario bruto anual de ${formatted} en ${cName}, el neto real depende de ${c.taxAuthority}. Revisa el desglose precalculado para ${c.defaultPaymentsPerYear} pagas y ajusta cualquier parámetro en el simulador interactivo.`,
          params: {
            country: plan.country,
            grossAnnual: gross,
            paymentsPerYear: c.defaultPaymentsPerYear,
            pensionPct: 0,
          },
          faqs: [
            {
              q: `¿Cuánto queda limpio al mes ganando ${formatted} al año en ${cName}?`,
              a: `Consulta la tarjeta principal superior para ver el neto mensual exacto tras IRPF y cotizaciones sociales.`,
            },
            {
              q: `¿Funciona para 12 y 14 pagas?`,
              a: `Sí, puedes alternar al instante entre 12 y 14 pagas en el selector del simulador.`,
            },
          ],
        });
      }
    }
  }

  // ------------------------------------------------------------------
  // 2. MORTGAGE SCENARIOS — EN, PT, ES (36 high-intent loan amounts)
  // ------------------------------------------------------------------
  const mortgageEn = [150000, 200000, 250000, 300000, 350000, 400000, 500000, 600000, 750000, 1000000];
  for (const price of mortgageEn) {
    const f = formatMoney(price, "€", "en");
    scenarios.push({
      path: `/mortgage/${price}-home-loan`,
      locale: "en",
      toolId: "mortgage",
      title: `${f} Home Mortgage Payment Calculator & Stress Test (2026) | NumeraAI`,
      h1: `${f} Property Mortgage Payment & Amortization Schedule`,
      metaDescription: `Exact monthly mortgage payment, total interest, +2% rate stress test, and 30-year amortization schedule for a ${f} property with 20% down.`,
      intro: `Buying a ${f} property with a standard 20% down payment means financing ${formatMoney(price * 0.8, "€", "en")}. Inspect the pre-calculated 30-year payment, +1%/+2% interest shock stress test, and extra payment savings below.`,
      params: { propertyPrice: price, downPaymentPct: 20, annualInterestPct: 3.8, termYears: 30, extraMonthlyPayment: 150 },
      faqs: [
        { q: `What is the monthly payment on a ${f} home?`, a: `With 20% down and a 3.8% 30-year rate, see the exact monthly figure and interest breakdown in the live calculator above.` },
        { q: `How much does a +2% interest rate rise cost?`, a: `Check the Euribor / Rate Stress Test card above to verify household affordability before committing to a variable rate.` },
      ],
    });
  }

  const mortgagePt = [150000, 200000, 250000, 300000, 350000, 400000, 500000, 600000];
  for (const price of mortgagePt) {
    const f = formatMoney(price, "€", "pt");
    scenarios.push({
      path: `/pt/credito-habitacao/${price}-euros`,
      locale: "pt",
      toolId: "mortgage",
      title: `Simulador Crédito Habitação ${f} — Prestação Mensal e Euribor 2026 | NumeraAI`,
      h1: `Crédito Habitação de ${f}: Prestação Mensal & Teste de Stress`,
      metaDescription: `Calcule a prestação mensal, juros totais, teste de stress Euribor +2% e plano de amortização para comprar casa de ${f}.`,
      intro: `Na compra de uma casa de ${f} com 20% de entrada (${formatMoney(price * 0.2, "€", "pt")}), o capital financiado é de ${formatMoney(price * 0.8, "€", "pt")}. Simule abaixo a prestação mensal, impacto de subidas na Euribor e poupança com amortização antecipada.`,
      params: { propertyPrice: price, downPaymentPct: 20, annualInterestPct: 3.7, termYears: 30, extraMonthlyPayment: 150 },
      faqs: [
        { q: `Qual a prestação mensal para uma casa de ${f}?`, a: `Com 20% de entrada a 30 anos e taxa de 3,7%, o valor mensal exato e o total de juros aparecem calculados no topo desta página.` },
        { q: `Quanto poupo se amortizar 150 €/mês extra?`, a: `O cartão de poupança antecipada mostra exatamente quantos anos e milhares de euros poupa em juros bancários.` },
      ],
    });
  }

  const mortgageEs = [150000, 200000, 250000, 300000, 350000, 400000, 500000];
  for (const price of mortgageEs) {
    const f = formatMoney(price, "€", "es");
    scenarios.push({
      path: `/es/hipoteca/${price}-euros`,
      locale: "es",
      toolId: "mortgage",
      title: `Hipoteca de ${f} — Cuota Mensual, Intereses y Estrés Euríbor 2026 | NumeraAI`,
      h1: `Simulador Hipoteca de ${f}: Cuota Mensual y Amortización`,
      metaDescription: `Calcula la cuota mensual, intereses totales, estrés de tipos +2% y tabla anual de amortización para una vivienda de ${f}.`,
      intro: `Para comprar una vivienda de ${f} aportando el 20% de entrada (${formatMoney(price * 0.2, "€", "es")}), la hipoteca solicitada asciende a ${formatMoney(price * 0.8, "€", "es")}. Analiza cuota, intereses y ahorro por amortización abajo.`,
      params: { propertyPrice: price, downPaymentPct: 20, annualInterestPct: 3.6, termYears: 30, extraMonthlyPayment: 150 },
      faqs: [
        { q: `¿Cuál es la cuota mensual de una vivienda de ${f}?`, a: `Consulta la cuota mensual exacta, intereses totales y cuadro año a año en el simulador superior.` },
      ],
    });
  }

  // ------------------------------------------------------------------
  // 3. COMPOUND INTEREST SCENARIOS — EN, PT, ES (36 wealth scenarios)
  // ------------------------------------------------------------------
  const compoundSpecs = [
    { monthly: 200, years: 20 },
    { monthly: 300, years: 20 },
    { monthly: 500, years: 10 },
    { monthly: 500, years: 20 },
    { monthly: 500, years: 30 },
    { monthly: 750, years: 20 },
    { monthly: 1000, years: 10 },
    { monthly: 1000, years: 15 },
    { monthly: 1000, years: 20 },
    { monthly: 1000, years: 25 },
    { monthly: 1500, years: 20 },
    { monthly: 2000, years: 15 },
  ];

  for (const sp of compoundSpecs) {
    // EN
    scenarios.push({
      path: `/compound/invest-${sp.monthly}-monthly-${sp.years}-years`,
      locale: "en",
      toolId: "compound",
      title: `Investing €${sp.monthly}/Month for ${sp.years} Years — Compound Interest Projection | NumeraAI`,
      h1: `How Much Does €${sp.monthly}/Month Grow Over ${sp.years} Years?`,
      metaDescription: `See the exact compound interest value of investing €${sp.monthly} every month for ${sp.years} years at 7.5% annual return, including inflation-adjusted purchasing power.`,
      intro: `Investing €${sp.monthly} every month for ${sp.years} years equals €${(sp.monthly * 12 * sp.years).toLocaleString("en-US")} in total contributions — yet compounding turns those regular deposits into far greater wealth. Adjust return %, inflation, or initial deposit below.`,
      params: { initialAmount: 2000, monthlyContribution: sp.monthly, annualReturnPct: 7.5, years: sp.years, inflationPct: 2.5, capitalGainsTaxPct: 20 },
      faqs: [
        { q: `What is €${sp.monthly} a month worth after ${sp.years} years at 7.5%?`, a: `The exact nominal balance, inflation-adjusted real value, and compound interest share are computed live in the chart and table above.` },
      ],
    });
    // PT
    scenarios.push({
      path: `/pt/juros-compostos/investir-${sp.monthly}-euros-mes-${sp.years}-anos`,
      locale: "pt",
      toolId: "compound",
      title: `Investir ${sp.monthly} €/mês Durante ${sp.years} Anos — Juros Compostos | NumeraAI`,
      h1: `Quanto Rende Investir ${sp.monthly} €/mês Durante ${sp.years} Anos?`,
      metaDescription: `Simulação exata de juros compostos ao investir ${sp.monthly} € por mês durante ${sp.years} anos a 7,5%/ano, com poder de compra ajustado à inflação.`,
      intro: `Ao investir ${sp.monthly} € todos os meses durante ${sp.years} anos, reforça um total de ${formatMoney(sp.monthly * 12 * sp.years, "€", "pt")}. Veja abaixo quanto os juros compostos acrescentam e qual o valor real descontando a inflação.`,
      params: { initialAmount: 2000, monthlyContribution: sp.monthly, annualReturnPct: 7.5, years: sp.years, inflationPct: 2.5, capitalGainsTaxPct: 28 },
      faqs: [
        { q: `Quanto acumulo investindo ${sp.monthly} €/mês por ${sp.years} anos?`, a: `Veja o saldo nominal, o valor líquido de impostos e o poder de compra real ajustado à inflação nos cartões acima.` },
      ],
    });
    // ES
    scenarios.push({
      path: `/es/interes-compuesto/invertir-${sp.monthly}-euros-mes-${sp.years}-anos`,
      locale: "es",
      toolId: "compound",
      title: `Invertir ${sp.monthly} €/mes Durante ${sp.years} Años — Interés Compuesto | NumeraAI`,
      h1: `¿Cuánto Crecen ${sp.monthly} €/mes en ${sp.years} Años con Interés Compuesto?`,
      metaDescription: `Calcula el capital final al invertir ${sp.monthly} € cada mes durante ${sp.years} años al 7,5% anual, descontando inflación e impuestos.`,
      intro: `Invertir ${sp.monthly} € cada mes durante ${sp.years} años suma ${formatMoney(sp.monthly * 12 * sp.years, "€", "es")} aportados. Descubre cómo multiplica tu patrimonio el interés compuesto en la tabla anual interactiva.`,
      params: { initialAmount: 2000, monthlyContribution: sp.monthly, annualReturnPct: 7.5, years: sp.years, inflationPct: 2.5, capitalGainsTaxPct: 21 },
      faqs: [
        { q: `¿Cuánto dinero tendré invirtiendo ${sp.monthly} €/mes durante ${sp.years} años?`, a: `Consulta el resultado exacto nominal, real (ajustado a inflación) y neto de impuestos en el simulador superior.` },
      ],
    });
  }

  // ------------------------------------------------------------------
  // 4. FIRE & FREELANCE & LOAN & RENT-VS-BUY HIGH-INTENT SCENARIOS (36 pages)
  // ------------------------------------------------------------------
  const fireMonthly = [1500, 2000, 2500, 3000, 4000, 5000];
  for (const exp of fireMonthly) {
    scenarios.push({
      path: `/fire/retire-on-${exp}-per-month`,
      locale: "en",
      toolId: "fire",
      title: `How Much Do You Need to Retire on €${exp}/Month? (FIRE Calculator) | NumeraAI`,
      h1: `Retiring Early on €${exp}/Month: Exact FIRE Portfolio Target`,
      metaDescription: `Calculate the exact Lean, Standard (4% rule), and Fat FIRE portfolio required to generate €${exp}/month in sustainable passive income.`,
      intro: `Generating €${exp}/month (€${(exp * 12).toLocaleString("en-US")}/year) in sustainable passive income requires a portfolio of €${(exp * 12 * 25).toLocaleString("en-US")} under the classic 4% Safe Withdrawal Rate. Customize your current savings and monthly investment below.`,
      params: { monthlyExpenses: exp, currentPortfolio: 30000, monthlyInvestment: Math.round(exp * 0.5), realReturnPct: 5.5, safeWithdrawalRatePct: 4 },
      faqs: [{ q: `How much invested yields €${exp} a month safely?`, a: `At a 4% safe withdrawal rate, you need 25× annual spending (€${(exp * 12 * 25).toLocaleString("en-US")}). At a conservative 3.5% rate, target €${Math.round((exp * 12) / 0.035).toLocaleString("en-US")}.` }],
    });
    scenarios.push({
      path: `/pt/fire/viver-de-rendimentos-${exp}-euros-mes`,
      locale: "pt",
      toolId: "fire",
      title: `Quanto Precisa para Ganhar ${exp} €/mês de Renda Passiva (FIRE) | NumeraAI`,
      h1: `Viver de Rendimentos com ${exp} €/mês: Meta FIRE Exata`,
      metaDescription: `Descubra quanto capital investido precisa para gerar ${exp} €/mês de renda passiva sustentável segundo a regra dos 4% e em quantos anos lá chega.`,
      intro: `Para gerar ${exp} €/mês (${formatMoney(exp * 12, "€", "pt")}/ano) de forma sustentável pela regra dos 4%, a meta FIRE padrão é de ${formatMoney(exp * 12 * 25, "€", "pt")}. Ajuste o seu capital atual e poupança mensal abaixo.`,
      params: { monthlyExpenses: exp, currentPortfolio: 20000, monthlyInvestment: Math.round(exp * 0.45), realReturnPct: 5.5, safeWithdrawalRatePct: 4 },
      faqs: [{ q: `Quanto investir para receber ${exp} € por mês sem trabalhar?`, a: `Pela regra dos 4% (25× despesas anuais), precisa de ${formatMoney(exp * 12 * 25, "€", "pt")} investidos em carteira diversificada.` }],
    });
    scenarios.push({
      path: `/es/fire/vivir-de-rentas-${exp}-euros-mes`,
      locale: "es",
      toolId: "fire",
      title: `Cuánto Necesitas para Vivir de Rentas con ${exp} €/mes (FIRE) | NumeraAI`,
      h1: `Vivir de Rentas con ${exp} €/mes: Objetivo FIRE Exacto`,
      metaDescription: `Calcula el capital necesario para generar ${exp} €/mes de ingresos pasivos sostenibles con la regla del 4% y cuántos años tardarás.`,
      intro: `Generar ${exp} €/mes (${formatMoney(exp * 12, "€", "es")}/año) de renta pasiva sostenible requiere un objetivo FIRE de ${formatMoney(exp * 12 * 25, "€", "es")} al 4% anual. Ajusta tus ahorros mensuales en el simulador.`,
      params: { monthlyExpenses: exp, currentPortfolio: 20000, monthlyInvestment: Math.round(exp * 0.45), realReturnPct: 5.5, safeWithdrawalRatePct: 4 },
      faqs: [{ q: `¿Cuánto capital genera ${exp} € al mes de ingresos pasivos?`, a: `Aplicando la regla del 4%, necesitarías aproximadamente ${formatMoney(exp * 12 * 25, "€", "es")} invertidos.` }],
    });
  }

  const freelanceTargets = [40000, 60000, 80000, 100000, 120000, 150000];
  for (const net of freelanceTargets) {
    scenarios.push({
      path: `/freelance/hourly-rate-for-${net}-net`,
      locale: "en",
      toolId: "freelance",
      title: `What Freelance Hourly Rate Do I Need to Net €${net.toLocaleString("en-US")}/Year? | NumeraAI`,
      h1: `Freelance Hourly & Day Rate to Net €${net.toLocaleString("en-US")}/Year`,
      metaDescription: `Exact freelance hourly rate, daily rate, and monthly gross billing needed to take home €${net.toLocaleString("en-US")} net after taxes, expenses, and vacation.`,
      intro: `Taking home €${net.toLocaleString("en-US")} net as an independent consultant requires factoring in self-employment tax, overhead, holidays, and non-billable sales hours. Inspect your exact floor rate below.`,
      params: { targetNetAnnual: net, monthlyBusinessCosts: 450, effectiveTaxPct: 32, billableHoursPerWeek: 28, workingWeeksPerYear: 44 },
      faqs: [{ q: `How many billable hours should I plan per year?`, a: `Most healthy solo consultants bill 1,100–1,300 hours per year after accounting for sales, admin, and 4–6 weeks of time off.` }],
    });
    scenarios.push({
      path: `/pt/freelancer/preco-hora-para-${net}-liquidos`,
      locale: "pt",
      toolId: "freelance",
      title: `Quanto Cobrar por Hora para Ganhar ${formatMoney(net, "€", "pt")} Líquidos (Freelancer) | NumeraAI`,
      h1: `Tarifa Hora & Dia para Ganhar ${formatMoney(net, "€", "pt")} Líquidos/Ano`,
      metaDescription: `Descubra o preço/hora mínimo e faturação mensal necessária em recibos verdes ou unipessoal para levar ${formatMoney(net, "€", "pt")} líquidos para casa.`,
      intro: `Para atingir ${formatMoney(net, "€", "pt")} líquidos por ano trabalhando por conta própria, precisa cobrir impostos, custos fixos, férias e horas administrativas não faturáveis. Veja a sua tarifa mínima abaixo.`,
      params: { targetNetAnnual: net, monthlyBusinessCosts: 400, effectiveTaxPct: 32, billableHoursPerWeek: 28, workingWeeksPerYear: 44 },
      faqs: [{ q: `O IVA entra no preço/hora calculado?`, a: `Não — o valor/hora calculado é sempre líquido (antes de IVA). Adicione a taxa de IVA aplicável (ou isenção intracomunitária) na fatura.` }],
    });
  }

  // VAT quick scenarios (6 pages across PT/ES/UK/DE/FR/EN)
  const vatPresets: Array<{ locale: Locale; path: string; country: string; rate: number; amount: number }> = [
    { locale: "en", path: "/vat/uk-20-percent", country: "United Kingdom (20% VAT)", rate: 20, amount: 1000 },
    { locale: "en", path: "/vat/germany-19-percent", country: "Germany (19% MwSt)", rate: 19, amount: 1000 },
    { locale: "en", path: "/vat/france-20-percent", country: "France (20% TVA)", rate: 20, amount: 1000 },
    { locale: "pt", path: "/pt/iva/portugal-23-porcento", country: "Portugal (IVA 23%)", rate: 23, amount: 1000 },
    { locale: "pt", path: "/pt/iva/portugal-6-porcento", country: "Portugal (IVA Reduzido 6%)", rate: 6, amount: 1000 },
    { locale: "es", path: "/es/iva/espana-21-porcento", country: "España (IVA 21%)", rate: 21, amount: 1000 },
  ];
  for (const vp of vatPresets) {
    scenarios.push({
      path: vp.path,
      locale: vp.locale,
      toolId: "vat",
      title: `${vp.country} Calculator — Add / Remove VAT & Profit Margin | NumeraAI`,
      h1: `${vp.country} & Gross Profit Margin Calculator`,
      metaDescription: `Instantly add or extract ${vp.rate}% tax for ${vp.country} and calculate true net gross margin and markup.`,
      intro: `Use this instant ${vp.country} calculator to add or strip out ${vp.rate}% tax while tracking your real profit margin on the tax-free net price.`,
      params: { amount: vp.amount, vatRatePct: vp.rate, mode: "add", unitCost: 450 },
      faqs: [{ q: `How do I remove ${vp.rate}% VAT from a gross price?`, a: `Divide the VAT-inclusive total by ${(1 + vp.rate / 100).toFixed(2)}. Toggle "Remove VAT" above for instant calculation.` }],
    });
  }

  return scenarios;
}
