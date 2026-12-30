import type { Locale, SiteMonetizationConfig, ToolCategory } from "../config/monetization.js";
import { buildInstantAiStrategy } from "../core/ai-insights.js";
import {
  calculateCompoundInterest,
  calculateFire,
  calculateFreelanceRate,
  calculateLoan,
  calculateMortgage,
  calculateNetSalary,
  calculateRentVsBuy,
  calculateVatAndMargin,
  COUNTRY_TAX_MODELS,
  type CountryCode,
} from "../core/finance.js";
import { formatMoney, formatMoneyExact, localePrefix, UI_TEXT } from "../core/i18n.js";
import type { EditorialGuide } from "../data/guides.js";
import type { PseoScenario } from "../data/pseo.js";
import { getToolById } from "../data/tools.js";
import { escapeHtml, renderAdSlot } from "./layout.js";

function renderPartnerCard(
  toolId: ToolCategory,
  locale: Locale,
  cfg: SiteMonetizationConfig
): string {
  const offer = cfg.affiliates.find((a) => a.categories.includes(toolId)) ?? cfg.affiliates[0];
  if (!offer) return "";
  return `
  <div class="partner-box">
    <div class="partner-badge">${escapeHtml(offer.badge[locale])}</div>
    <h3>${escapeHtml(offer.title[locale])}</h3>
    <p>${escapeHtml(offer.description[locale])}</p>
    <a href="${escapeHtml(offer.url)}" rel="sponsored noopener noreferrer" class="btn btn-primary btn-sm" style="width:100%">
      ${escapeHtml(offer.cta[locale])}
    </a>
  </div>`;
}

