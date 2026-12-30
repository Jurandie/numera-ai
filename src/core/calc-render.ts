import type { Locale, ToolCategory } from "../config/monetization.js";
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
import { CLIENT_UI, formatMoney, formatMoneyExact, localePrefix, pick } from "./client-ui.js";

export interface RenderedCalcOutput {
  kpiHtml: string;
  chartSvg: string;
  tableHtml: string;
  csvRows: string[][];
  nextLinksHtml: string;
  shareSummary: string;
}

const SLUG_MAP: Record<ToolCategory, Record<Locale, string>> = {
  salary: { en: "salary-after-tax", pt: "salario-liquido", es: "salario-neto" },
  "offer-compare": { en: "compare-job-offers", pt: "comparar-propostas-salario", es: "comparar-ofertas-salario" },
  mortgage: { en: "mortgage-calculator", pt: "credito-habitacao", es: "calculadora-hipoteca" },
  compound: { en: "compound-interest", pt: "juros-compostos", es: "interes-compuesto" },
  dividends: { en: "dividend-income-calculator", pt: "calculadora-dividendos", es: "calculadora-dividendos" },
  fire: { en: "fire-retirement", pt: "reforma-fire", es: "retiro-fire" },
  "savings-goal": { en: "savings-goal-calculator", pt: "meta-de-poupanca", es: "meta-de-ahorro" },
  inflation: { en: "inflation-calculator", pt: "calculadora-inflacao", es: "calculadora-inflacion" },
  freelance: { en: "freelance-rate", pt: "tarifa-freelancer", es: "tarifa-autonomo" },
  loan: { en: "loan-payoff", pt: "simulador-emprestimo", es: "simulador-prestamo" },
  "rent-vs-buy": { en: "rent-vs-buy", pt: "comprar-ou-arrendar", es: "comprar-o-alquilar" },
  vat: { en: "vat-margin-calculator", pt: "calculadora-iva-margem", es: "calculadora-iva-margen" },
};

const toolPath = (id: ToolCategory, loc: Locale, base: string) =>
  `${localePrefix(loc, base)}/${SLUG_MAP[id][loc]}/`;

const kpi = (label: string, val: string, sub: string, cls = "") =>
  `<div class="kpi${cls ? ` ${cls}` : ""}"><div class="kpi-label">${label}</div><div class="kpi-value">${val}</div><div class="kpi-sub">${sub}</div></div>`;

const jLink = (href: string, text: string) => `<a class="journey-link" href="${href}">${text}</a>`;

const stackedBar = (segs: Array<[number, string]>, h = 28) => {
  let x = 0;
  const rects = segs
    .map(([w, fill]) => {
      const r = `<rect x="${x.toFixed(1)}" y="6" width="${Math.max(0, w).toFixed(1)}" height="${h}" rx="4" fill="${fill}"></rect>`;
      x += Math.max(0, w);
      return r;
    })
    .join("");
  return `<svg viewBox="0 0 600 ${h + 14}" width="100%" height="${h + 14}" role="img">${rects}</svg>`;
};

