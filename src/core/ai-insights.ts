import type { Locale, ToolCategory } from "../config/monetization.js";
import { formatMoney } from "./client-ui.js";
import {
  calculateCompoundInterest,
  calculateDividends,
  calculateFire,
  calculateFreelanceRate,
  calculateInflation,
  calculateLoan,
  calculateMortgage,
  calculateNetSalary,
  calculateOfferCompare,
  calculateRentVsBuy,
  calculateSavingsGoal,
  calculateVatAndMargin,
  COUNTRY_TAX_MODELS,
  type CountryCode,
} from "./finance.js";

export interface AiActionPlan {
  headline: string;
  score: number;
  bullets: string[];
  disclaimer: string;
  source: "local-engine";
}

export function buildInstantAiStrategy(
  category: ToolCategory,
  params: Record<string, unknown>,
  locale: Locale
): AiActionPlan {
  const fmtNum = (val: number, symbol = "€") => formatMoney(val, symbol, locale);
  const disclaimer =
    locale === "pt"
      ? "Análise educativa baseada nos valores inseridos. Não substitui aconselhamento fiscal ou financeiro certificado."
      : locale === "es"
        ? "Análisis educativo basado en tus datos. No sustituye el asesoramiento fiscal o financiero regulado."
        : "Educational analysis generated locally from your inputs. Not licensed tax or financial advice.";

  if (category === "salary") {
    const res = calculateNetSalary({
      country: String(params.country || "US") as CountryCode,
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
    const monthlyAvg = res.netAnnual / 12;
    const invest20Pct = Math.round(monthlyAvg * 0.2);

    return {
      headline:
        locale === "pt"
          ? `Taxa efetiva de ${res.effectiveTaxRatePct}% — fica com ${res.takeHomePct}% do rendimento bruto`
          : locale === "es"
            ? `Tipo efectivo del ${res.effectiveTaxRatePct}% — conservas el ${res.takeHomePct}% del salario bruto`
            : `${res.effectiveTaxRatePct}% effective tax rate — you keep ${res.takeHomePct}% of gross pay`,
      score: Math.max(45, Math.min(95, Math.round(100 - res.effectiveTaxRatePct * 0.7))),
      bullets:
        locale === "pt"
          ? [
              `A sua taxa marginal é ${res.marginalRatePct}%. Alocar +5% a um plano de reforma/PPR dedutível reduz o imposto anual em ~${fmtNum(taxSaved, res.symbol)}.`,
              `Regra 50/30/20: investir 20% do líquido (${fmtNum(invest20Pct, res.symbol)}/mês) a 7%/ano gera ~${fmtNum(invest20Pct * 520, res.symbol)} em 20 anos.`,
              `Mantenha a habitação abaixo de 30% do líquido mensal (${fmtNum(monthlyAvg * 0.3, res.symbol)}/mês) para acelerar a acumulação de património.`,
            ]
          : locale === "es"
            ? [
                `Tu tipo marginal es del ${res.marginalRatePct}%. Aportar +5% deducible a jubilación ahorra ~${fmtNum(taxSaved, res.symbol)}/año en impuestos.`,
                `Regla 50/30/20: invertir el 20% neto (${fmtNum(invest20Pct, res.symbol)}/mes) al 7% supera ${fmtNum(invest20Pct * 520, res.symbol)} en 20 años.`,
                `Mantén tu vivienda por debajo del 30% neto (${fmtNum(monthlyAvg * 0.3, res.symbol)}/mes) para conservar alta tasa de ahorro.`,
              ]
            : [
                `Your marginal bracket is ${res.marginalRatePct}%. Directing +5% into pre-tax retirement trims annual tax by ~${fmtNum(taxSaved, res.symbol)}.`,
                `50/30/20 benchmark: investing 20% of net pay (${fmtNum(invest20Pct, res.symbol)}/mo) at 7% compounds to ~${fmtNum(invest20Pct * 520, res.symbol)} over 20 years.`,
                `Keep fixed housing below 30% of net monthly income (${fmtNum(monthlyAvg * 0.3, res.symbol)}/mo) to maximize wealth velocity.`,
              ],
      disclaimer,
      source: "local-engine",
    };
  }

  if (category === "mortgage") {
    const base = calculateMortgage({
      propertyPrice: Number(params.propertyPrice) || 280000,
      downPaymentPct: Number(params.downPaymentPct) || 20,
      annualInterestPct: Number(params.annualInterestPct) || 3.8,
      termYears: Number(params.termYears) || 30,
      extraMonthlyPayment: Math.max(100, Number(params.extraMonthlyPayment) || 150),
    });
    const ratio = base.loanAmount > 0 ? Math.round((base.totalInterest / base.loanAmount) * 100) : 0;
    return {
      headline:
        locale === "pt"
          ? `Juros totais equivalem a ${ratio}% do capital — amortização extra poupa ${fmtNum(base.interestSavedWithExtra)}`
          : locale === "es"
            ? `Los intereses equivalen al ${ratio}% del capital — amortizar extra ahorra ${fmtNum(base.interestSavedWithExtra)}`
            : `Total interest equals ${ratio}% of principal — extra payments save ${fmtNum(base.interestSavedWithExtra)}`,
      score: base.ltvPct <= 80 ? 84 : 64,
      bullets:
        locale === "pt"
          ? [
              `Stress test Euribor +2%: a prestação sobe de ${fmtNum(base.monthlyPayment)} para ${fmtNum(base.stressPlus2PctMonthly)}/mês.`,
              `Amortizar extra encurta o prazo em ${(base.monthsSavedWithExtra / 12).toFixed(1)} anos e poupa ${fmtNum(base.interestSavedWithExtra)} em juros.`,
              `LTV de ${base.ltvPct}%. Manter LTV ≤ 80% permite negociar spreads bancários 0,25%–0,40% mais competitivos.`,
            ]
          : locale === "es"
            ? [
                `Test de estrés +2%: la cuota subiría de ${fmtNum(base.monthlyPayment)} a ${fmtNum(base.stressPlus2PctMonthly)}/mes.`,
                `Amortizar extra recorta ${(base.monthsSavedWithExtra / 12).toFixed(1)} años de hipoteca y ahorra ${fmtNum(base.interestSavedWithExtra)}.`,
                `Tu LTV es del ${base.ltvPct}%. Mantener financiación ≤ 80% mejora el diferencial bancario.`,
              ]
            : [
                `+2% rate shock raises monthly payment from ${fmtNum(base.monthlyPayment)} to ${fmtNum(base.stressPlus2PctMonthly)}.`,
                `Extra monthly principal payments shorten your mortgage by ${(base.monthsSavedWithExtra / 12).toFixed(1)} years and save ${fmtNum(base.interestSavedWithExtra)}.`,
                `Your LTV is ${base.ltvPct}%. Keeping LTV ≤ 80% avoids mortgage insurance and unlocks lower spreads.`,
              ],
      disclaimer,
      source: "local-engine",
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
          ? `${res.interestSharePct}% do capital final vem de juros compostos (+100 €/mês gera +${fmtNum(delta)})`
          : locale === "es"
            ? `El ${res.interestSharePct}% del saldo final proviene del interés compuesto (+100 €/mes añade +${fmtNum(delta)})`
            : `${res.interestSharePct}% of your final wealth comes purely from compounding (+€100/mo adds +${fmtNum(delta)})`,
      score: Math.min(96, Math.max(55, Math.round(50 + res.interestSharePct * 0.6))),
      bullets:
        locale === "pt"
          ? [
              `Em poder de compra de hoje (ajustado à inflação), o saldo final equivale a ${fmtNum(res.inflationAdjustedBalance)}.`,
              `Aumentar o reforço mensal em apenas +100 € gera mais ${fmtNum(delta)} no fim do prazo.`,
              `Use ETFs indexados com TER < 0,25%/ano — comissões de 1,5% consomem >20% do rendimento composto.`,
            ]
          : locale === "es"
            ? [
                `En poder adquisitivo real de hoy, tu saldo final equivale a ${fmtNum(res.inflationAdjustedBalance)}.`,
                `Aumentar tu aportación mensual en +100 € genera ${fmtNum(delta)} adicionales al vencimiento.`,
                `Prioriza ETFs indexados con TER < 0,25% para evitar que las comisiones reduzcan tu capital.`,
              ]
            : [
                `In today's inflation-adjusted purchasing power, your ending balance equals ${fmtNum(res.inflationAdjustedBalance)}.`,
                `Boosting monthly contributions by just €100 adds ${fmtNum(delta)} to your ending balance.`,
                `Keep fund expense ratios under 0.25% — 1.5% bank fees silently erase over 20% of compounded gains.`,
              ],
      disclaimer,
      source: "local-engine",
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
    const cut200 = Math.round((200 * 12) / ((Number(params.safeWithdrawalRatePct) || 4) / 100));
    return {
      headline:
        locale === "pt"
          ? `Independência Financeira em ${res.yearsToFire} anos (Meta FIRE: ${fmtNum(res.fireNumber)})`
          : locale === "es"
            ? `Independencia Financiera en ${res.yearsToFire} años (Meta FIRE: ${fmtNum(res.fireNumber)})`
            : `Financial Independence projected in ${res.yearsToFire} years (FIRE target: ${fmtNum(res.fireNumber)})`,
      score: res.yearsToFire <= 15 ? 89 : res.yearsToFire <= 25 ? 75 : 58,
      bullets:
        locale === "pt"
          ? [
              `Cortar 200 €/mês nas despesas fixas reduz a sua meta FIRE em ${fmtNum(cut200)}!`,
              `Em 10 anos, o portfólio projetado já gera ~${fmtNum(res.projectedMonthlyPassiveIncomeIn10Y)}/mês de rendimento passivo.`,
              `Lean FIRE: ${fmtNum(res.leanFireNumber)} · Fat FIRE: ${fmtNum(res.fatFireNumber)}.`,
            ]
          : locale === "es"
            ? [
                `Recortar 200 €/mes en gastos fijos reduce tu número FIRE en ${fmtNum(cut200)}.`,
                `En 10 años, tu cartera proyectada ya generará ~${fmtNum(res.projectedMonthlyPassiveIncomeIn10Y)}/mes pasivos.`,
                `Lean FIRE: ${fmtNum(res.leanFireNumber)} · Fat FIRE: ${fmtNum(res.fatFireNumber)}.`,
              ]
            : [
                `Every €200/month cut in fixed spending shrinks your required FIRE portfolio by ${fmtNum(cut200)}.`,
                `Within 10 years, your portfolio supports ~${fmtNum(res.projectedMonthlyPassiveIncomeIn10Y)}/month in passive withdrawals.`,
                `Lean FIRE: ${fmtNum(res.leanFireNumber)} · Fat FIRE: ${fmtNum(res.fatFireNumber)}.`,
              ],
      disclaimer,
      source: "local-engine",
    };
  }

  if (category === "dividends") {
    const res = calculateDividends({
      initialPortfolio: Number(params.initialPortfolio) || 15000,
      monthlyInvestment: Number(params.monthlyInvestment) || 500,
      dividendYieldPct: Number(params.dividendYieldPct) || 4.0,
      dividendGrowthPct: Number(params.dividendGrowthPct) || 4.5,
      dividendTaxPct: Number(params.dividendTaxPct) || 25,
      years: Number(params.years) || 15,
    });
    return {
      headline:
        locale === "pt"
          ? `Dividendos líquidos projetados: ${fmtNum(res.finalMonthlyNetDividends)}/mês (Yield on Cost: ${res.yieldOnCostPct}%)`
          : locale === "es"
            ? `Dividendos netos proyectados: ${fmtNum(res.finalMonthlyNetDividends)}/mes (Yield on Cost: ${res.yieldOnCostPct}%)`
            : `Projected net passive dividends: ${fmtNum(res.finalMonthlyNetDividends)}/month (${res.yieldOnCostPct}% yield on cost)`,
      score: Math.min(94, Math.max(60, Math.round(55 + res.yieldOnCostPct * 4))),
      bullets:
        locale === "pt"
          ? [
              `Para gerar 1.000 €/mês líquidos hoje com este yield e imposto, o capital necessário é ${fmtNum(res.capitalNeededFor1000Mo)}.`,
              `Reinvestir automaticamente dividendos (DRIP) + crescimento anual do dividendo multiplica a renda sem precisar vender ações.`,
              `Atenção à retenção na fonte em ações dos EUA (15% com formulário W-8BEN em vez de 30%) ou ETFs UCITS domiciliados na Irlanda.`,
            ]
          : locale === "es"
            ? [
                `Para cobrar 1.000 €/mes netos hoy con este yield e impuesto, necesitas ${fmtNum(res.capitalNeededFor1000Mo)} invertidos.`,
                `Reinvertir dividendos (DRIP) acelera el efecto bola de nieve sin vender participaciones.`,
                `Presenta el formulario W-8BEN o elige ETFs UCITS irlandeses para evitar doble retención en origen.`,
              ]
            : [
                `Generating €1,000/month in net dividends today at this yield & tax rate requires ${fmtNum(res.capitalNeededFor1000Mo)}.`,
                `Reinvesting dividends (DRIP) combined with annual dividend raises compounds passive cashflow without selling shares.`,
                `Minimize dividend withholding drag via tax-advantaged accounts or Ireland-domiciled UCITS ETFs for European investors.`,
              ],
      disclaimer,
      source: "local-engine",
    };
  }

  if (category === "inflation") {
    const res = calculateInflation({
      amountToday: Number(params.amountToday) || 50000,
      annualInflationPct: Number(params.annualInflationPct) || 3,
      years: Number(params.years) || 15,
    });
    return {
      headline:
        locale === "pt"
          ? `Inflação acumulada de ${res.cumulativeInflationPct}% — dinheiro parado perde ${fmtNum(res.valueLost)} em poder de compra`
          : locale === "es"
            ? `Inflación acumulada del ${res.cumulativeInflationPct}% — el efectivo parado pierde ${fmtNum(res.valueLost)} de valor real`
            : `${res.cumulativeInflationPct}% cumulative inflation — idle cash loses ${fmtNum(res.valueLost)} in purchasing power`,
      score: res.cumulativeInflationPct < 25 ? 74 : 52,
      bullets:
        locale === "pt"
          ? [
              `Para comprar o mesmo que hoje custa ${fmtNum(Number(params.amountToday) || 50000)}, precisará de ${fmtNum(res.equivalentFutureCost)} no futuro.`,
              `Mantenha apenas o fundo de emergência (3–6 meses) em depósitos/Certificados de Aforro e invista o excedente acima da inflação.`,
            ]
          : locale === "es"
            ? [
                `Para mantener el poder de compra actual necesitarás ${fmtNum(res.equivalentFutureCost)} al final del periodo.`,
                `Conserva solo el fondo de emergencia en cuentas remuneradas y diversifica el resto en activos productivos.`,
              ]
            : [
                `You will need ${fmtNum(res.equivalentFutureCost)} in the future to buy the same basket of goods that costs ${fmtNum(Number(params.amountToday) || 50000)} today.`,
                `Keep 3–6 months of expenses in high-yield cash and allocate long-term capital to inflation-beating assets.`,
              ],
      disclaimer,
      source: "local-engine",
    };
  }

  if (category === "savings-goal") {
    const res = calculateSavingsGoal({
      targetAmount: Number(params.targetAmount) || 50000,
      initialSavings: Number(params.initialSavings) || 5000,
      years: Number(params.years) || 5,
      annualYieldPct: Number(params.annualYieldPct) || 4.5,
    });
    return {
      headline:
        locale === "pt"
          ? `Poupe ${fmtNum(res.requiredMonthlySaving)}/mês para atingir a meta — juros contribuem com ${fmtNum(res.interestEarned)}`
          : locale === "es"
            ? `Ahorra ${fmtNum(res.requiredMonthlySaving)}/mes para lograr tu meta — los intereses aportan ${fmtNum(res.interestEarned)}`
            : `Save ${fmtNum(res.requiredMonthlySaving)}/month to hit your goal — interest covers ${fmtNum(res.interestEarned)}`,
      score: 86,
      bullets:
        locale === "pt"
          ? [
              `Automatize uma transferência bancária de ${fmtNum(res.requiredMonthlySaving)} no dia seguinte ao salário cair na conta.`,
              `Já tem ${res.progressPct}% da meta financiada pelo capital inicial.`,
            ]
          : locale === "es"
            ? [
                `Automatiza una transferencia de ${fmtNum(res.requiredMonthlySaving)} el día 1 de cada mes para blindar tu objetivo.`,
                `Tu ahorro inicial ya cubre el ${res.progressPct}% de la meta total.`,
              ]
            : [
                `Automate a recurring ${fmtNum(res.requiredMonthlySaving)} monthly transfer on payday so savings happen before spending.`,
                `Your starting balance already covers ${res.progressPct}% of your target goal.`,
              ],
      disclaimer,
      source: "local-engine",
    };
  }

  if (category === "offer-compare") {
    const cA = (String(params.countryA || "PT") as CountryCode);
    const cB = (String(params.countryB || "DE") as CountryCode);
    const res = calculateOfferCompare({
      countryA: cA,
      grossA: Number(params.grossA) || 45000,
      countryB: cB,
      grossB: Number(params.grossB) || 70000,
    });
    const winCountry = COUNTRY_TAX_MODELS[res.winner === "A" ? cA : cB].names[locale];
    return {
      headline:
        locale === "pt"
          ? `Proposta ${res.winner} (${winCountry}) paga +${fmtNum(res.monthlyDiffEur)}/mês líquidos (+${res.pctBetter}% · +${fmtNum(res.annualDiffEur)}/ano)`
          : locale === "es"
            ? `Oferta ${res.winner} (${winCountry}) paga +${fmtNum(res.monthlyDiffEur)}/mes netos (+${res.pctBetter}% · +${fmtNum(res.annualDiffEur)}/año)`
            : `Offer ${res.winner} (${winCountry}) yields +${fmtNum(res.monthlyDiffEur)}/month more net pay (+${res.pctBetter}% · +${fmtNum(res.annualDiffEur)}/yr)`,
      score: 90,
      bullets:
        locale === "pt"
          ? [
              `Proposta A: taxa efetiva de ${res.offerA.effectiveTaxRatePct}% (${fmtNum(res.offerA.netMonthlyEur)}/mês equiv. EUR).`,
              `Proposta B: taxa efetiva de ${res.offerB.effectiveTaxRatePct}% (${fmtNum(res.offerB.netMonthlyEur)}/mês equiv. EUR).`,
              `Compare também o custo de habitação (renda) nas duas cidades — a diferença líquida anual de ${fmtNum(res.annualDiffEur)} deve superar o diferencial de custo de vida.`,
            ]
          : locale === "es"
            ? [
                `Oferta A: tipo efectivo ${res.offerA.effectiveTaxRatePct}% (${fmtNum(res.offerA.netMonthlyEur)}/mes equiv. EUR).`,
                `Oferta B: tipo efectivo ${res.offerB.effectiveTaxRatePct}% (${fmtNum(res.offerB.netMonthlyEur)}/mes equiv. EUR).`,
                `Resta la diferencia de alquiler entre ambas ciudades para validar la ventaja neta de ${fmtNum(res.annualDiffEur)}/año.`,
              ]
            : [
                `Offer A effective tax & social rate: ${res.offerA.effectiveTaxRatePct}% (${fmtNum(res.offerA.netMonthlyEur)}/mo EUR equivalent).`,
                `Offer B effective tax & social rate: ${res.offerB.effectiveTaxRatePct}% (${fmtNum(res.offerB.netMonthlyEur)}/mo EUR equivalent).`,
                `Subtract local rent differences between both cities to confirm how much of the +${fmtNum(res.annualDiffEur)}/yr net gap converts to extra savings.`,
              ],
      disclaimer,
      source: "local-engine",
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
              `Faturação bruta mensal necessária: ${fmtNum(res.requiredMonthlyRevenue)}/mês (antes de IVA).`,
              `Separe ${fmtNum(res.estimatedAnnualTax / 12)}/mês numa conta dedicada para impostos.`,
              `Propostas por pacote mensal (retainer) aumentam o rendimento/hora em +25% a +45%.`,
            ]
          : locale === "es"
            ? [
                `Facturación bruta mensual objetivo: ${fmtNum(res.requiredMonthlyRevenue)}/mes (sin IVA).`,
                `Reserva ${fmtNum(res.estimatedAnnualTax / 12)}/mes en una cuenta fiscal separada.`,
                `Los retainers mensuales elevan tu ingreso efectivo por hora un +25% a +45%.`,
              ]
            : [
                `Target ${fmtNum(res.requiredMonthlyRevenue)}/month in pre-VAT revenue across ${res.billableHoursPerYear} billable hours/year.`,
                `Move ${fmtNum(res.estimatedAnnualTax / 12)}/month into a dedicated tax reserve account immediately upon invoice payment.`,
                `Monthly retainers lift effective hourly earnings by 25–45% while stabilizing cashflow.`,
              ],
      disclaimer,
      source: "local-engine",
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
          ? `Juros totais: ${res.interestCostPct}% sobre o capital (${fmtNum(res.totalInterest)})`
          : locale === "es"
            ? `Coste total en intereses: ${res.interestCostPct}% sobre el capital (${fmtNum(res.totalInterest)})`
            : `Total interest overhead: ${res.interestCostPct}% of principal (${fmtNum(res.totalInterest)})`,
      score: res.interestCostPct <= 18 ? 80 : 61,
      bullets: [
        locale === "pt"
          ? `Amortizar extra reduz o prazo em ${res.monthsSaved} meses e poupa ${fmtNum(res.interestSaved)} em juros.`
          : locale === "es"
            ? `Pagar un extra mensual recorta ${res.monthsSaved} meses y ahorra ${fmtNum(res.interestSaved)} en intereses.`
            : `Extra monthly payments shave ${res.monthsSaved} months off the loan and save ${fmtNum(res.interestSaved)}.`,
        locale === "pt"
          ? `Compare sempre a TAEG (e não apenas a TAN) — seguros associados encarecem o crédito.`
          : locale === "es"
            ? `Compara siempre la TAE real y no solo el TIN nominal antes de firmar.`
            : `Always compare true APR / TAEG rather than headline nominal rates.`,
      ],
      disclaimer,
      source: "local-engine",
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
          ? `Custo mensal real de proprietário (prestação + IMI/manutenção): ${fmtNum(res.buyerMonthlyOutflow)}/mês.`
          : locale === "es"
            ? `Coste mensual real de propietario (hipoteca + IBI/mantenimiento): ${fmtNum(res.buyerMonthlyOutflow)}/mes.`
            : `True monthly ownership cost (mortgage + tax/maintenance ~1.2%/yr): ${fmtNum(res.buyerMonthlyOutflow)}/mo.`,
        locale === "pt"
          ? `Regra dos 5%: se a renda ficar abaixo de ~${fmtNum(res.breakEvenRent)}/mês, arrendar e investir num ETF tende a compensar.`
          : locale === "es"
            ? `Regla del 5%: si el alquiler es inferior a ~${fmtNum(res.breakEvenRent)}/mes, alquilar e invertir suele vencer.`
            : `5% rule benchmark: if monthly rent stays below ~${fmtNum(res.breakEvenRent)}/mo, renting + ETF investing often outperforms.`,
      ],
      disclaimer,
      source: "local-engine",
    };
  }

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
        ? `O IVA (${fmtNum(res.vatAmount)}) não é receita — calcule sempre a margem sobre o líquido (${fmtNum(res.netAmount)}).`
        : locale === "es"
          ? `El IVA (${fmtNum(res.vatAmount)}) no es ingreso — calcula siempre el margen sobre la base neta (${fmtNum(res.netAmount)}).`
          : `VAT (${fmtNum(res.vatAmount)}) is pass-through tax — always compute profit margin on the net base (${fmtNum(res.netAmount)}).`,
      locale === "pt"
        ? `O seu markup sobre o custo é ${res.markupPct}% (lucro bruto ${fmtNum(res.grossProfit)}).`
        : locale === "es"
          ? `Tu markup sobre coste es del ${res.markupPct}% (beneficio bruto ${fmtNum(res.grossProfit)}).`
          : `Your markup over cost is ${res.markupPct}% (${fmtNum(res.grossProfit)} gross profit).`,
    ],
    disclaimer,
    source: "local-engine",
  };
}
