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
      en: "Net Salary & Income Tax Calculator",
      pt: "Calculadora de Salário Líquido (10 Países)",
      es: "Calculadora de Salario Neto e Impuestos",
    },
    shortDesc: {
      en: "Convert gross annual salary into exact monthly take-home pay across 10 countries (US, UK, Germany, Portugal, Spain, France, Ireland, Netherlands, Canada, Brazil).",
      pt: "Converta salário bruto anual em rendimento líquido mensal (12 ou 14 meses) com escalões progressivos de 2026 em 10 países.",
      es: "Convierte salario bruto anual en sueldo neto mensual (12 o 14 pagas) con tramos fiscales 2026 en 10 países.",
    },
    seoTitle: {
      en: "2026 Net Salary After Tax Calculator (US, UK, EU, Canada & Brazil) | NumeraAI",
      pt: "Calculadora Salário Líquido 2026 (Portugal, Brasil, EUA e Europa) | NumeraAI",
      es: "Calculadora Salario Neto 2026 (España, EE.UU., Alemania y Europa) | NumeraAI",
    },
    seoDesc: {
      en: "Free 2026 take-home pay calculator across 10 countries. Instant breakdown of income tax, social security, effective rate, marginal bracket, and AI tax tips.",
      pt: "Calcule o seu salário líquido mensal em Portugal, Brasil, Espanha, Alemanha, EUA e mais. Inclui IRS/IRPF, Segurança Social e dicas de otimização IA.",
      es: "Calcula tu sueldo neto mensual en España, Alemania, Portugal, Reino Unido y EE.UU. Desglose de IRPF, Seguridad Social y análisis estratégico IA.",
    },
    rpmBadge: "High RPM · Tax & Career",
    defaults: { country: "US", grossAnnual: 85000, paymentsPerYear: 12, pensionPct: 5 },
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
      en: "Simulate monthly payments, total interest, +1%/+2% rate stress tests, extra payment savings, and downloadable year-by-year amortization schedules.",
      pt: "Simule prestação mensal, juros totais, teste de stress +1%/+2% na Euribor, poupança com amortização antecipada e tabela anual em CSV.",
      es: "Simula tu cuota hipotecaria mensual, intereses totales, estrés de tipos +1%/+2%, ahorro por amortización anticipada y cuadro anual.",
    },
    seoTitle: {
      en: "2026 Mortgage Payment & Amortization Stress-Test Calculator | NumeraAI",
      pt: "Simulador Crédito Habitação 2026 com Teste de Stress Euribor | NumeraAI",
      es: "Calculadora de Hipoteca 2026 con Cuadro de Amortización y Estrés | NumeraAI",
    },
    seoDesc: {
      en: "Calculate exact monthly mortgage payments, LTV ratio, total interest, +2% rate stress tests, and early repayment savings with CSV export.",
      pt: "Calcule a prestação mensal do crédito habitação, LTV, juros totais e impacto de subidas na Euribor ou amortizações extraordinárias.",
      es: "Calcula la cuota mensual exacta de tu hipoteca, intereses totales, impacto del Euríbor +2% y cuánto ahorras amortizando anticipadamente.",
    },
    rpmBadge: "Top RPM · Real Estate Finance",
    defaults: {
      propertyPrice: 300000,
      downPaymentPct: 20,
      annualInterestPct: 3.8,
      termYears: 30,
      extraMonthlyPayment: 150,
    },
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
      pt: "Projete o crescimento do seu património em ETFs ou poupanças com reforços mensais, poder de compra ajustado à inflação e imposto sobre mais-valias.",
      es: "Proyecta el crecimiento de tus inversiones con aportaciones mensuales, valor real ajustado a inflación e impuestos sobre plusvalías.",
    },
    seoTitle: {
      en: "Compound Interest Calculator with Inflation & Tax Drag (2026) | NumeraAI",
      pt: "Calculadora de Juros Compostos 2026 com Inflação Real e Imposto | NumeraAI",
      es: "Calculadora de Interés Compuesto 2026 con Inflación Real | NumeraAI",
    },
    seoDesc: {
      en: "See how monthly investments compound over 5 to 40 years after inflation and taxes, with visual stacked wealth charts and CSV export.",
      pt: "Simule juros compostos mensais de 5 a 40 anos descontando inflação e impostos, com gráfico evolutivo e exportação CSV.",
      es: "Simula el interés compuesto mensual de 5 a 40 años descontando inflación e impuestos, con gráfico y tabla descargable.",
    },
    rpmBadge: "Top RPM · Investing & ETFs",
    defaults: {
      initialAmount: 5000,
      monthlyContribution: 500,
      annualReturnPct: 7.5,
      years: 20,
      inflationPct: 2.5,
      capitalGainsTaxPct: 20,
    },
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
      en: "Compute your exact Financial Independence number (Lean, Standard, and Fat FIRE), years to retirement, and 10-year projected passive income.",
      pt: "Descubra o capital exato para viver de rendimentos (Lean, Standard e Fat FIRE), quantos anos faltam e a sua renda passiva em 10 anos.",
      es: "Calcula tu número exacto de Independencia Financiera (Lean, Standard y Fat FIRE), años restantes y renta pasiva proyectada.",
    },
    seoTitle: {
      en: "FIRE Retirement Calculator — Financial Independence & 4% Rule | NumeraAI",
      pt: "Calculadora FIRE 2026 — Independência Financeira e Regra dos 4% | NumeraAI",
      es: "Calculadora FIRE 2026 — Independencia Financiera y Regla del 4% | NumeraAI",
    },
    seoDesc: {
      en: "Calculate when you can retire early with Lean, Standard, and Fat FIRE targets using customizable safe withdrawal rates.",
      pt: "Calcule em quantos anos atinge a liberdade financeira com metas Lean, Standard e Fat FIRE e taxa de levantamento segura personalizável.",
      es: "Calcula en cuántos años lograrás la libertad financiera con objetivos Lean, Standard y Fat FIRE personalizados.",
    },
    rpmBadge: "Top RPM · Wealth & Retirement",
    defaults: {
      monthlyExpenses: 2200,
      currentPortfolio: 25000,
      monthlyInvestment: 1000,
      realReturnPct: 5.5,
      safeWithdrawalRatePct: 4,
    },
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
      pt: "Calcule quanto cobrar por hora e por dia para atingir o seu rendimento líquido anual desejado, cobrindo impostos, férias e custos fixos.",
      es: "Calcula tu tarifa mínima por hora y día para lograr el ingreso neto anual deseado cubriendo impuestos, vacaciones y gastos.",
    },
    seoTitle: {
      en: "Freelance Hourly & Day Rate Calculator (Taxes & Overhead Included) | NumeraAI",
      pt: "Calculadora Preço/Hora Freelancer & Recibos Verdes 2026 | NumeraAI",
      es: "Calculadora Tarifa Hora Freelance y Autónomos 2026 | NumeraAI",
    },
    seoDesc: {
      en: "Stop undercharging. Calculate your exact freelance hourly rate, day rate, and monthly gross billing target accounting for taxes and unbilled time.",
      pt: "Deixe de cobrar pouco. Calcule o valor/hora mínimo, tarifa diária e faturação mensal necessária considerando IRS, Segurança Social e férias.",
      es: "Deja de cobrar de menos. Calcula tu tarifa mínima por hora, tarifa diaria y facturación mensual necesaria incluyendo impuestos.",
    },
    rpmBadge: "High RPM · B2B & Fintech",
    defaults: {
      targetNetAnnual: 48000,
      monthlyBusinessCosts: 400,
      effectiveTaxPct: 30,
      billableHoursPerWeek: 28,
      workingWeeksPerYear: 44,
    },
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
      en: "Calculate monthly loan payments, total interest cost, and how many months and euros you save with extra monthly repayments.",
      pt: "Calcule a prestação mensal do empréstimo pessoal ou automóvel, custo total dos juros e quanto poupa ao amortizar mensalmente.",
      es: "Calcula tu cuota mensual de préstamo personal o coche, coste total de intereses y cuánto ahorras pagando un extra al mes.",
    },
    seoTitle: {
      en: "Personal & Auto Loan Payment + Early Payoff Calculator | NumeraAI",
      pt: "Simulador Crédito Pessoal e Automóvel 2026 — Prestação e Juros | NumeraAI",
      es: "Calculadora de Préstamo Personal y Coche 2026 | NumeraAI",
    },
    seoDesc: {
      en: "Instant monthly installment and APR cost breakdown for car and personal loans, plus early debt payoff savings.",
      pt: "Simule prestações de crédito pessoal ou automóvel, custo total do crédito (MTIC) e poupança com amortização antecipada.",
      es: "Simula cuotas de préstamo personal o coche, coste total en intereses y ahorro por amortización anticipada.",
    },
    rpmBadge: "Top RPM · Banking & Credit",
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
      es: "Compara el patrimonio neto a 10 o 20 años entre comprar vivienda con hipoteca o alquilar e invertir la entrada en un ETF global.",
    },
    seoTitle: {
      en: "Rent vs. Buy Calculator — Net Worth Comparison (ETF vs. Home Equity) | NumeraAI",
      pt: "Comprar ou Arrendar Casa? Calculadora Patrimonial 2026 | NumeraAI",
      es: "¿Comprar o Alquilar Casa? Calculadora Patrimonial 2026 | NumeraAI",
    },
    seoDesc: {
      en: "Make the rent-vs-buy math crystal clear: factor in mortgage rates, property taxes, maintenance, home appreciation, and ETF opportunity cost.",
      pt: "Descubra matematicamente se compensa comprar casa ou arrendar e investir, incluindo IMI, manutenção, valorização e retorno de ETFs.",
      es: "Compara matemáticamente si conviene comprar o alquilar vivienda incluyendo impuestos, mantenimiento, revalorización y rentabilidad ETF.",
    },
    rpmBadge: "Top RPM · Real Estate & ETFs",
    defaults: {
      homePrice: 300000,
      downPaymentPct: 20,
      mortgageRatePct: 3.8,
      monthlyRent: 1250,
      horizonYears: 10,
      homeAppreciationPct: 3,
      etfReturnPct: 7,
    },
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
      en: "Fast add/remove VAT calculator for Portugal, Spain, UK, Germany, France, Italy, and EU rates with built-in profit margin and markup calculator.",
      pt: "Adicione ou retire IVA em segundos (PT, ES, FR, DE, UK) e calcule a margem de lucro real sobre o valor líquido.",
      es: "Calcula IVA añadido o incluido para España, Portugal, Francia, Alemania y Reino Unido junto a tu margen comercial real.",
    },
    rpmBadge: "High Volume · Business & Tax",
    defaults: { amount: 1000, vatRatePct: 23, mode: "add", unitCost: 450 },
  },
];

export function getToolById(id: ToolCategory): ToolDefinition {
  return TOOLS.find((t) => t.id === id) ?? TOOLS[0];
}