const colChart = (
  pts: Array<{ lbl: string; v: number; v2?: number; fill?: string }>,
  maxV: number,
  extraSvg = ""
) => {
  const m = Math.max(1, maxV);
  const slot = 540 / Math.max(1, pts.length);
  const bars = pts
    .map((pt, i) => {
      const x = 30 + i * slot;
      if (pt.v2 !== undefined) {
        const bw = Math.max(10, Math.floor(slot / 2) - 5);
        const h1 = Math.max(5, Math.round((Math.max(0, pt.v) / m) * 110));
        const h2 = Math.max(5, Math.round((Math.max(0, pt.v2) / m) * 110));
        return `<rect x="${x.toFixed(1)}" y="${120 - h1}" width="${bw}" height="${h1}" rx="3" fill="#0b1f3a"></rect><rect x="${(x + bw + 3).toFixed(1)}" y="${120 - h2}" width="${bw}" height="${h2}" rx="3" fill="#047857"></rect><text x="${(x + bw).toFixed(1)}" y="136" text-anchor="middle" font-size="10" fill="#64748b">${pt.lbl}</text>`;
      }
      const w = Math.max(16, Math.floor(slot) - 8);
      const h = Math.max(4, Math.round((Math.max(0, pt.v) / m) * 112));
      return `<rect x="${x.toFixed(1)}" y="${120 - h}" width="${w}" height="${h}" rx="4" fill="${pt.fill ?? "#0b1f3a"}"></rect><text x="${(x + w / 2).toFixed(1)}" y="136" text-anchor="middle" font-size="10" fill="#64748b">${pt.lbl}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 600 145" width="100%" height="145" role="img">${bars}${extraSvg}</svg>`;
};

const sampleRows = <T,>(arr: T[], max = 8): T[] => {
  const step = Math.max(1, Math.ceil(arr.length / max));
  return arr.filter((_, i, a) => i === 0 || (i + 1) % step === 0 || i === a.length - 1);
};

const mkTable = (headers: string[], rows: string[][]) =>
  `<table class="data-table"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
    .join("")}</tbody></table>`;

export function renderCalculatorOutput(
  toolId: ToolCategory,
  params: Record<string, number | string>,
  locale: Locale,
  basePath: string
): RenderedCalcOutput {
  const t = CLIENT_UI[locale];
  const fm = (v: number, sym = "€") => formatMoney(v, sym, locale);
  const fme = (v: number, sym = "€") => formatMoneyExact(v, sym, locale);
  const yLbl = (y: number) => `${y}${locale === "en" ? "y" : "a"}`;

  if (toolId === "salary") {
    const res = calculateNetSalary({
      country: String(params.country || "US") as CountryCode,
      grossAnnual: Number(params.grossAnnual) || 85000,
      paymentsPerYear: Number(params.paymentsPerYear) === 14 ? 14 : 12,
      pensionPct: Number(params.pensionPct) || 0,
    });
    const s = res.symbol;
    const takeW = Math.max(4, Math.min(94, res.takeHomePct)) * 6;
    const taxW = Math.max(1, res.grossAnnual > 0 ? (res.incomeTax / res.grossAnnual) * 600 : 0);
    const socW = Math.max(0, 600 - takeW - taxW);
    const pct = (v: number) => (res.grossAnnual > 0 ? `${((v / res.grossAnnual) * 100).toFixed(1)}%` : "0.0%");
    const inv20 = Math.max(100, Math.round(res.netMonthlyEur * 0.2));
    const house = Math.max(100000, Math.round((res.netMonthlyEur * 0.32 * 12 * 18) / 10000) * 10000);
    const nPay = res.paymentsPerYear;

    return {
      kpiHtml:
        kpi(`${t.kpi_net_mo} (${nPay}×)`, fme(res.netMonthly, s), `${res.takeHomePct}%`, "primary") +
        kpi(t.kpi_net_yr, fm(res.netAnnual, s), fm(res.grossAnnual, s), "emerald") +
        kpi(t.kpi_inc_tax, fm(res.incomeTax, s), `Marginal: ${res.marginalRatePct}%`) +
        kpi(t.kpi_social, fm(res.socialSecurity, s), `${res.effectiveTaxRatePct}% total`),
      chartSvg:
        stackedBar([[takeW, "#047857"], [taxW, "#0b1f3a"], [socW, "#d97706"]]) +
        `<div class="chart-legend"><span><strong style="color:#047857">■</strong> ${t.tbl_net_row} (${res.takeHomePct}%)</span><span><strong style="color:#0b1f3a">■</strong> ${t.kpi_inc_tax} (${fm(res.incomeTax, s)})</span><span><strong style="color:#d97706">■</strong> ${t.kpi_social} (${fm(res.socialSecurity, s)})</span></div>`,
      tableHtml: mkTable(
        [t.tbl_comp, t.tbl_annual, `${t.tbl_per_pay} (${nPay}×)`, t.tbl_pct_gross],
        [
          [t.tbl_gross_row, fme(res.grossAnnual, s), fme(res.grossAnnual / nPay, s), "100.0%"],
          [t.tbl_pension_row, `-${fme(res.pensionContribution, s)}`, `-${fme(res.pensionContribution / nPay, s)}`, pct(res.pensionContribution)],
          [t.kpi_inc_tax, `-${fme(res.incomeTax, s)}`, `-${fme(res.incomeTax / nPay, s)}`, pct(res.incomeTax)],
          [t.kpi_social, `-${fme(res.socialSecurity, s)}`, `-${fme(res.socialSecurity / nPay, s)}`, pct(res.socialSecurity)],
          [`<strong>${t.tbl_net_row}</strong>`, `<strong>${fme(res.netAnnual, s)}</strong>`, `<strong>${fme(res.netMonthly, s)}</strong>`, `<strong>${res.takeHomePct}%</strong>`],
        ]
      ),
      csvRows: [
        [t.tbl_comp, t.tbl_annual, t.tbl_per_pay, t.tbl_pct_gross],
        [t.tbl_gross_row, String(res.grossAnnual), (res.grossAnnual / nPay).toFixed(2), "100%"],
        [t.kpi_inc_tax, String(res.incomeTax), (res.incomeTax / nPay).toFixed(2), pct(res.incomeTax)],
        [t.kpi_social, String(res.socialSecurity), (res.socialSecurity / nPay).toFixed(2), pct(res.socialSecurity)],
        [t.tbl_net_row, String(res.netAnnual), String(res.netMonthly), `${res.takeHomePct}%`],
      ],
      nextLinksHtml:
        jLink(`${toolPath("compound", locale, basePath)}?monthlyContribution=${inv20}&years=20`, `📈 ${pick(locale, `Invest 20% (€${inv20}/mo) for 20 years →`, `Investir 20% (${inv20} €/mês) a 20 anos →`, `Invertir 20% (${inv20} €/mes) a 20 años →`)}`) +
        jLink(`${toolPath("mortgage", locale, basePath)}?propertyPrice=${house}`, `🏠 ${pick(locale, `Test ${fm(house)} Mortgage →`, `Simular Casa de ${fm(house)} →`, `Simular Hipoteca de ${fm(house)} →`)}`) +
        jLink(`${toolPath("offer-compare", locale, basePath)}?countryA=${res.country}&grossA=${res.grossAnnual}&countryB=${res.country === "CH" ? "DE" : "CH"}&grossB=115000`, `🌍 ${pick(locale, "Compare vs. another country →", "Comparar com outro país →", "Comparar con otro país →")}`),
      shareSummary: `${COUNTRY_TAX_MODELS[res.country].names[locale]} ${fm(res.grossAnnual, s)} → ${fme(res.netMonthly, s)}/m (${res.takeHomePct}%)`,
    };
  }

  if (toolId === "offer-compare") {
    const cA = String(params.countryA || "PT") as CountryCode;
    const cB = String(params.countryB || "DE") as CountryCode;
    const res = calculateOfferCompare({
      countryA: cA,
      grossA: Number(params.grossA) || 45000,
      countryB: cB,
      grossB: Number(params.grossB) || 72000,
    });
    const nA = COUNTRY_TAX_MODELS[cA].names[locale];
    const nB = COUNTRY_TAX_MODELS[cB].names[locale];
    const maxE = Math.max(1, res.offerA.netMonthlyEur, res.offerB.netMonthlyEur);
    const wA = Math.max(8, Math.round((res.offerA.netMonthlyEur / maxE) * 440));
    const wB = Math.max(8, Math.round((res.offerB.netMonthlyEur / maxE) * 440));
    const extraInv = Math.max(200, Math.round(res.monthlyDiffEur * 0.6));

    return {
      kpiHtml:
        kpi(t.kpi_offer_win, res.winner === "A" ? nA : nB, `+${res.pctBetter}%`, "primary") +
        kpi(t.kpi_offer_diff, `+${fm(res.monthlyDiffEur)}`, `+${fm(res.annualDiffEur)}/${t.yr_short}`, "emerald") +
        kpi(t.kpi_offer_a, fm(res.offerA.netMonthlyEur), `${nA} · ${res.offerA.effectiveTaxRatePct}% ${t.tax_word}`) +
        kpi(t.kpi_offer_b, fm(res.offerB.netMonthlyEur), `${nB} · ${res.offerB.effectiveTaxRatePct}% ${t.tax_word}`),
      chartSvg: `<svg viewBox="0 0 600 92" width="100%" height="92" role="img"><text x="0" y="24" font-size="12" font-weight="700" fill="#0b1f3a">${nA.slice(0, 14)}</text><rect x="130" y="8" width="${wA}" height="24" rx="6" fill="${res.winner === "A" ? "#047857" : "#64748b"}"></rect><text x="0" y="68" font-size="12" font-weight="700" fill="#0b1f3a">${nB.slice(0, 14)}</text><rect x="130" y="52" width="${wB}" height="24" rx="6" fill="${res.winner === "B" ? "#047857" : "#64748b"}"></rect></svg>`,
      tableHtml: mkTable(
        [t.tbl_comp, `${nA} (A)`, `${nB} (B)`],
        [
          [t.tbl_gross_row, fm(res.offerA.grossAnnual, res.offerA.symbol), fm(res.offerB.grossAnnual, res.offerB.symbol)],
          [t.kpi_inc_tax, fm(res.offerA.incomeTax, res.offerA.symbol), fm(res.offerB.incomeTax, res.offerB.symbol)],
          [t.kpi_social, fm(res.offerA.socialSecurity, res.offerA.symbol), fm(res.offerB.socialSecurity, res.offerB.symbol)],
          [`<strong>${t.kpi_net_mo} (EUR)</strong>`, `<strong>${fm(res.offerA.netMonthlyEur)}</strong>`, `<strong>${fm(res.offerB.netMonthlyEur)}</strong>`],
        ]
      ),
      csvRows: [
        [t.tbl_comp, nA, nB],
        ["NetMonthlyEUR", String(res.offerA.netMonthlyEur), String(res.offerB.netMonthlyEur)],
        ["EffectiveTaxPct", String(res.offerA.effectiveTaxRatePct), String(res.offerB.effectiveTaxRatePct)],
      ],
      nextLinksHtml:
        jLink(`${toolPath("compound", locale, basePath)}?monthlyContribution=${extraInv}&years=15`, `📈 ${pick(locale, `Invest the difference (+€${extraInv}/mo) →`, `Investir a diferença (+${extraInv} €/mês) →`, `Invertir la diferencia (+${extraInv} €/mes) →`)}`) +
        jLink(`${toolPath("fire", locale, basePath)}?monthlyInvestment=${Math.max(500, Math.round(maxE * 0.35))}`, `🔥 ${pick(locale, "Years to FIRE on winning offer →", "Anos até FIRE com melhor proposta →", "Años hasta FIRE con mejor oferta →")}`),
      shareSummary: `${nA} vs ${nB}: +${fm(res.monthlyDiffEur)}/m (+${res.pctBetter}%)`,
    };
  }

  if (toolId === "mortgage") {
    const price = Number(params.propertyPrice) || 300000;
    const res = calculateMortgage({
      propertyPrice: price,
      downPaymentPct: Number(params.downPaymentPct) || 20,
      annualInterestPct: Number(params.annualInterestPct) || 3.8,
      termYears: Number(params.termYears) || 30,
      extraMonthlyPayment: Number(params.extraMonthlyPayment) || 0,
    });
    const sample = sampleRows(res.yearlySchedule, 7);
    const estRent = Math.round((price * 0.0042) / 50) * 50;

    return {
      kpiHtml:
        kpi(t.kpi_mo_pmt, fme(res.monthlyPayment), `${fm(res.loanAmount)} · ${res.ltvPct}% LTV`, "primary") +
        kpi(t.kpi_tot_int, fm(res.totalInterest), fm(res.totalPaid)) +
        kpi(t.kpi_stress2, fme(res.stressPlus2PctMonthly), `+1%: ${fme(res.stressPlus1PctMonthly)}`) +
        kpi(t.kpi_extra_save, fm(res.interestSavedWithExtra), `-${res.monthsSavedWithExtra}m`, "emerald"),
      chartSvg: colChart(sample.map((r) => ({ lbl: yLbl(r.year), v: r.remainingBalance })), res.loanAmount),
      tableHtml: mkTable(
        [t.tbl_year, t.tbl_principal, t.tbl_interest, t.tbl_balance],
        sample.map((r) => [`${t.tbl_year} ${r.year}`, fm(r.principalPaid), fm(r.interestPaid), fm(r.remainingBalance)])
      ),
      csvRows: [
        [t.tbl_year, t.tbl_principal, t.tbl_interest, t.tbl_balance],
        ...res.yearlySchedule.map((r) => [String(r.year), String(r.principalPaid), String(r.interestPaid), String(r.remainingBalance)]),
      ],
      nextLinksHtml:
        jLink(`${toolPath("rent-vs-buy", locale, basePath)}?homePrice=${price}&monthlyRent=${estRent}&mortgageRatePct=${Number(params.annualInterestPct) || 3.8}`, `⚖️ ${pick(locale, `Buy vs. Rent at €${estRent}/mo →`, `Comprar vs. Arrendar por ${estRent} €/mês →`, `Comprar vs. Alquilar por ${estRent} €/mes →`)}`) +
        jLink(`${toolPath("savings-goal", locale, basePath)}?targetAmount=${Math.round(res.downPaymentAmount)}&years=4`, `🎯 ${pick(locale, `Save the ${fm(res.downPaymentAmount)} down payment →`, `Juntar a entrada (${fm(res.downPaymentAmount)}) →`, `Ahorrar la entrada (${fm(res.downPaymentAmount)}) →`)}`),
      shareSummary: `${fm(res.loanAmount)} → ${fme(res.monthlyPayment)}/m`,
    };
  }

  if (toolId === "compound") {
    const res = calculateCompoundInterest({
      initialAmount: Number(params.initialAmount) || 0,
      monthlyContribution: Number(params.monthlyContribution) || 0,
      annualReturnPct: Number(params.annualReturnPct) || 7.5,
      years: Number(params.years) || 20,
      inflationPct: Number(params.inflationPct) ?? 2.5,
      capitalGainsTaxPct: Number(params.capitalGainsTaxPct) || 0,
    });
    const sample = sampleRows(res.yearlySchedule, 8);
    const maxV = Math.max(1, res.finalBalance);
    const slot = 540 / sample.length;
    const bars = sample
      .map((r, i) => {
        const w = Math.max(18, Math.floor(slot) - 8);
        const x = 30 + i * slot;
        const totH = Math.max(6, Math.round((r.nominalBalance / maxV) * 112));
        const cH = Math.max(3, Math.round((r.contributed / maxV) * 112));
        return `<rect x="${x.toFixed(1)}" y="${120 - totH}" width="${w}" height="${Math.max(0, totH - cH)}" rx="3" fill="#047857"></rect><rect x="${x.toFixed(1)}" y="${120 - cH}" width="${w}" height="${cH}" rx="2" fill="#0b1f3a"></rect><text x="${(x + w / 2).toFixed(1)}" y="136" text-anchor="middle" font-size="10" fill="#64748b">${yLbl(r.year)}</text>`;
      })
      .join("");

    return {
      kpiHtml:
        kpi(t.kpi_fut_val, fm(res.finalBalance), `${res.interestSharePct}% ${t.kpi_comp_int}`, "primary") +
        kpi(t.kpi_comp_int, `+${fm(res.totalInterestEarned)}`, `${t.tbl_contrib}: ${fm(res.totalContributed)}`, "emerald") +
        kpi(t.kpi_real_val, fm(res.inflationAdjustedBalance), t.tbl_real) +
        kpi(t.kpi_after_tax, fm(res.afterTaxBalance), t.net_word),
      chartSvg: `<svg viewBox="0 0 600 145" width="100%" height="145" role="img">${bars}</svg><div class="chart-legend"><span><strong style="color:#0b1f3a">■</strong> ${t.tbl_contrib}</span><span><strong style="color:#047857">■</strong> ${t.kpi_comp_int}</span></div>`,
      tableHtml: mkTable(
        [t.tbl_year, t.tbl_contrib, t.kpi_comp_int, t.tbl_nominal, t.tbl_real],
        sample.map((r) => [`${t.tbl_year} ${r.year}`, fm(r.contributed), `+${fm(r.interestEarned)}`, `<strong>${fm(r.nominalBalance)}</strong>`, fm(r.realBalance)])
      ),
      csvRows: [
        [t.tbl_year, t.tbl_contrib, t.kpi_comp_int, t.tbl_nominal, t.tbl_real],
        ...res.yearlySchedule.map((r) => [String(r.year), String(r.contributed), String(r.interestEarned), String(r.nominalBalance), String(r.realBalance)]),
      ],
      nextLinksHtml:
        jLink(`${toolPath("dividends", locale, basePath)}?initialPortfolio=${Math.round(res.finalBalance)}&monthlyInvestment=0&years=10`, `💰 ${pick(locale, `Turn ${fm(res.finalBalance)} into Dividends →`, `Converter ${fm(res.finalBalance)} em Dividendos →`, `Convertir ${fm(res.finalBalance)} en Dividendos →`)}`) +
        jLink(`${toolPath("fire", locale, basePath)}?currentPortfolio=${Number(params.initialAmount) || 5000}&monthlyInvestment=${Number(params.monthlyContribution) || 500}`, `🔥 ${pick(locale, "Check FIRE retirement date →", "Ver data da Reforma FIRE →", "Ver fecha de Retiro FIRE →")}`),
      shareSummary: `${fm(res.finalBalance)} (+${fm(res.totalInterestEarned)})`,
    };
  }

  if (toolId === "dividends") {
    const yrs = Number(params.years) || 15;
    const res = calculateDividends({
      initialPortfolio: Number(params.initialPortfolio) || 15000,
      monthlyInvestment: Number(params.monthlyInvestment) || 500,
      dividendYieldPct: Number(params.dividendYieldPct) || 4.2,
      dividendGrowthPct: Number(params.dividendGrowthPct) || 4.5,
      dividendTaxPct: Number(params.dividendTaxPct) || 25,
      years: yrs,
    });
    const sample = sampleRows(res.yearlySchedule, 8);
    const goal1k = pick(locale, "€1,000/mo", "1.000 €/mês", "1.000 €/mes");

    return {
      kpiHtml:
        kpi(t.kpi_mo_div, fme(res.finalMonthlyNetDividends), `YoC: ${res.yieldOnCostPct}%`, "primary") +
        kpi(t.kpi_yr_div, fm(res.finalAnnualNetDividends), "DRIP", "emerald") +
        kpi(t.kpi_div_port, fm(res.finalPortfolio), `${yrs} ${t.yrs}`) +
        kpi(t.kpi_div_1k, fm(res.capitalNeededFor1000Mo), goal1k),
      chartSvg: colChart(sample.map((r) => ({ lbl: yLbl(r.year), v: r.monthlyNetDividends, fill: "#047857" })), res.finalMonthlyNetDividends),
      tableHtml: mkTable(
        [t.tbl_year, t.tbl_portfolio, t.tbl_yr_div, t.tbl_mo_div],
        sample.map((r) => [`${t.tbl_year} ${r.year}`, fm(r.portfolioValue), fm(r.annualNetDividends), `<strong>${fme(r.monthlyNetDividends)}</strong>`])
      ),
      csvRows: [
        [t.tbl_year, t.tbl_portfolio, t.tbl_yr_div, t.tbl_mo_div],
        ...res.yearlySchedule.map((r) => [String(r.year), String(r.portfolioValue), String(r.annualNetDividends), String(r.monthlyNetDividends)]),
      ],
      nextLinksHtml:
        jLink(`${toolPath("fire", locale, basePath)}?currentPortfolio=${Number(params.initialPortfolio) || 15000}&monthlyInvestment=${Number(params.monthlyInvestment) || 500}`, `🔥 ${pick(locale, "Compare vs. 4% FIRE →", "Comparar com FIRE (4%) →", "Comparar con FIRE (4%) →")}`) +
        jLink(`${toolPath("compound", locale, basePath)}?initialAmount=${Number(params.initialPortfolio) || 15000}&monthlyContribution=${Number(params.monthlyInvestment) || 500}`, `📈 ${pick(locale, "Compare vs. Accumulating ETF →", "Comparar com ETF Acumulativo →", "Comparar con ETF Acumulativo →")}`),
      shareSummary: `${fme(res.finalMonthlyNetDividends)}/m DRIP`,
    };
  }

  if (toolId === "fire") {
    const res = calculateFire({
      monthlyExpenses: Number(params.monthlyExpenses) || 2200,
      currentPortfolio: Number(params.currentPortfolio) || 25000,
      monthlyInvestment: Number(params.monthlyInvestment) || 1000,
      realReturnPct: Number(params.realReturnPct) || 5.5,
      safeWithdrawalRatePct: Number(params.safeWithdrawalRatePct) || 4,
    });
    const sample = sampleRows(res.yearlyTrajectory, 8);
    const maxB = Math.max(res.fireNumber, ...sample.map((s) => s.balance));
    const targetY = 120 - Math.round((res.fireNumber / maxB) * 108);

    return {
      kpiHtml:
        kpi(t.kpi_fire_num, fm(res.fireNumber), `${res.progressPct}%`, "primary") +
        kpi(t.kpi_yrs_fire, `${res.yearsToFire} ${t.yrs}`, `10${locale === "en" ? "y" : "a"}: ${fm(res.projectedMonthlyPassiveIncomeIn10Y)}/m`, "emerald") +
        kpi(t.kpi_lean_fire, fm(res.leanFireNumber), "80%") +
        kpi(t.kpi_fat_fire, fm(res.fatFireNumber), "150%"),
      chartSvg: colChart(
        sample.map((r) => ({ lbl: yLbl(r.year), v: r.balance, fill: r.balance >= res.fireNumber ? "#047857" : "#0b1f3a" })),
        maxB,
        `<line x1="20" y1="${targetY}" x2="580" y2="${targetY}" stroke="#d97706" stroke-width="2" stroke-dasharray="6 4"></line>`
      ),
      tableHtml: mkTable(
        [t.tbl_year, t.tbl_portfolio, `${t.tbl_mo_div} (SWR)`],
        sample.map((r) => [`${t.tbl_year} ${r.year}`, fm(r.balance), `<strong>${fm(r.passiveMonthly)}/m</strong>`])
      ),
      csvRows: [
        [t.tbl_year, t.tbl_portfolio, "MonthlyPassiveSWR"],
        ...res.yearlyTrajectory.map((r) => [String(r.year), String(r.balance), String(r.passiveMonthly)]),
      ],
      nextLinksHtml:
        jLink(`${toolPath("dividends", locale, basePath)}?initialPortfolio=${Number(params.currentPortfolio) || 25000}&monthlyInvestment=${Number(params.monthlyInvestment) || 1000}`, `💰 ${pick(locale, "Simulate Dividend Cashflow →", "Simular Renda via Dividendos →", "Simular Renta vía Dividendos →")}`) +
        jLink(`${toolPath("inflation", locale, basePath)}?amountToday=${Math.round(res.fireNumber)}&years=15`, `📉 ${pick(locale, "Stress-test vs. Inflation →", "Testar Inflação na Meta FIRE →", "Probar Inflación en Meta FIRE →")}`),
      shareSummary: `FIRE: ${fm(res.fireNumber)} (${res.yearsToFire} ${t.yrs})`,
    };
  }

  if (toolId === "inflation") {
    const amt = Number(params.amountToday) || 50000;
    const yrs = Number(params.years) || 15;
    const res = calculateInflation({
      amountToday: amt,
      annualInflationPct: Number(params.annualInflationPct) || 3,
      years: yrs,
    });
    const sample = sampleRows(res.yearlyCurve, 8);

    return {
      kpiHtml:
        kpi(t.kpi_inf_power, fm(res.futurePurchasingPower), `${yrs} ${t.yrs}`, "primary") +
        kpi(t.kpi_inf_lost, `-${fm(res.valueLost)}`, `-${res.cumulativeInflationPct}%`) +
        kpi(t.kpi_inf_equiv, fm(res.equivalentFutureCost), `+${res.cumulativeInflationPct}%`, "emerald") +
        kpi(t.kpi_inf_cum, `+${res.cumulativeInflationPct}%`, `${Number(params.annualInflationPct) || 3}%/${t.yr_short}`),
      chartSvg: colChart(sample.map((r) => ({ lbl: yLbl(r.year), v: r.realValue, fill: "#b45309" })), amt),
      tableHtml: mkTable(
        [t.tbl_year, t.kpi_inf_power, t.kpi_inf_equiv],
        sample.map((r) => [`${t.tbl_year} ${r.year}`, fm(r.realValue), fm(r.equivalentCost)])
      ),
      csvRows: [
        [t.tbl_year, "RealPower", "EquivCost"],
        ...res.yearlyCurve.map((r) => [String(r.year), String(r.realValue), String(r.equivalentCost)]),
      ],
      nextLinksHtml: jLink(`${toolPath("compound", locale, basePath)}?initialAmount=${amt}&monthlyContribution=300&years=${yrs}`, `📈 ${pick(locale, "Beat inflation via Compounding →", "Proteger com Juros Compostos →", "Proteger con Interés Compuesto →")}`),
      shareSummary: `${fm(amt)} → ${fm(res.futurePurchasingPower)} (${yrs} ${t.yrs})`,
    };
  }

  if (toolId === "savings-goal") {
    const tgt = Number(params.targetAmount) || 50000;
    const yrs = Number(params.years) || 5;
    const res = calculateSavingsGoal({
      targetAmount: tgt,
      initialSavings: Number(params.initialSavings) || 5000,
      years: yrs,
      annualYieldPct: Number(params.annualYieldPct) || 4.5,
    });
    return {
      kpiHtml:
        kpi(t.kpi_sav_mo, fme(res.requiredMonthlySaving), `${yrs} ${t.yrs}`, "primary") +
        kpi(t.kpi_sav_int, `+${fm(res.interestEarned)}`, `${Number(params.annualYieldPct) || 4.5}%/${t.yr_short}`, "emerald") +
        kpi(t.kpi_sav_cont, fm(res.totalContributions), `${res.progressPct}%`),
      chartSvg: colChart(res.yearlyCurve.map((r) => ({ lbl: yLbl(r.year), v: r.balance, fill: "#047857" })), tgt),
      tableHtml: "",
      csvRows: [[t.tbl_year, "Balance"], ...res.yearlyCurve.map((r) => [String(r.year), String(r.balance)])],
      nextLinksHtml: jLink(`${toolPath("compound", locale, basePath)}?initialAmount=${Number(params.initialSavings) || 5000}&monthlyContribution=${Math.round(res.requiredMonthlySaving)}&years=20`, `📈 ${pick(locale, "Invest this for 20 years →", "Continuar este esforço 20 anos →", "Continuar este ahorro 20 años →")}`),
      shareSummary: `${fm(tgt)} → ${fme(res.requiredMonthlySaving)}/m`,
    };
  }

  if (toolId === "freelance") {
    const res = calculateFreelanceRate({
      targetNetAnnual: Number(params.targetNetAnnual) || 48000,
      monthlyBusinessCosts: Number(params.monthlyBusinessCosts) || 400,
      effectiveTaxPct: Number(params.effectiveTaxPct) || 30,
      billableHoursPerWeek: Number(params.billableHoursPerWeek) || 28,
      workingWeeksPerYear: Number(params.workingWeeksPerYear) || 44,
    });
    const tot = Math.max(1, res.requiredGrossAnnual);
    const netW = ((Number(params.targetNetAnnual) || 48000) / tot) * 600;
    const taxW = (res.estimatedAnnualTax / tot) * 600;

    return {
      kpiHtml:
        kpi(t.kpi_min_hr, `${fme(res.minimumHourlyRate)}/h`, `${res.billableHoursPerYear}h/${t.yr_short}`, "primary") +
        kpi(t.kpi_day_rate, `${fm(res.recommendedDayRate)}/d`, "7.5h", "emerald") +
        kpi(t.kpi_mo_bill, fm(res.requiredMonthlyRevenue), `${fm(res.requiredGrossAnnual)}/${t.yr_short}`) +
        kpi(t.kpi_tax_res, fm(res.estimatedAnnualTax), `${fm(res.estimatedAnnualTax / 12)}/m`),
      chartSvg: stackedBar([[netW, "#047857"], [taxW, "#0b1f3a"], [Math.max(0, 600 - netW - taxW), "#d97706"]], 26),
      tableHtml: "",
      csvRows: [["Metric", "Value"], [t.kpi_min_hr, String(res.minimumHourlyRate)], [t.kpi_day_rate, String(res.recommendedDayRate)], [t.kpi_mo_bill, String(res.requiredMonthlyRevenue)]],
      nextLinksHtml: jLink(`${toolPath("vat", locale, basePath)}?amount=${Math.round(res.recommendedDayRate)}&vatRatePct=${locale === "es" ? 21 : 23}`, `🧾 ${pick(locale, "Add VAT to your day rate →", "Adicionar IVA à tarifa diária →", "Añadir IVA a tu tarifa diaria →")}`),
      shareSummary: `${fme(res.minimumHourlyRate)}/h (${fm(res.recommendedDayRate)}/d)`,
    };
  }

  if (toolId === "loan") {
    const amt = Number(params.amount) || 18000;
    const res = calculateLoan({
      amount: amt,
      aprPct: Number(params.aprPct) || 7.9,
      months: Number(params.months) || 60,
      extraMonthly: Number(params.extraMonthly) || 0,
    });
    return {
      kpiHtml:
        kpi(t.kpi_mo_pmt, fme(res.monthlyPayment), fm(res.totalRepayment), "primary") +
        kpi(t.kpi_tot_int, fm(res.totalInterest), `${res.interestCostPct}%`) +
        kpi(t.kpi_extra_save, fm(res.interestSaved), `-${res.monthsSaved}m`, "emerald"),
      chartSvg: colChart(res.yearlyBalance.map((r) => ({ lbl: yLbl(r.year), v: r.balance })), amt),
      tableHtml: "",
      csvRows: [[t.tbl_year, "Balance"], ...res.yearlyBalance.map((r) => [String(r.year), String(r.balance)])],
      nextLinksHtml: jLink(`${toolPath("compound", locale, basePath)}?monthlyContribution=${Math.round(res.monthlyPayment)}&years=10`, `📈 ${pick(locale, "Invest this monthly payment instead →", "E se investisse esta prestação? →", "¿Y si invirtieras esta cuota? →")}`),
      shareSummary: `${fme(res.monthlyPayment)}/m`,
    };
  }

  if (toolId === "rent-vs-buy") {
    const res = calculateRentVsBuy({
      homePrice: Number(params.homePrice) || 300000,
      downPaymentPct: Number(params.downPaymentPct) || 20,
      mortgageRatePct: Number(params.mortgageRatePct) || 3.8,
      monthlyRent: Number(params.monthlyRent) || 1250,
      horizonYears: Number(params.horizonYears) || 10,
      homeAppreciationPct: Number(params.homeAppreciationPct) || 3,
      etfReturnPct: Number(params.etfReturnPct) || 7,
    });
    const sample = sampleRows(res.yearlyComparison, 6);
    const maxW = Math.max(1, ...sample.flatMap((s) => [s.buyerNetWorth, s.renterNetWorth]));
    const winLabel = res.winner === "buy" ? t.kpi_buy_home : t.kpi_rent_inv;

    return {
      kpiHtml:
        kpi(t.kpi_winner, winLabel, `+${fm(res.advantageAmount)}`, "primary") +
        kpi(t.kpi_buyer_nw, fm(res.buyerNetWorth), `${fm(res.buyerMonthlyOutflow)}/m`, "emerald") +
        kpi(t.kpi_renter_nw, fm(res.renterNetWorth), `5%: ${fm(res.breakEvenRent)}/m`),
      chartSvg:
        colChart(sample.map((r) => ({ lbl: yLbl(r.year), v: r.buyerNetWorth, v2: r.renterNetWorth })), maxW) +
        `<div class="chart-legend"><span><strong style="color:#0b1f3a">■</strong> ${t.kpi_buyer_nw}</span><span><strong style="color:#047857">■</strong> ${t.kpi_renter_nw}</span></div>`,
      tableHtml: "",
      csvRows: [[t.tbl_year, t.kpi_buyer_nw, t.kpi_renter_nw], ...res.yearlyComparison.map((r) => [String(r.year), String(r.buyerNetWorth), String(r.renterNetWorth)])],
      nextLinksHtml: jLink(`${toolPath("mortgage", locale, basePath)}?propertyPrice=${Number(params.homePrice) || 300000}&downPaymentPct=${Number(params.downPaymentPct) || 20}`, `🏠 ${pick(locale, "Inspect Full Mortgage Schedule →", "Ver Tabela de Amortização →", "Ver Cuadro de Amortización →")}`),
      shareSummary: `${winLabel} (+${fm(res.advantageAmount)})`,
    };
  }

  const res = calculateVatAndMargin({
    amount: Number(params.amount) || 1000,
    vatRatePct: Number(params.vatRatePct) || 23,
    mode: params.mode === "remove" ? "remove" : "add",
    unitCost: Number(params.unitCost) || 0,
  });
  const tot = Math.max(1, res.grossAmount);
  const cW = Math.min(600, ((Number(params.unitCost) || 0) / tot) * 600);
  const pW = Math.min(600 - cW, (res.grossProfit / tot) * 600);
  return {
    kpiHtml:
      kpi(t.kpi_gross_vat, fme(res.grossAmount), `VAT/IVA: ${fme(res.vatAmount)}`, "primary") +
      kpi(t.kpi_net_vat, fme(res.netAmount), t.net_word) +
      kpi(t.kpi_margin, `${res.grossMarginPct}%`, `${fme(res.grossProfit)} · Markup ${res.markupPct}%`, "emerald"),
    chartSvg: stackedBar([[cW, "#64748b"], [pW, "#047857"], [Math.max(0, 600 - cW - pW), "#d97706"]], 24),
    tableHtml: "",
    csvRows: [["Net", "VAT", "Gross", "MarginPct"], [String(res.netAmount), String(res.vatAmount), String(res.grossAmount), String(res.grossMarginPct)]],
    nextLinksHtml: jLink(toolPath("freelance", locale, basePath), `⚡ ${pick(locale, "Calculate Freelance Hourly Rate →", "Calcular Tarifa Hora Freelancer →", "Calcular Tarifa Hora Autónomo →")}`),
    shareSummary: `${fme(res.netAmount)} + ${fme(res.vatAmount)} = ${fme(res.grossAmount)}`,
  };
}
