import type { Locale, ToolCategory } from "../config/monetization.js";

export interface ToolDefinition {
  id: ToolCategory;
  icon: string;
  slugs: Record<Locale, string>;
  names: Record<Locale, string>;
  shortDesc: Record<Locale, string>;
  seoTitle: Record<Locale, string>;
  seoDesc: Record<Locale, string>;
  rpmBadge: string;
  defaults: Record<string, number | string>;
}

export const TOOLS: ToolDefinition[] = [
  {
    id: "salary",
    icon: "💼",
    slugs: { en: "salary-after-tax", pt: "salario-liquido", es: "salario-neto" },
    names: {
      en: "Net Salary & Income Tax Calculator (14 Countries)",
      pt: "Calculadora de Salário Líquido (14 Países)",
      es: "Calculadora de Salario Neto (14 Países)",
    },
    shortDesc: {
      en: "Convert gross annual salary into exact monthly take-home pay across 14 countries (US, UK, Switzerland, Australia, Germany, Portugal, Spain, France, Italy, Belgium, Ireland, Netherlands, Canada, Brazil).",
      pt: "Converta salário bruto anual em rendimento líquido mensal (12 ou 14 meses) em 14 países (Portugal, Brasil, Suíça, EUA, Alemanha, Espanha e mais).",
      es: "Convierte salario bruto anual en sueldo neto mensual (12 o 14 pagas) en 14 países (España, Suiza, EE.UU., Alemania, Portugal y más).",
    },
    seoTitle: {
      en: "2026 Net Salary After Tax Calculator (14 Countries: US, UK, CH, AU, EU) | NumeraAI",
      pt: "Calculadora Salário Líquido 2026 (14 Países: Portugal, Brasil, Suíça, EUA, UE) | NumeraAI",
      es: "Calculadora Salario Neto 2026 (14 Países: España, Suiza, EE.UU., Alemania) | NumeraAI",
    },
    seoDesc: {
      en: "Free 2026 take-home pay calculator across 14 countries. Instant breakdown of income tax, social security, effective tax rate, and marginal bracket.",
      pt: "Calcule o salário líquido mensal em 14 países em 2026. Desglose instantâneo de IRS/IRPF, Segurança Social, taxa efetiva e escalão marginal.",
      es: "Calcula tu sueldo neto mensual en 14 países en 2026. Desglose instantáneo de IRPF, Seguridad Social, tipo efectivo y tramo marginal.",
    },
    rpmBadge: "Top RPM · 14 Countries",
    defaults: { country: "US", grossAnnual: 85000, paymentsPerYear: 12, pensionPct: 5 },
  },
  {
    id: "offer-compare",
    icon: "🌍",
    slugs: { en: "compare-job-offers", pt: "comparar-propostas-salario", es: "comparar-ofertas-salario" },
    names: {
      en: "International Job Offer & Salary Comparator",
      pt: "Comparador Internacional de Propostas Salariais",
      es: "Comparador Internacional de Ofertas Salariales",
    },
    shortDesc: {
      en: "Compare two job offers side-by-side across 14 countries after local taxes and social security, normalized to monthly EUR net pay.",
      pt: "Compare duas propostas de trabalho lado a lado entre 14 países após impostos locais, convertidas para líquido mensal em EUR.",
      es: "Compara dos ofertas de empleo cara a cara entre 14 países tras impuestos locales, normalizadas a neto mensual en EUR.",
    },
    seoTitle: {
      en: "International Salary & Job Offer Comparator (14 Countries After Tax) | NumeraAI",
      pt: "Comparador de Salário Líquido Entre Países 2026 (PT, Suíça, Alemanha, EUA) | NumeraAI",
      es: "Comparador de Salario Neto Entre Países 2026 (ES, Suiza, Alemania, EE.UU.) | NumeraAI",
    },
    seoDesc: {
      en: "Should you take €45k in Portugal, €70k in Germany, or CHF 115k in Switzerland? Compare net monthly take-home pay side-by-side.",
      pt: "Compensa mais ganhar 45.000 € em Portugal, 70.000 € na Alemanha ou 115.000 CHF na Suíça? Compare o líquido real lado a lado.",
      es: "¿Conviene más ganar 45.000 € en España, 70.000 € en Alemania o 115.000 CHF en Suiza? Compara el neto mensual real.",
    },
    rpmBadge: "Viral · Expats & Remote",
    defaults: { countryA: "PT", grossA: 45000, countryB: "DE", grossB: 72000 },
  },
  {
    id: "mortgage",
    icon: "🏠",
    slugs: { en: "mortgage-calculator", pt: "credito-habitacao", es: "calculadora-hipoteca" },
    names: {
      en: "Mortgage & Euribor Stress-Test Calculator",
      pt: "Simulador de Crédito Habitação & Euribor",
      es: "Simulador de Hipoteca y Test de Estrés",
    },
    shortDesc: {
      en: "Simulate monthly payments, total interest, +1%/+2% rate stress tests, extra payment savings, and year-by-year amortization schedules.",
      pt: "Simule prestação mensal, juros totais, teste de stress +1%/+2% na Euribor, poupança com amortização antecipada e tabela anual.",
      es: "Simula tu cuota hipotecaria mensual, intereses totales, estrés de tipos +1%/+2%, ahorro por amortización y cuadro anual.",
    },
    seoTitle: {
      en: "2026 Mortgage Payment & Amortization Stress-Test Calculator | NumeraAI",
      pt: "Simulador Crédito Habitação 2026 com Teste de Stress Euribor | NumeraAI",
      es: "Calculadora de Hipoteca 2026 con Cuadro de Amortización y Estrés | NumeraAI",
    },
    seoDesc: {
      en: "Calculate exact monthly mortgage payments, LTV ratio, total interest, +2% rate stress tests, and early repayment savings.",
      pt: "Calcule a prestação mensal do crédito habitação, LTV, juros totais e impacto de subidas na Euribor ou amortizações extra.",
      es: "Calcula la cuota mensual exacta de tu hipoteca, intereses totales, impacto del Euríbor +2% y ahorro por amortización.",
    },
    rpmBadge: "Top RPM · Real Estate",
    defaults: { propertyPrice: 300000, downPaymentPct: 20, annualInterestPct: 3.8, termYears: 30, extraMonthlyPayment: 150 },
  },
  {
    id: "compound",
    icon: "📈",
    slugs: { en: "compound-interest", pt: "juros-compostos", es: "interes-compuesto" },
    names: {
      en: "Compound Interest & Real Wealth Calculator",
      pt: "Calculadora de Juros Compostos & Inflação",
      es: "Calculadora de Interés Compuesto e Inflación",
    },
    shortDesc: {
      en: "Project long-term ETF & investment growth with monthly contributions, inflation-adjusted purchasing power, and capital gains tax drag.",
      pt: "Projete o crescimento do seu património em ETFs com reforços mensais, poder de compra ajustado à inflação e imposto sobre mais-valias.",
      es: "Proyecta el crecimiento de tus inversiones en ETFs con aportaciones mensuales, valor real ajustado a inflación e impuestos.",
    },
    seoTitle: {
      en: "Compound Interest Calculator with Inflation & Tax Drag (2026) | NumeraAI",
      pt: "Calculadora de Juros Compostos 2026 com Inflação Real e Imposto | NumeraAI",
      es: "Calculadora de Interés Compuesto 2026 con Inflación Real | NumeraAI",
    },
    seoDesc: {
      en: "See how monthly investments compound over 5 to 40 years after inflation and taxes, with visual stacked charts and CSV export.",
      pt: "Simule juros compostos mensais de 5 a 40 anos descontando inflação e impostos, com gráfico evolutivo e exportação CSV.",
      es: "Simula el interés compuesto mensual de 5 a 40 años descontando inflación e impuestos, con gráfico y tabla CSV.",
    },
    rpmBadge: "Top RPM · Investing",
    defaults: { initialAmount: 5000, monthlyContribution: 500, annualReturnPct: 7.5, years: 20, inflationPct: 2.5, capitalGainsTaxPct: 20 },
  },
  {
    id: "dividends",
    icon: "💰",
    slugs: { en: "dividend-income-calculator", pt: "calculadora-dividendos", es: "calculadora-dividendos" },
    names: {
      en: "Dividend Snowball & Passive Income Calculator",
      pt: "Calculadora de Dividendos & Renda Passiva",
      es: "Calculadora de Dividendos y Renta Pasiva",
    },
    shortDesc: {
      en: "Simulate monthly passive income from dividend ETFs & stocks with DRIP reinvestment, dividend growth, and withholding tax.",
      pt: "Simule renda mensal passiva com ações e ETFs de dividendos (DRIP), crescimento anual do dividendo, imposto e meta de 1.000 €/mês.",
      es: "Simula ingresos pasivos mensuales por dividendos (DRIP), crecimiento anual, retención fiscal y capital para 1.000 €/mes.",
    },
    seoTitle: {
      en: "Dividend Snowball Calculator — Passive Monthly Income & DRIP (2026) | NumeraAI",
      pt: "Calculadora de Dividendos Mensais 2026 — Renda Passiva & DRIP | NumeraAI",
      es: "Calculadora de Dividendos Mensuales 2026 — Renta Pasiva y DRIP | NumeraAI",
    },
    seoDesc: {
      en: "Calculate how much invested capital generates €500, €1,000, or €3,000/month in net passive dividends with DRIP compounding.",
      pt: "Descubra quanto precisa investir em dividendos para ganhar 500 €, 1.000 € ou 3.000 €/mês líquidos de renda passiva.",
      es: "Descubre cuánto capital en dividendos necesitas para cobrar 500 €, 1.000 € o 3.000 €/mes netos de renta pasiva.",
    },
    rpmBadge: "High Search · Passive Income",
    defaults: { initialPortfolio: 15000, monthlyInvestment: 500, dividendYieldPct: 4.2, dividendGrowthPct: 4.5, dividendTaxPct: 25, years: 15 },
  },
  {
    id: "fire",
    icon: "🔥",
    slugs: { en: "fire-retirement", pt: "reforma-fire", es: "retiro-fire" },
    names: {
      en: "FIRE & Early Retirement Planner",
      pt: "Calculadora FIRE & Independência Financeira",
      es: "Calculadora FIRE e Independencia Financiera",
    },
    shortDesc: {
      en: "Compute your exact Financial Independence number (Lean, Standard, and Fat FIRE), years to retirement, and wealth curve.",
      pt: "Descubra o capital exato para viver de rendimentos (Lean, Standard e Fat FIRE), quantos anos faltam e a curva de património.",
      es: "Calcula tu número exacto de Independencia Financiera (Lean, Standard y Fat FIRE), años restantes y curva patrimonial.",
    },
    seoTitle: {
      en: "FIRE Retirement Calculator — Financial Independence & 4% Rule | NumeraAI",
      pt: "Calculadora FIRE 2026 — Independência Financeira e Regra dos 4% | NumeraAI",
      es: "Calculadora FIRE 2026 — Independencia Financiera y Regla del 4% | NumeraAI",
    },
    seoDesc: {
      en: "Calculate when you can retire early with Lean, Standard, and Fat FIRE targets using customizable safe withdrawal rates.",
      pt: "Calcule em quantos anos atinge a liberdade financeira com metas Lean, Standard e Fat FIRE personalizáveis.",
      es: "Calcula en cuántos años lograrás la libertad financiera con objetivos Lean, Standard y Fat FIRE.",
    },
    rpmBadge: "Top RPM · Retirement",
    defaults: { monthlyExpenses: 2200, currentPortfolio: 25000, monthlyInvestment: 1000, realReturnPct: 5.5, safeWithdrawalRatePct: 4 },
  },
  {
    id: "savings-goal",
    icon: "🎯",
    slugs: { en: "savings-goal-calculator", pt: "meta-de-poupanca", es: "meta-de-ahorro" },
    names: {
      en: "Savings Goal & Emergency Fund Calculator",
      pt: "Calculadora de Meta de Poupança & Fundo Emergência",
      es: "Calculadora de Meta de Ahorro y Fondo Emergencia",
    },
    shortDesc: {
      en: "Find the exact monthly saving needed to reach €10k, €50k, €100k, or a house down payment on your exact timeline.",
      pt: "Descubra quanto poupar por mês para juntar 10.000 €, 50.000 € ou a entrada de uma casa no prazo que definir.",
      es: "Descubre cuánto debes ahorrar cada mes para juntar 10.000 €, 50.000 € o la entrada de una vivienda en tu plazo.",
    },
    seoTitle: {
      en: "Savings Goal Calculator — Monthly Deposit Needed to Hit Any Target | NumeraAI",
      pt: "Quanto Poupar por Mês? Calculadora de Meta de Poupança 2026 | NumeraAI",
      es: "¿Cuánto Ahorrar al Mes? Calculadora de Meta de Ahorro 2026 | NumeraAI",
    },
    seoDesc: {
      en: "Calculate exact monthly deposits needed to reach your savings target or emergency fund with compound yield.",
      pt: "Calcule exatamente quanto poupar mensalmente para atingir o seu objetivo financeiro com juros compostos.",
      es: "Calcula exactamente cuánto ahorrar mensualmente para alcanzar tu meta financiera con intereses.",
    },
    rpmBadge: "High Volume · Everyday",
    defaults: { targetAmount: 50000, initialSavings: 5000, years: 5, annualYieldPct: 4.5 },
  },
  {
    id: "inflation",
    icon: "📉",
    slugs: { en: "inflation-calculator", pt: "calculadora-inflacao", es: "calculadora-inflacion" },
    names: {
      en: "Inflation & Purchasing Power Erosion Calculator",
      pt: "Calculadora de Inflação & Poder de Compra",
      es: "Calculadora de Inflación y Poder Adquisitivo",
    },
    shortDesc: {
      en: "See how much purchasing power cash loses over 5–30 years and what equivalent future salary or savings you will need.",
      pt: "Veja quanto poder de compra o dinheiro parado perde em 5 a 30 anos e quanto precisará no futuro para manter o mesmo nível de vida.",
      es: "Descubre cuánto poder adquisitivo pierde el dinero parado en 5 a 30 años y cuánto necesitarás en el futuro.",
    },
    seoTitle: {
      en: "Inflation & Future Purchasing Power Calculator (2026) | NumeraAI",
      pt: "Calculadora de Inflação 2026 — Perda do Poder de Compra | NumeraAI",
      es: "Calculadora de Inflación 2026 — Pérdida de Poder Adquisitivo | NumeraAI",
    },
    seoDesc: {
      en: "Measure real purchasing power erosion over 5 to 40 years with interactive inflation curves and future cost equivalence.",
      pt: "Meça a erosão real do poder de compra do dinheiro parado de 5 a 40 anos com curva visual de inflação.",
      es: "Mide la erosión real del poder adquisitivo de 5 a 40 años con curva visual de inflación acumulada.",
    },
    rpmBadge: "High Volume · Macro",
    defaults: { amountToday: 50000, annualInflationPct: 3.0, years: 15 },
  },
  {
    id: "freelance",
    icon: "⚡",
    slugs: { en: "freelance-rate", pt: "tarifa-freelancer", es: "tarifa-autonomo" },
    names: {
      en: "Freelance & Consulting Hourly Rate Calculator",
      pt: "Calculadora de Tarifa Freelancer / Recibos Verdes",
      es: "Calculadora de Tarifa Autónomo / Freelance",
    },
    shortDesc: {
      en: "Reverse-engineer your exact hourly and daily billing rate from target net income, overhead, taxes, vacations, and realistic billable hours.",
      pt: "Calcule quanto cobrar por hora e por dia para atingir o rendimento líquido anual desejado, cobrindo impostos, férias e custos fixos.",
      es: "Calcula tu tarifa mínima por hora y día para lograr el ingreso neto anual deseado cubriendo impuestos y vacaciones.",
    },
    seoTitle: {
      en: "Freelance Hourly & Day Rate Calculator (Taxes & Overhead Included) | NumeraAI",
      pt: "Calculadora Preço/Hora Freelancer & Recibos Verdes 2026 | NumeraAI",
      es: "Calculadora Tarifa Hora Freelance y Autónomos 2026 | NumeraAI",
    },
    seoDesc: {
      en: "Calculate your exact freelance hourly rate, day rate, and monthly gross billing target accounting for taxes and unbilled time.",
      pt: "Calcule o valor/hora mínimo, tarifa diária e faturação mensal necessária considerando IRS, Segurança Social e férias.",
      es: "Calcula tu tarifa mínima por hora, tarifa diaria y facturación mensual necesaria incluyendo impuestos.",
    },
    rpmBadge: "High RPM · B2B",
    defaults: { targetNetAnnual: 48000, monthlyBusinessCosts: 400, effectiveTaxPct: 30, billableHoursPerWeek: 28, workingWeeksPerYear: 44 },
  },
  {
    id: "loan",
    icon: "🚗",
    slugs: { en: "loan-payoff", pt: "simulador-emprestimo", es: "simulador-prestamo" },
    names: {
      en: "Auto & Personal Loan Payoff Calculator",
      pt: "Simulador de Crédito Pessoal & Automóvel",
      es: "Simulador de Préstamo Personal y Coche",
    },
    shortDesc: {
      en: "Calculate monthly loan payments, total interest cost, balance payoff curve, and how much you save with extra monthly repayments.",
      pt: "Calcule a prestação mensal do empréstimo pessoal ou automóvel, juros totais e poupança ao amortizar mensalmente.",
      es: "Calcula tu cuota mensual de préstamo personal o coche, coste total de intereses y ahorro pagando un extra al mes.",
    },
    seoTitle: {
      en: "Personal & Auto Loan Payment + Early Payoff Calculator | NumeraAI",
      pt: "Simulador Crédito Pessoal e Automóvel 2026 — Prestação e Juros | NumeraAI",
      es: "Calculadora de Préstamo Personal y Coche 2026 | NumeraAI",
    },
    seoDesc: {
      en: "Instant monthly installment and APR cost breakdown for car and personal loans, plus early debt payoff savings.",
      pt: "Simule prestações de crédito pessoal ou automóvel, custo total do crédito e poupança com amortização antecipada.",
      es: "Simula cuotas de préstamo personal o coche, coste total en intereses y ahorro por amortización.",
    },
    rpmBadge: "Top RPM · Banking",
    defaults: { amount: 18000, aprPct: 7.9, months: 60, extraMonthly: 100 },
  },
  {
    id: "rent-vs-buy",
    icon: "⚖️",
    slugs: { en: "rent-vs-buy", pt: "comprar-ou-arrendar", es: "comprar-o-alquilar" },
    names: {
      en: "Rent vs. Buy Home Financial Calculator",
      pt: "Comprar vs. Arrendar Casa (Comparador Patrimonial)",
      es: "Comprar vs. Alquilar Vivienda (Análisis Patrimonial)",
    },
    shortDesc: {
      en: "Compare 10-to-20 year net worth of buying a home vs. renting and investing the down payment and savings in an index ETF.",
      pt: "Compare o património líquido a 10 ou 20 anos entre comprar casa com crédito ou arrendar e investir a entrada num ETF global.",
      es: "Compara el patrimonio neto a 10 o 20 años entre comprar vivienda con hipoteca o alquilar e invertir la entrada en un ETF.",
    },
    seoTitle: {
      en: "Rent vs. Buy Calculator — Net Worth Comparison (ETF vs. Home Equity) | NumeraAI",
      pt: "Comprar ou Arrendar Casa? Calculadora Patrimonial 2026 | NumeraAI",
      es: "¿Comprar o Alquilar Casa? Calculadora Patrimonial 2026 | NumeraAI",
    },
    seoDesc: {
      en: "Factor in mortgage rates, property taxes, maintenance, appreciation, and ETF opportunity cost with dual-curve charts.",
      pt: "Descubra matematicamente se compensa comprar casa ou arrendar e investir, incluindo IMI, manutenção e ETFs.",
      es: "Compara matemáticamente si conviene comprar o alquilar vivienda incluyendo impuestos, mantenimiento y rentabilidad ETF.",
    },
    rpmBadge: "Top RPM · Real Estate",
    defaults: { homePrice: 300000, downPaymentPct: 20, mortgageRatePct: 3.8, monthlyRent: 1250, horizonYears: 10, homeAppreciationPct: 3, etfReturnPct: 7 },
  },
  {
    id: "vat",
    icon: "🧾",
    slugs: { en: "vat-margin-calculator", pt: "calculadora-iva-margem", es: "calculadora-iva-margen" },
    names: {
      en: "EU / Global VAT & Profit Margin Calculator",
      pt: "Calculadora de IVA UE & Margem de Lucro",
      es: "Calculadora de IVA UE y Margen Comercial",
    },
    shortDesc: {
      en: "Add or extract VAT/IVA/TVA/MwSt across European tax rates while instantly computing true net profit margin and markup.",
      pt: "Adicione ou retire IVA (23%, 21%, 13%, 6%, etc.) instantaneamente e apure o lucro bruto, margem líquida e markup real.",
      es: "Añade o extrae el IVA (21%, 23%, 10%, 4%) al instante y calcula tu beneficio bruto, margen comercial y markup real.",
    },
    seoTitle: {
      en: "EU VAT & Profit Margin Calculator (Add / Remove VAT + Markup) | NumeraAI",
      pt: "Calculadora de IVA Portugal/UE e Margem Bruta 2026 | NumeraAI",
      es: "Calculadora de IVA España/UE y Margen de Beneficio 2026 | NumeraAI",
    },
    seoDesc: {
      en: "Fast add/remove VAT calculator for Portugal, Spain, UK, Germany, France, Italy, and EU rates with built-in margin calculator.",
      pt: "Adicione ou retire IVA em segundos (PT, ES, FR, DE, UK) e calcule a margem de lucro real sobre o valor líquido.",
      es: "Calcula IVA añadido o incluido para España, Portugal, Francia, Alemania y Reino Unido junto a tu margen comercial.",
    },
    rpmBadge: "High Volume · Tax",
    defaults: { amount: 1000, vatRatePct: 23, mode: "add", unitCost: 450 },
  },
];

export function getToolById(id: ToolCategory): ToolDefinition {
  return TOOLS.find((t) => t.id === id) ?? TOOLS[0];
}
