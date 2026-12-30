import type { Locale, ToolCategory } from "../config/monetization.js";
import {
  calculateCompoundInterest,
  calculateFire,
  calculateFreelanceRate,
  calculateLoan,
  calculateMortgage,
  calculateNetSalary,
  calculateRentVsBuy,
  calculateVatAndMargin,
  type CountryCode,
} from "./finance.js";

export interface AiActionPlan {
  headline: string;
  score: number;
  bullets: string[];
  disclaimer: string;
  source: "algorithmic" | "gemini-4";
}

function fmtNum(val: number, symbol = "€"): string {
  return `${symbol}${Math.round(val).toLocaleString("en-US")}`;
}

export function buildInstantAiStrategy(
  category: ToolCategory,
  params: Record<string, unknown>,
  locale: Locale
): AiActionPlan {
  const disclaimer =
    locale === "pt"
      ? "Análise educativa baseada nos valores inseridos. Não constitui aconselhamento fiscal ou financeiro licenciado."
      : locale === "es"
        ? "Análisis educativo basado en tus datos. No constituye asesoramiento fiscal o financiero regulado."
        : "Educational analysis generated from your inputs. Not licensed tax or financial advice.";

  if (category === "salary") {
    const res = calculateNetSalary({
      country: (String(params.country || "US") as CountryCode),
      grossAnnual: Number(params.grossAnnual) || 65000,
      paymentsPerYear: Number(params.paymentsPerYear) === 14 ? 14 : 12,
      pensionPct: Number(params.pensionPct) || 0,
    });
    const withPension = calculateNetSalary({
      country: res.country,
      grossAnnual: res.grossAnnual,
      paymentsPerYear: res.paymentsPerYear,
      pensionPct: Math.min(15, (Number(params.pensionPct) || 0) + 5),
    });
    const taxSaved = Math.max(0, Math.round(res.incomeTax - withPension.incomeTax));
    const invest20Pct = Math.round(res.netMonthly * 0.2);

    return {
      headline:
        locale === "pt"
          ? `Taxa efetiva de ${res.effectiveTaxRatePct}% — fica com ${res.takeHomePct}% do rendimento bruto`
          : locale === "es"
            ? `Tipo efectivo del ${res.effectiveTaxRatePct}% — conservas el ${res.takeHomePct}% de tu salario bruto`
            : `${res.effectiveTaxRatePct}% effective tax rate — you keep ${res.takeHomePct}% of gross pay`,
      score: Math.max(45, Math.min(95, Math.round(100 - res.effectiveTaxRatePct * 0.7))),
      bullets:
        locale === "pt"
          ? [
              `A sua taxa marginal é ${res.marginalRatePct}%. Aumentar a contribuição pré-imposto em +5% pode reduzir o imposto anual em ~${fmtNum(taxSaved, res.symbol)}.`,
              `Regra 50/30/20: destinar 20% do líquido (${fmtNum(invest20Pct, res.symbol)}/mês) a um ETF global a 7%/ano gera ~${fmtNum(invest20Pct * 520, res.symbol)} em 20 anos.`,
              `Compare o seu salário líquido com outros países da UE/EUA antes de aceitar propostas remotas — diferenças fiscais chegam a 14 pontos percentuais.`,
            ]
          : locale === "es"
            ? [
                `Tu tipo marginal es del ${res.marginalRatePct}%. Elevar aportaciones deducibles un +5% puede ahorrar ~${fmtNum(taxSaved, res.symbol)}/año en impuestos.`,
                `Regla 50/30/20: invertir el 20% neto (${fmtNum(invest20Pct, res.symbol)}/mes) en un ETF global al 7% puede superar ${fmtNum(invest20Pct * 520, res.symbol)} en 20 años.`,
                `Evalúa retribución flexible (tickets, seguro médico o plan de pensiones) para mejorar el neto mensual sin subir tramo marginal.`,
              ]
            : [
                `Your marginal bracket is ${res.marginalRatePct}%. Directing +5% into pre-tax retirement savings can trim annual income tax by ~${fmtNum(taxSaved, res.symbol)}.`,
                `50/30/20 benchmark: investing 20% of net pay (${fmtNum(invest20Pct, res.symbol)}/mo) at 7% annual return compounds to ~${fmtNum(invest20Pct * 520, res.symbol)} over 20 years.`,
                `Keep fixed housing below 30% of net monthly income (${fmtNum(res.netMonthly * 0.3, res.symbol)}/mo) to preserve high savings velocity.`,
              ],
      disclaimer,
      source: "algorithmic",
    };
  }

  if (category === "mortgage") {
    const base = calculateMortgage({
      propertyPrice: Number(params.propertyPrice) || 280000,
      downPaymentPct: Number(params.downPaymentPct) || 20,
      annualInterestPct: Number(params.annualInterestPct) || 3.8,
      termYears: Number(params.termYears) || 30,
      extraMonthlyPayment: 150,
    });
    const ratio = base.loanAmount > 0 ? Math.round((base.totalInterest / base.loanAmount) * 100) : 0;
    return {
      headline:
        locale === "pt"
          ? `Juros totais representam ${ratio}% do capital financiado — amortizar +150 €/mês poupa ${fmtNum(base.interestSavedWithExtra)}`
          : locale === "es"
            ? `Los intereses equivalen al ${ratio}% del préstamo — amortizar +150 €/mes ahorra ${fmtNum(base.interestSavedWithExtra)}`
            : `Total interest equals ${ratio}% of principal — adding €150/mo saves ${fmtNum(base.interestSavedWithExtra)}`,
      score: base.ltvPct <= 80 ? 82 : 64,
      bullets:
        locale === "pt"
          ? [
              `Teste de stress Euribor: uma subida de +2% aumenta a prestação mensal de ${fmtNum(base.monthlyPayment)} para ${fmtNum(base.stressPlus2PctMonthly)}.`,
              `Com apenas +150 €/mês de amortização extra, termina o crédito ${(base.monthsSavedWithExtra / 12).toFixed(1)} anos mais cedo e poupa ${fmtNum(base.interestSavedWithExtra)} em juros.`,
              `O rácio LTV é ${base.ltvPct}%. Manter o LTV ≤ 80% desbloqueia normalmente spreads 0,25% a 0,40% mais baixos.`,
            ]
          : locale === "es"
            ? [
                `Test de estrés: una subida de +2% en tipos elevaría la cuota de ${fmtNum(base.monthlyPayment)} a ${fmtNum(base.stressPlus2PctMonthly)}/mes.`,
                `Aportar +150 €/mes extra recorta el plazo en ${(base.monthsSavedWithExtra / 12).toFixed(1)} años y ahorra ${fmtNum(base.interestSavedWithExtra)} en intereses.`,
                `Tu LTV es del ${base.ltvPct}%. Mantener financiación ≤ 80% suele mejorar el diferencial bancario.`,
              ]
            : [
                `Rate stress test: a +2% rate shock increases monthly payment from ${fmtNum(base.monthlyPayment)} to ${fmtNum(base.stressPlus2PctMonthly)}.`,
                `Adding €150/month toward principal shortens your mortgage by ${(base.monthsSavedWithExtra / 12).toFixed(1)} years and saves ${fmtNum(base.interestSavedWithExtra)}.`,
                `Your LTV is ${base.ltvPct}%. Keeping LTV at or below 80% avoids mortgage insurance and secures lower bank spreads.`,
              ],
      disclaimer,
      source: "algorithmic",
    };
  }

  if (category === "compound") {
    const res = calculateCompoundInterest({
      initialAmount: Number(params.initialAmount) || 5000,
      monthlyContribution: Number(params.monthlyContribution) || 500,
      annualReturnPct: Number(params.annualReturnPct) || 7.5,
      years: Number(params.years) || 20,
      inflationPct: Number(params.inflationPct) ?? 2.5,
    });
    const plus100 = calculateCompoundInterest({
      initialAmount: Number(params.initialAmount) || 5000,
      monthlyContribution: (Number(params.monthlyContribution) || 500) + 100,
      annualReturnPct: Number(params.annualReturnPct) || 7.5,
      years: Number(params.years) || 20,
      inflationPct: Number(params.inflationPct) ?? 2.5,
    });
    const delta = Math.round(plus100.finalBalance - res.finalBalance);
    return {
      headline:
        locale === "pt"
          ? `${res.interestSharePct}% do seu património final vem de juros compostos (+100 €/mês gera +${fmtNum(delta)})`
          : locale === "es"
            ? `El ${res.interestSharePct}% de tu patrimonio final proviene del interés compuesto (+100 €/mes suma +${fmtNum(delta)})`
            : `${res.interestSharePct}% of your final wealth comes purely from compounding (+€100/mo adds +${fmtNum(delta)})`,
      score: Math.min(96, Math.max(55, Math.round(50 + res.interestSharePct * 0.6))),
      bullets:
        locale === "pt"
          ? [
              `Em poder de compra real de hoje (descontando inflação), o saldo final equivale a ${fmtNum(res.inflationAdjustedBalance)}.`,
              `Aumentar o reforço mensal em apenas +100 € acrescenta ${fmtNum(delta)} ao resultado final.`,
              `Priorize ETFs de baixo TER (< 0,25%/ano): uma comissão anual de 1,5% destruiria cerca de 22% do ganho composto em 20 anos.`,
            ]
          : locale === "es"
            ? [
                `En poder adquisitivo real (descontando inflación), el saldo final equivale a ${fmtNum(res.inflationAdjustedBalance)} de hoy.`,
                `Aumentar tu aportación mensual en solo +100 € genera ${fmtNum(delta)} adicionales al final del plazo.`,
                `Prioriza fondos/ETFs indexados con TER < 0,25%: comisiones del 1,5% anual reducen drásticamente el interés compuesto.`,
              ]
            : [
                `In today's inflation-adjusted purchasing power, your ending balance equals ${fmtNum(res.inflationAdjustedBalance)}.`,
                `Boosting monthly contributions by just €100 adds ${fmtNum(delta)} to your ending balance.`,
                `Keep fund expense ratios under 0.25% — high 1.5% management fees quietly erase over 20% of long-term compounded gains.`,
              ],
      disclaimer,
      source: "algorithmic",
    };
  }

  if (category === "fire") {
    const res = calculateFire({
      monthlyExpenses: Number(params.monthlyExpenses) || 2200,
      currentPortfolio: Number(params.currentPortfolio) || 25000,
      monthlyInvestment: Number(params.monthlyInvestment) || 1000,
      realReturnPct: Number(params.realReturnPct) || 5.5,
      safeWithdrawalRatePct: Number(params.safeWithdrawalRatePct) || 4,
    });
    return {
      headline:
        locale === "pt"
          ? `Independência Financeira estimada em ${res.yearsToFire} anos (Meta FIRE: ${fmtNum(res.fireNumber)})`
          : locale === "es"
            ? `Independencia Financiera estimada en ${res.yearsToFire} años (Meta FIRE: ${fmtNum(res.fireNumber)})`
            : `Projected Financial Independence in ${res.yearsToFire} years (FIRE target: ${fmtNum(res.fireNumber)})`,
      score: res.yearsToFire <= 15 ? 88 : res.yearsToFire <= 25 ? 74 : 58,
      bullets:
        locale === "pt"
          ? [
              `Cada redução de 200 €/mês nas despesas fixas reduz a sua meta FIRE em ${fmtNum((200 * 12) / ((Number(params.safeWithdrawalRatePct) || 4) / 100))}!`,
              `Em 10 anos, o seu portfólio projetado já gera cerca de ${fmtNum(res.projectedMonthlyPassiveIncomeIn10Y)}/mês de rendimento passivo sustentável.`,
              `Lean FIRE (estilo minimalista): ${fmtNum(res.leanFireNumber)} · Fat FIRE (conforto extra): ${fmtNum(res.fatFireNumber)}.`,
            ]
          : locale === "es"
            ? [
                `Cada recorte de 200 €/mes en gastos fijos reduce tu número FIRE en ${fmtNum((200 * 12) / ((Number(params.safeWithdrawalRatePct) || 4) / 100))}.`,
                `En 10 años, tu cartera proyectada ya generaría ~${fmtNum(res.projectedMonthlyPassiveIncomeIn10Y)}/mes de renta pasiva sostenible.`,
                `Lean FIRE: ${fmtNum(res.leanFireNumber)} · Fat FIRE: ${fmtNum(res.fatFireNumber)}.`,
              ]
            : [
                `Every €200/month cut in recurring expenses lowers your required FIRE number by ${fmtNum((200 * 12) / ((Number(params.safeWithdrawalRatePct) || 4) / 100))}.`,
                `Within 10 years, your projected portfolio supports ~${fmtNum(res.projectedMonthlyPassiveIncomeIn10Y)}/month in sustainable passive withdrawals.`,
                `Lean FIRE target: ${fmtNum(res.leanFireNumber)} · Fat FIRE target: ${fmtNum(res.fatFireNumber)}.`,
              ],
      disclaimer,
      source: "algorithmic",
    };
  }

  if (category === "freelance") {
    const res = calculateFreelanceRate({
      targetNetAnnual: Number(params.targetNetAnnual) || 48000,
      monthlyBusinessCosts: Number(params.monthlyBusinessCosts) || 400,
      effectiveTaxPct: Number(params.effectiveTaxPct) || 30,
      billableHoursPerWeek: Number(params.billableHoursPerWeek) || 28,
      workingWeeksPerYear: Number(params.workingWeeksPerYear) || 44,
    });
    return {
      headline:
        locale === "pt"
          ? `Tarifa mínima sustentável: ${fmtNum(res.minimumHourlyRate)}/hora (${fmtNum(res.recommendedDayRate)}/dia)`
          : locale === "es"
            ? `Tarifa mínima sostenible: ${fmtNum(res.minimumHourlyRate)}/hora (${fmtNum(res.recommendedDayRate)}/día)`
            : `Sustainable floor rate: ${fmtNum(res.minimumHourlyRate)}/hour (${fmtNum(res.recommendedDayRate)}/day)`,
      score: 84,
      bullets:
        locale === "pt"
          ? [
              `Para levar o líquido desejado para casa, precisa faturar ${fmtNum(res.requiredMonthlyRevenue)}/mês (antes de IVA).`,
              `Reserve automaticamente ${fmtNum(res.estimatedAnnualTax / 12)}/mês numa conta fiscal separada para nunca ser apanhado de surpresa pelo IRS/IRC.`,
              `Cobrar por valor/projeto ou retainer mensal permite superar a tarifa horária em +25% a +50% sem trabalhar mais horas.`,
            ]
          : locale === "es"
            ? [
                `Para alcanzar tu neto objetivo, debes facturar ${fmtNum(res.requiredMonthlyRevenue)}/mes (sin IVA).`,
                `Aparta automáticamente ${fmtNum(res.estimatedAnnualTax / 12)}/mes en una cuenta fiscal separada para IRPF y Seguridad Social.`,
                `Pasar de tarifas por hora a igualas mensuales (retainers) estabiliza tu flujo de caja todo el año.`,
              ]
            : [
                `To hit your net income goal, target ${fmtNum(res.requiredMonthlyRevenue)}/month in pre-VAT revenue across ${res.billableHoursPerYear} billable hours/year.`,
                `Set aside ${fmtNum(res.estimatedAnnualTax / 12)}/month into a dedicated tax reserve account immediately upon every client invoice.`,
                `Packaging deliverables into fixed monthly retainers typically lifts effective hourly earnings by 25–45%.`,
              ],
      disclaimer,
      source: "algorithmic",
    };
  }

  if (category === "loan") {
    const res = calculateLoan({
      amount: Number(params.amount) || 18000,
      aprPct: Number(params.aprPct) || 7.9,
      months: Number(params.months) || 60,
      extraMonthly: Math.max(50, Number(params.extraMonthly) || 100),
    });
    return {
      headline:
        locale === "pt"
          ? `Custo total de juros: ${res.interestCostPct}% sobre o capital (${fmtNum(res.totalInterest)})`
          : locale === "es"
            ? `Coste total en intereses: ${res.interestCostPct}% sobre el capital (${fmtNum(res.totalInterest)})`
            : `Total interest overhead: ${res.interestCostPct}% of principal (${fmtNum(res.totalInterest)})`,
      score: res.interestCostPct <= 18 ? 80 : 61,
      bullets: [
        locale === "pt"
          ? `Amortizar extra reduz o prazo em ${res.monthsSaved} meses e poupa ${fmtNum(res.interestSaved)} em juros.`
          : `Extra monthly payments shave ${res.monthsSaved} months off the loan and save ${fmtNum(res.interestSaved)}.`,
        locale === "pt"
          ? `Compare sempre a TAEG (e não apenas a TAN) — seguros associados costumam encarecer o crédito em 1,5% a 3%.`
          : `Always compare APR / TAEG rather than headline nominal rates, as bundled insurance significantly raises real cost.`,
      ],
      disclaimer,
      source: "algorithmic",
    };
  }

  if (category === "rent-vs-buy") {
    const res = calculateRentVsBuy({
      homePrice: Number(params.homePrice) || 300000,
      downPaymentPct: Number(params.downPaymentPct) || 20,
      mortgageRatePct: Number(params.mortgageRatePct) || 3.8,
      monthlyRent: Number(params.monthlyRent) || 1250,
      horizonYears: Number(params.horizonYears) || 10,
      homeAppreciationPct: Number(params.homeAppreciationPct) || 3,
      etfReturnPct: Number(params.etfReturnPct) || 7,
    });
    return {
      headline:
        locale === "pt"
          ? `No horizonte escolhido, ${res.winner === "buy" ? "Comprar" : "Arrendar + Investir"} vence por ${fmtNum(res.advantageAmount)}`
          : locale === "es"
            ? `En el plazo elegido, ${res.winner === "buy" ? "Comprar" : "Alquilar + Invertir"} gana por ${fmtNum(res.advantageAmount)}`
            : `Over your chosen horizon, ${res.winner === "buy" ? "Buying" : "Renting + Investing"} leads by ${fmtNum(res.advantageAmount)}`,
      score: 85,
      bullets: [
        locale === "pt"
          ? `Custo mensal real de proprietário (prestação + IMI/manutenção ~1,2%/ano): ${fmtNum(res.buyerMonthlyOutflow)}/mês.`
          : `True monthly ownership cost (mortgage + tax/maintenance ~1.2%/yr): ${fmtNum(res.buyerMonthlyOutflow)}/mo.`,
        locale === "pt"
          ? `Regra rápida dos 5%: se a renda mensal for inferior a ~${fmtNum(res.breakEvenRent)}/mês, arrendar e investir a diferença num ETF tende a ser financeiramente superior.`
          : `Quick 5% rule benchmark: if monthly rent stays below ~${fmtNum(res.breakEvenRent)}/mo, renting and investing the down payment + savings often outperforms.`,
      ],
      disclaimer,
      source: "algorithmic",
    };
  }

  // VAT & Margin
  const res = calculateVatAndMargin({
    amount: Number(params.amount) || 1000,
    vatRatePct: Number(params.vatRatePct) || 23,
    mode: params.mode === "remove" ? "remove" : "add",
    unitCost: Number(params.unitCost) || 450,
  });
  return {
    headline:
      locale === "pt"
        ? `IVA apurado: ${fmtNum(res.vatAmount)} · Margem bruta líquida: ${res.grossMarginPct}%`
        : locale === "es"
          ? `IVA calculado: ${fmtNum(res.vatAmount)} · Margen bruto neto: ${res.grossMarginPct}%`
          : `VAT calculated: ${fmtNum(res.vatAmount)} · Net gross margin: ${res.grossMarginPct}%`,
    score: res.grossMarginPct >= 40 ? 88 : 68,
    bullets: [
      locale === "pt"
        ? `Lembrete fiscal: o IVA (${fmtNum(res.vatAmount)}) não é receita — calcule sempre a margem sobre o valor líquido (${fmtNum(res.netAmount)}).`
        : `Tax discipline: VAT (${fmtNum(res.vatAmount)}) is pass-through tax — always compute profit margin against the net amount (${fmtNum(res.netAmount)}).`,
      locale === "pt"
        ? `O seu markup sobre o custo é de ${res.markupPct}% (lucro bruto ${fmtNum(res.grossProfit)}).`
        : `Your markup over cost is ${res.markupPct}% (${fmtNum(res.grossProfit)} gross profit).`,
    ],
    disclaimer,
    source: "algorithmic",
  };
}