function renderInitialResultsHtml(
  toolId: ToolCategory,
  params: Record<string, number | string>,
  locale: Locale
): { kpiHtml: string; tableHtml: string; chartSvg: string } {
  if (toolId === "salary") {
    const res = calculateNetSalary({
      country: String(params.country || "US") as CountryCode,
      grossAnnual: Number(params.grossAnnual) || 85000,
      paymentsPerYear: Number(params.paymentsPerYear) === 14 ? 14 : 12,
      pensionPct: Number(params.pensionPct) || 0,
    });
    const takeW = Math.max(5, Math.min(95, res.takeHomePct));
    const taxW = Math.max(2, res.grossAnnual > 0 ? (res.incomeTax / res.grossAnnual) * 100 : 0);
    const socW = Math.max(0, 100 - takeW - taxW);
    return {
      kpiHtml: `
        <div class="kpi primary"><div class="kpi-label">Net Monthly (${res.paymentsPerYear}×)</div><div class="kpi-value">${formatMoneyExact(res.netMonthly, res.symbol, locale)}</div><div class="kpi-sub">${res.takeHomePct}% take-home</div></div>
        <div class="kpi emerald"><div class="kpi-label">Net Annual</div><div class="kpi-value">${formatMoney(res.netAnnual, res.symbol, locale)}</div><div class="kpi-sub">from ${formatMoney(res.grossAnnual, res.symbol, locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Income Tax</div><div class="kpi-value">${formatMoney(res.incomeTax, res.symbol, locale)}</div><div class="kpi-sub">Marginal: ${res.marginalRatePct}%</div></div>
        <div class="kpi"><div class="kpi-label">Social Security</div><div class="kpi-value">${formatMoney(res.socialSecurity, res.symbol, locale)}</div><div class="kpi-sub">Effective total: ${res.effectiveTaxRatePct}%</div></div>
      `,
      chartSvg: `
        <svg viewBox="0 0 600 42" width="100%" height="42" role="img" aria-label="Salary breakdown bar">
          <rect x="0" y="6" width="${(takeW * 6).toFixed(1)}" height="28" rx="6" fill="#047857"></rect>
          <rect x="${(takeW * 6).toFixed(1)}" y="6" width="${(taxW * 6).toFixed(1)}" height="28" fill="#0b1f3a"></rect>
          <rect x="${((takeW + taxW) * 6).toFixed(1)}" y="6" width="${(socW * 6).toFixed(1)}" height="28" rx="4" fill="#d97706"></rect>
        </svg>
        <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:0.75rem;color:#475569;margin-top:6px">
          <span><strong style="color:#047857">■</strong> Net Pay (${res.takeHomePct}%)</span>
          <span><strong style="color:#0b1f3a">■</strong> Income Tax (${formatMoney(res.incomeTax, res.symbol, locale)})</span>
          <span><strong style="color:#d97706">■</strong> Social Security (${formatMoney(res.socialSecurity, res.symbol, locale)})</span>
        </div>
      `,
      tableHtml: `
        <table class="data-table">
          <thead><tr><th>Component</th><th>Annual</th><th>Per Payment (${res.paymentsPerYear}×)</th><th>% of Gross</th></tr></thead>
          <tbody>
            <tr><td>Gross Salary</td><td>${formatMoneyExact(res.grossAnnual, res.symbol, locale)}</td><td>${formatMoneyExact(res.grossAnnual / res.paymentsPerYear, res.symbol, locale)}</td><td>100.0%</td></tr>
            <tr><td>Pre-Tax Pension</td><td>-${formatMoneyExact(res.pensionContribution, res.symbol, locale)}</td><td>-${formatMoneyExact(res.pensionContribution / res.paymentsPerYear, res.symbol, locale)}</td><td>${res.grossAnnual > 0 ? ((res.pensionContribution / res.grossAnnual) * 100).toFixed(1) : "0.0"}%</td></tr>
            <tr><td>Income Tax</td><td>-${formatMoneyExact(res.incomeTax, res.symbol, locale)}</td><td>-${formatMoneyExact(res.incomeTax / res.paymentsPerYear, res.symbol, locale)}</td><td>${res.grossAnnual > 0 ? ((res.incomeTax / res.grossAnnual) * 100).toFixed(1) : "0.0"}%</td></tr>
            <tr><td>Social Security</td><td>-${formatMoneyExact(res.socialSecurity, res.symbol, locale)}</td><td>-${formatMoneyExact(res.socialSecurity / res.paymentsPerYear, res.symbol, locale)}</td><td>${res.grossAnnual > 0 ? ((res.socialSecurity / res.grossAnnual) * 100).toFixed(1) : "0.0"}%</td></tr>
            <tr><td><strong>Net Take-Home</strong></td><td><strong>${formatMoneyExact(res.netAnnual, res.symbol, locale)}</strong></td><td><strong>${formatMoneyExact(res.netMonthly, res.symbol, locale)}</strong></td><td><strong>${res.takeHomePct}%</strong></td></tr>
          </tbody>
        </table>`,
    };
  }

  if (toolId === "mortgage") {
    const res = calculateMortgage({
      propertyPrice: Number(params.propertyPrice) || 300000,
      downPaymentPct: Number(params.downPaymentPct) || 20,
      annualInterestPct: Number(params.annualInterestPct) || 3.8,
      termYears: Number(params.termYears) || 30,
      extraMonthlyPayment: Number(params.extraMonthlyPayment) || 150,
    });
    const sampleYears = res.yearlySchedule.filter(
      (_, i, arr) => i === 0 || (i + 1) % 5 === 0 || i === arr.length - 1
    );
    const maxBal = Math.max(1, res.loanAmount);
    const bars = sampleYears
      .map((row, idx) => {
        const w = Math.max(16, Math.floor(540 / sampleYears.length) - 8);
        const x = 30 + idx * (540 / sampleYears.length);
        const h = Math.max(4, Math.round((row.remainingBalance / maxBal) * 110));
        return `<rect x="${x.toFixed(1)}" y="${120 - h}" width="${w}" height="${h}" rx="4" fill="#0b1f3a"></rect><text x="${(x + w / 2).toFixed(1)}" y="136" text-anchor="middle" font-size="10" fill="#64748b">Y${row.year}</text>`;
      })
      .join("");
    return {
      kpiHtml: `
        <div class="kpi primary"><div class="kpi-label">Monthly Payment</div><div class="kpi-value">${formatMoneyExact(res.monthlyPayment, "€", locale)}</div><div class="kpi-sub">Loan: ${formatMoney(res.loanAmount, "€", locale)} (${res.ltvPct}% LTV)</div></div>
        <div class="kpi"><div class="kpi-label">Total Interest</div><div class="kpi-value">${formatMoney(res.totalInterest, "€", locale)}</div><div class="kpi-sub">Total paid: ${formatMoney(res.totalPaid, "€", locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Stress Test (+2%)</div><div class="kpi-value">${formatMoneyExact(res.stressPlus2PctMonthly, "€", locale)}</div><div class="kpi-sub">+1%: ${formatMoneyExact(res.stressPlus1PctMonthly, "€", locale)}/mo</div></div>
        <div class="kpi emerald"><div class="kpi-label">Extra Payment Savings</div><div class="kpi-value">${formatMoney(res.interestSavedWithExtra, "€", locale)}</div><div class="kpi-sub">${res.monthsSavedWithExtra} months shaved off</div></div>
      `,
      chartSvg: `<svg viewBox="0 0 600 145" width="100%" height="145" role="img" aria-label="Mortgage remaining balance curve">${bars}</svg>`,
      tableHtml: `
        <table class="data-table">
          <thead><tr><th>Year</th><th>Principal Paid</th><th>Interest Paid</th><th>Remaining Balance</th></tr></thead>
          <tbody>${sampleYears.map((r) => `<tr><td>Year ${r.year}</td><td>${formatMoney(r.principalPaid, "€", locale)}</td><td>${formatMoney(r.interestPaid, "€", locale)}</td><td>${formatMoney(r.remainingBalance, "€", locale)}</td></tr>`).join("")}</tbody>
        </table>`,
    };
  }

  if (toolId === "compound") {
    const res = calculateCompoundInterest({
      initialAmount: Number(params.initialAmount) || 5000,
      monthlyContribution: Number(params.monthlyContribution) || 500,
      annualReturnPct: Number(params.annualReturnPct) || 7.5,
      years: Number(params.years) || 20,
      inflationPct: Number(params.inflationPct) ?? 2.5,
      capitalGainsTaxPct: Number(params.capitalGainsTaxPct) || 20,
    });
    const sampleYears = res.yearlySchedule.filter(
      (_, i, arr) => i === 0 || (i + 1) % Math.max(1, Math.ceil(arr.length / 8)) === 0 || i === arr.length - 1
    );
    const maxVal = Math.max(1, res.finalBalance);
    const bars = sampleYears
      .map((row, idx) => {
        const w = Math.max(18, Math.floor(540 / sampleYears.length) - 8);
        const x = 30 + idx * (540 / sampleYears.length);
        const totH = Math.max(6, Math.round((row.nominalBalance / maxVal) * 112));
        const contH = Math.max(3, Math.round((row.contributed / maxVal) * 112));
        const intH = Math.max(0, totH - contH);
        return `
          <rect x="${x.toFixed(1)}" y="${120 - totH}" width="${w}" height="${intH}" rx="3" fill="#047857"></rect>
          <rect x="${x.toFixed(1)}" y="${120 - contH}" width="${w}" height="${contH}" rx="2" fill="#0b1f3a"></rect>
          <text x="${(x + w / 2).toFixed(1)}" y="136" text-anchor="middle" font-size="10" fill="#64748b">Y${row.year}</text>`;
      })
      .join("");
    return {
      kpiHtml: `
        <div class="kpi primary"><div class="kpi-label">Future Value</div><div class="kpi-value">${formatMoney(res.finalBalance, "€", locale)}</div><div class="kpi-sub">${res.interestSharePct}% from interest</div></div>
        <div class="kpi emerald"><div class="kpi-label">Compound Interest</div><div class="kpi-value">+${formatMoney(res.totalInterestEarned, "€", locale)}</div><div class="kpi-sub">Contributed: ${formatMoney(res.totalContributed, "€", locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Real Value (Inflation)</div><div class="kpi-value">${formatMoney(res.inflationAdjustedBalance, "€", locale)}</div><div class="kpi-sub">Today's purchasing power</div></div>
        <div class="kpi"><div class="kpi-label">After Cap-Gains Tax</div><div class="kpi-value">${formatMoney(res.afterTaxBalance, "€", locale)}</div><div class="kpi-sub">Net liquid value</div></div>
      `,
      chartSvg: `<svg viewBox="0 0 600 145" width="100%" height="145" role="img" aria-label="Compound wealth growth">${bars}</svg>`,
      tableHtml: `
        <table class="data-table">
          <thead><tr><th>Year</th><th>Total Contributed</th><th>Interest Earned</th><th>Nominal Balance</th><th>Real Value</th></tr></thead>
          <tbody>${sampleYears.map((r) => `<tr><td>Year ${r.year}</td><td>${formatMoney(r.contributed, "€", locale)}</td><td>+${formatMoney(r.interestEarned, "€", locale)}</td><td><strong>${formatMoney(r.nominalBalance, "€", locale)}</strong></td><td>${formatMoney(r.realBalance, "€", locale)}</td></tr>`).join("")}</tbody>
        </table>`,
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
    return {
      kpiHtml: `
        <div class="kpi primary"><div class="kpi-label">FIRE Number</div><div class="kpi-value">${formatMoney(res.fireNumber, "€", locale)}</div><div class="kpi-sub">${res.progressPct}% funded today</div></div>
        <div class="kpi emerald"><div class="kpi-label">Years to FIRE</div><div class="kpi-value">${res.yearsToFire} yrs</div><div class="kpi-sub">10Y passive: ${formatMoney(res.projectedMonthlyPassiveIncomeIn10Y, "€", locale)}/mo</div></div>
        <div class="kpi"><div class="kpi-label">Lean FIRE (80%)</div><div class="kpi-value">${formatMoney(res.leanFireNumber, "€", locale)}</div><div class="kpi-sub">Essential lifestyle</div></div>
        <div class="kpi"><div class="kpi-label">Fat FIRE (150%)</div><div class="kpi-value">${formatMoney(res.fatFireNumber, "€", locale)}</div><div class="kpi-sub">Abundant lifestyle</div></div>
      `,
      chartSvg: `<svg viewBox="0 0 600 38" width="100%" height="38"><rect x="0" y="8" width="600" height="22" rx="11" fill="#e2e8f0"></rect><rect x="0" y="8" width="${Math.max(12, res.progressPct * 6).toFixed(1)}" height="22" rx="11" fill="#047857"></rect></svg>`,
      tableHtml: "",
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
    return {
      kpiHtml: `
        <div class="kpi primary"><div class="kpi-label">Minimum Hourly Rate</div><div class="kpi-value">${formatMoneyExact(res.minimumHourlyRate, "€", locale)}/h</div><div class="kpi-sub">${res.billableHoursPerYear} billable hrs/yr</div></div>
        <div class="kpi emerald"><div class="kpi-label">Recommended Day Rate</div><div class="kpi-value">${formatMoney(res.recommendedDayRate, "€", locale)}/day</div><div class="kpi-sub">7.5h billable day</div></div>
        <div class="kpi"><div class="kpi-label">Monthly Gross Billing</div><div class="kpi-value">${formatMoney(res.requiredMonthlyRevenue, "€", locale)}</div><div class="kpi-sub">Excl. VAT/IVA</div></div>
        <div class="kpi"><div class="kpi-label">Annual Tax Reserve</div><div class="kpi-value">${formatMoney(res.estimatedAnnualTax, "€", locale)}</div><div class="kpi-sub">Annual gross: ${formatMoney(res.requiredGrossAnnual, "€", locale)}</div></div>
      `,
      chartSvg: "",
      tableHtml: "",
    };
  }

  if (toolId === "loan") {
    const res = calculateLoan({
      amount: Number(params.amount) || 18000,
      aprPct: Number(params.aprPct) || 7.9,
      months: Number(params.months) || 60,
      extraMonthly: Number(params.extraMonthly) || 100,
    });
    return {
      kpiHtml: `
        <div class="kpi primary"><div class="kpi-label">Monthly Installment</div><div class="kpi-value">${formatMoneyExact(res.monthlyPayment, "€", locale)}</div><div class="kpi-sub">Total paid: ${formatMoney(res.totalRepayment, "€", locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Total Interest</div><div class="kpi-value">${formatMoney(res.totalInterest, "€", locale)}</div><div class="kpi-sub">${res.interestCostPct}% of principal</div></div>
        <div class="kpi emerald"><div class="kpi-label">Interest Saved (Extra)</div><div class="kpi-value">${formatMoney(res.interestSaved, "€", locale)}</div><div class="kpi-sub">${res.monthsSaved} months faster</div></div>
      `,
      chartSvg: "",
      tableHtml: "",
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
    return {
      kpiHtml: `
        <div class="kpi primary"><div class="kpi-label">Winner</div><div class="kpi-value">${res.winner === "buy" ? "Buy Home" : "Rent + Invest"}</div><div class="kpi-sub">Ahead by ${formatMoney(res.advantageAmount, "€", locale)}</div></div>
        <div class="kpi emerald"><div class="kpi-label">Buyer Net Worth</div><div class="kpi-value">${formatMoney(res.buyerNetWorth, "€", locale)}</div><div class="kpi-sub">Outflow: ${formatMoney(res.buyerMonthlyOutflow, "€", locale)}/mo</div></div>
        <div class="kpi"><div class="kpi-label">Renter ETF Net Worth</div><div class="kpi-value">${formatMoney(res.renterNetWorth, "€", locale)}</div><div class="kpi-sub">5% rule rent: ${formatMoney(res.breakEvenRent, "€", locale)}/mo</div></div>
      `,
      chartSvg: "",
      tableHtml: "",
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
    kpiHtml: `
      <div class="kpi primary"><div class="kpi-label">Gross (Incl. VAT)</div><div class="kpi-value">${formatMoneyExact(res.grossAmount, "€", locale)}</div><div class="kpi-sub">VAT: ${formatMoneyExact(res.vatAmount, "€", locale)}</div></div>
      <div class="kpi"><div class="kpi-label">Net (Excl. VAT)</div><div class="kpi-value">${formatMoneyExact(res.netAmount, "€", locale)}</div><div class="kpi-sub">Base revenue</div></div>
      <div class="kpi emerald"><div class="kpi-label">Net Gross Margin</div><div class="kpi-value">${res.grossMarginPct}%</div><div class="kpi-sub">Profit: ${formatMoneyExact(res.grossProfit, "€", locale)} · Markup ${res.markupPct}%</div></div>
    `,
    chartSvg: "",
    tableHtml: "",
  };
}

function renderInputControls(
  toolId: ToolCategory,
  params: Record<string, number | string>,
  locale: Locale
): string {
  if (toolId === "salary") {
    const curCountry = String(params.country || "US");
    const countryOpts = Object.values(COUNTRY_TAX_MODELS)
      .map(
        (c) =>
          `<option value="${c.code}" ${c.code === curCountry ? "selected" : ""}>${escapeHtml(c.names[locale])} (${c.currency})</option>`
      )
      .join("");
    return `
      <div class="field"><label for="f-country">Country / Tax System</label><select id="f-country" name="country">${countryOpts}</select></div>
      <div class="field"><label for="f-gross">Gross Annual Salary</label><input id="f-gross" name="grossAnnual" type="number" step="500" min="0" value="${Number(params.grossAnnual) || 85000}" /></div>
      <div class="field"><label for="f-pay">Payments / Year</label><select id="f-pay" name="paymentsPerYear"><option value="12" ${Number(params.paymentsPerYear) !== 14 ? "selected" : ""}>12 Months</option><option value="14" ${Number(params.paymentsPerYear) === 14 ? "selected" : ""}>14 Months (PT / ES)</option></select></div>
      <div class="field"><label for="f-pension">Pre-Tax Pension (%)</label><input id="f-pension" name="pensionPct" type="number" step="0.5" min="0" max="40" value="${Number(params.pensionPct) || 0}" /></div>
    `;
  }
  if (toolId === "mortgage") {
    return `
      <div class="field"><label for="f-price">Property Price (€)</label><input id="f-price" name="propertyPrice" type="number" step="5000" min="10000" value="${Number(params.propertyPrice) || 300000}" /></div>
      <div class="field"><label for="f-dp">Down Payment (%)</label><input id="f-dp" name="downPaymentPct" type="number" step="1" min="0" max="85" value="${Number(params.downPaymentPct) || 20}" /></div>
      <div class="field"><label for="f-rate">Annual Interest Rate (%)</label><input id="f-rate" name="annualInterestPct" type="number" step="0.1" min="0" max="20" value="${Number(params.annualInterestPct) || 3.8}" /></div>
      <div class="field"><label for="f-term">Loan Term (Years)</label><input id="f-term" name="termYears" type="number" step="1" min="5" max="40" value="${Number(params.termYears) || 30}" /></div>
      <div class="field"><label for="f-extra">Extra Monthly Repayment (€)</label><input id="f-extra" name="extraMonthlyPayment" type="number" step="25" min="0" value="${Number(params.extraMonthlyPayment) || 150}" /></div>
    `;
  }
  if (toolId === "compound") {
    return `
      <div class="field"><label for="f-init">Initial Deposit (€)</label><input id="f-init" name="initialAmount" type="number" step="500" min="0" value="${Number(params.initialAmount) || 5000}" /></div>
      <div class="field"><label for="f-mo">Monthly Contribution (€)</label><input id="f-mo" name="monthlyContribution" type="number" step="50" min="0" value="${Number(params.monthlyContribution) || 500}" /></div>
      <div class="field"><label for="f-ret">Expected Annual Return (%)</label><input id="f-ret" name="annualReturnPct" type="number" step="0.25" min="0" max="30" value="${Number(params.annualReturnPct) || 7.5}" /></div>
      <div class="field"><label for="f-yrs">Horizon (Years)</label><input id="f-yrs" name="years" type="number" step="1" min="1" max="50" value="${Number(params.years) || 20}" /></div>
      <div class="field"><label for="f-inf">Inflation Rate (%)</label><input id="f-inf" name="inflationPct" type="number" step="0.1" min="0" max="15" value="${Number(params.inflationPct) ?? 2.5}" /></div>
      <div class="field"><label for="f-cgt">Capital Gains Tax (%)</label><input id="f-cgt" name="capitalGainsTaxPct" type="number" step="1" min="0" max="45" value="${Number(params.capitalGainsTaxPct) || 20}" /></div>
    `;
  }
  if (toolId === "fire") {
    return `
      <div class="field"><label for="f-exp">Target Monthly Expenses (€)</label><input id="f-exp" name="monthlyExpenses" type="number" step="100" min="300" value="${Number(params.monthlyExpenses) || 2200}" /></div>
      <div class="field"><label for="f-cur">Current Invested Portfolio (€)</label><input id="f-cur" name="currentPortfolio" type="number" step="1000" min="0" value="${Number(params.currentPortfolio) || 25000}" /></div>
      <div class="field"><label for="f-inv">Monthly Investment (€)</label><input id="f-inv" name="monthlyInvestment" type="number" step="50" min="0" value="${Number(params.monthlyInvestment) || 1000}" /></div>
      <div class="field"><label for="f-rr">Real Annual Return (%)</label><input id="f-rr" name="realReturnPct" type="number" step="0.25" min="1" max="15" value="${Number(params.realReturnPct) || 5.5}" /></div>
      <div class="field"><label for="f-swr">Safe Withdrawal Rate (%)</label><input id="f-swr" name="safeWithdrawalRatePct" type="number" step="0.1" min="2.5" max="6" value="${Number(params.safeWithdrawalRatePct) || 4}" /></div>
    `;
  }
  if (toolId === "freelance") {
    return `
      <div class="field"><label for="f-net">Target Net Annual Income (€)</label><input id="f-net" name="targetNetAnnual" type="number" step="2000" min="5000" value="${Number(params.targetNetAnnual) || 48000}" /></div>
      <div class="field"><label for="f-cost">Monthly Business Costs (€)</label><input id="f-cost" name="monthlyBusinessCosts" type="number" step="50" min="0" value="${Number(params.monthlyBusinessCosts) || 400}" /></div>
      <div class="field"><label for="f-tax">Effective Tax & Social (%)</label><input id="f-tax" name="effectiveTaxPct" type="number" step="1" min="0" max="60" value="${Number(params.effectiveTaxPct) || 30}" /></div>
      <div class="field"><label for="f-hrs">Billable Hours / Week</label><input id="f-hrs" name="billableHoursPerWeek" type="number" step="1" min="5" max="55" value="${Number(params.billableHoursPerWeek) || 28}" /></div>
      <div class="field"><label for="f-wks">Working Weeks / Year</label><input id="f-wks" name="workingWeeksPerYear" type="number" step="1" min="20" max="52" value="${Number(params.workingWeeksPerYear) || 44}" /></div>
    `;
  }
  if (toolId === "loan") {
    return `
      <div class="field"><label for="f-amt">Loan Amount (€)</label><input id="f-amt" name="amount" type="number" step="500" min="500" value="${Number(params.amount) || 18000}" /></div>
      <div class="field"><label for="f-apr">Annual APR / TAEG (%)</label><input id="f-apr" name="aprPct" type="number" step="0.2" min="0" max="35" value="${Number(params.aprPct) || 7.9}" /></div>
      <div class="field"><label for="f-mos">Term (Months)</label><input id="f-mos" name="months" type="number" step="6" min="6" max="144" value="${Number(params.months) || 60}" /></div>
      <div class="field"><label for="f-ext">Extra Monthly Payment (€)</label><input id="f-ext" name="extraMonthly" type="number" step="25" min="0" value="${Number(params.extraMonthly) || 100}" /></div>
    `;
  }
  if (toolId === "rent-vs-buy") {
    return `
      <div class="field"><label for="f-hp">Home Price (€)</label><input id="f-hp" name="homePrice" type="number" step="10000" min="50000" value="${Number(params.homePrice) || 300000}" /></div>
      <div class="field"><label for="f-rdp">Down Payment (%)</label><input id="f-rdp" name="downPaymentPct" type="number" step="5" min="5" max="70" value="${Number(params.downPaymentPct) || 20}" /></div>
      <div class="field"><label for="f-rmr">Mortgage Rate (%)</label><input id="f-rmr" name="mortgageRatePct" type="number" step="0.1" min="0.5" max="12" value="${Number(params.mortgageRatePct) || 3.8}" /></div>
      <div class="field"><label for="f-rent">Comparable Monthly Rent (€)</label><input id="f-rent" name="monthlyRent" type="number" step="50" min="200" value="${Number(params.monthlyRent) || 1250}" /></div>
      <div class="field"><label for="f-hz">Horizon (Years)</label><input id="f-hz" name="horizonYears" type="number" step="1" min="2" max="30" value="${Number(params.horizonYears) || 10}" /></div>
      <div class="field"><label for="f-etf">ETF Return (% / yr)</label><input id="f-etf" name="etfReturnPct" type="number" step="0.5" min="1" max="15" value="${Number(params.etfReturnPct) || 7}" /></div>
    `;
  }
  return `
    <div class="field"><label for="f-vamt">Amount (€)</label><input id="f-vamt" name="amount" type="number" step="50" min="0" value="${Number(params.amount) || 1000}" /></div>
    <div class="field"><label for="f-vrate">VAT / IVA Rate (%)</label><input id="f-vrate" name="vatRatePct" type="number" step="0.5" min="0" max="35" value="${Number(params.vatRatePct) || 23}" /></div>
    <div class="field"><label for="f-vmode">Mode</label><select id="f-vmode" name="mode"><option value="add" ${params.mode !== "remove" ? "selected" : ""}>Add VAT (Net → Gross)</option><option value="remove" ${params.mode === "remove" ? "selected" : ""}>Remove VAT (Gross → Net)</option></select></div>
    <div class="field"><label for="f-vcost">Internal Unit Cost (€)</label><input id="f-vcost" name="unitCost" type="number" step="25" min="0" value="${Number(params.unitCost) || 450}" /></div>
  `;
}

export function renderCalculatorPageBody(args: {
  toolId: ToolCategory;
  locale: Locale;
  h1: string;
  intro: string;
  params: Record<string, number | string>;
  faqs: Array<{ q: string; a: string }>;
  relatedScenarios: PseoScenario[];
  relatedGuides: EditorialGuide[];
  cfg: SiteMonetizationConfig;
}): string {
  const t = UI_TEXT[args.locale];
  const tool = getToolById(args.toolId);
  const base = args.cfg.basePath;
  const homeUrl = `${localePrefix(args.locale, base)}/`;
  const hubUrl = `${localePrefix(args.locale, base)}/${tool.slugs[args.locale]}/`;

  const initial = renderInitialResultsHtml(args.toolId, args.params, args.locale);
  const ai = buildInstantAiStrategy(args.toolId, args.params, args.locale);

  return `
  <div class="container">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <a href="${homeUrl}">NumeraAI</a> <span>/</span>
      <a href="${hubUrl}">${escapeHtml(tool.names[args.locale])}</a>
    </nav>

    <div class="page-grid">
      <div class="main-col">
        <h1 class="page-h1">${escapeHtml(args.h1)}</h1>
        <p class="page-intro">${escapeHtml(args.intro)}</p>

        <!-- Interactive Hydrated Calculator Card -->
        <section class="card" data-calculator="${args.toolId}" data-locale="${args.locale}">
          <form class="calc-grid" data-calc-form="1">
            ${renderInputControls(args.toolId, args.params, args.locale)}
          </form>

          <div class="kpi-grid" data-calc-kpis="1">
            ${initial.kpiHtml}
          </div>

          <div class="action-bar no-print">
            <button type="button" class="btn btn-outline btn-sm" data-export-csv="1">⬇ ${escapeHtml(t.export_csv)}</button>
            <button type="button" class="btn btn-outline btn-sm" data-print-pdf="1">🖨 ${escapeHtml(t.print_pdf)}</button>
            <button type="button" class="btn btn-outline btn-sm" data-copy-scenario="1">🔗 ${escapeHtml(t.copy_link)}</button>
          </div>

          ${
            initial.chartSvg
              ? `<div class="chart-wrap"><div class="chart-title"><span>Visual Projection</span></div><div data-calc-chart="1">${initial.chartSvg}</div></div>`
              : `<div class="chart-wrap" style="display:none"><div data-calc-chart="1"></div></div>`
          }

          ${
            initial.tableHtml
              ? `<div class="table-wrap" data-calc-table="1">${initial.tableHtml}</div>`
              : `<div class="table-wrap" style="display:none" data-calc-table="1"></div>`
          }

          <!-- AI Financial Strategy Optimizer -->
          <div class="ai-box" data-ai-box="1">
            <div class="ai-header">
              <span class="ai-badge">✨ ${escapeHtml(t.ai_title)}</span>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="ai-score" data-ai-score="1">Score: ${ai.score}/100</span>
                <button type="button" class="btn btn-primary btn-sm no-print" data-run-ai="1">${escapeHtml(t.ai_btn)}</button>
              </div>
            </div>
            <p class="ai-headline" data-ai-headline="1">${escapeHtml(ai.headline)}</p>
            <ul class="ai-bullets" data-ai-bullets="1">
              ${ai.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
            </ul>
            <div class="ai-foot">
              <span data-ai-source="1">${
                args.locale === "pt"
                  ? "Motor: Otimizador Quantitativo Local (100% Privado · Sem API Externa)"
                  : args.locale === "es"
                    ? "Motor: Optimizador Cuantitativo Local (100% Privado · Sin API Externa)"
                    : "Engine: Built-In Quantitative Optimizer (100% Private · Zero External APIs)"
              }</span>
              <span>${escapeHtml(ai.disclaimer)}</span>
            </div>
          </div>
        </section>

        ${renderAdSlot("mid", args.locale, args.cfg)}

        <!-- Related Programmatic Scenarios (Deep Internal SEO Graph) -->
        ${
          args.relatedScenarios.length > 0
            ? `<section class="card" style="margin-top:20px">
                <h2 class="section-title" style="font-size:1.15rem;margin-bottom:8px">${escapeHtml(t.related_scenarios)}</h2>
                <div class="pill-list">
                  ${args.relatedScenarios
                    .slice(0, 14)
                    .map(
                      (sc) =>
                        `<a class="pill-link" href="${base}${sc.path}/">${escapeHtml(sc.h1.replace(/\(2026\)/g, "").trim())}</a>`
                    )
                    .join("")}
                </div>
              </section>`
            : ""
        }

        <!-- FAQ Section (Rich Snippet FAQPage Schema) -->
        ${
          args.faqs.length > 0
            ? `<section style="margin-top:24px">
                <h2 class="section-title">${escapeHtml(t.faq_heading)}</h2>
                <div class="faq-list">
                  ${args.faqs
                    .map(
                      (f) =>
                        `<details class="faq-item" open><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`
                    )
                    .join("")}
                </div>
              </section>`
            : ""
        }
      </div>

      <!-- Sticky High-Viewability Monetization Sidebar -->
      <aside class="sidebar">
        ${renderPartnerCard(args.toolId, args.locale, args.cfg)}
        ${renderAdSlot("sidebar", args.locale, args.cfg)}
        ${
          args.relatedGuides.length > 0
            ? `<div class="card">
                <h3 style="margin:0 0 10px;font-size:0.95rem;color:var(--navy)">${escapeHtml(t.related_guides)}</h3>
                <ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px;font-size:0.83rem">
                  ${args.relatedGuides
                    .slice(0, 5)
                    .map(
                      (g) =>
                        `<li><a href="${localePrefix(g.locale, base)}/guides/${g.slug}/" style="font-weight:700;color:var(--navy)">${escapeHtml(g.title)}</a></li>`
                    )
                    .join("")}
                </ul>
              </div>`
            : ""
        }
      </aside>
    </div>
  </div>`;
}
