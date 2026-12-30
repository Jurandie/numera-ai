import type { Locale, ToolCategory } from "../config/monetization.js";
import { buildInstantAiStrategy, type AiActionPlan } from "../core/ai-insights.js";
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
} from "../core/finance.js";
import { formatMoney, formatMoneyExact } from "../core/i18n.js";

interface RuntimeConfig {
  locale: Locale;
  basePath: string;
  adsenseClientId?: string;
  ga4MeasurementId?: string;
  aiApiEndpoint?: string;
  stripeProMonthlyUrl?: string;
  stripeProAnnualUrl?: string;
}

declare global {
  interface Window {
    __NUMERA_CFG__?: RuntimeConfig;
    adsbygoogle?: unknown[];
  }
}

const CONSENT_KEY = "numera_gdpr_consent_v1";
const PRO_KEY = "numera_pro_adfree_v1";

function esc(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------------------------------------------------------------------
// 1. GDPR Cookie Consent & Dynamic AdSense / GA4 Loader
// ---------------------------------------------------------------------
function initMonetizationAndConsent(): void {
  const cfg = window.__NUMERA_CFG__ ?? { locale: "en", basePath: "" };
  const banner = document.getElementById("gdpr-banner");
  const isPro = localStorage.getItem(PRO_KEY) === "1";

  if (isPro) {
    document.body.classList.add("pro-ad-free");
  }

  const loadAdScripts = (personalized: boolean) => {
    if (document.body.classList.contains("pro-ad-free")) return;
    if (cfg.adsenseClientId && !document.getElementById("adsense-script")) {
      const s = document.createElement("script");
      s.id = "adsense-script";
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsenseClientId)}`;
      if (!personalized) {
        s.setAttribute("data-npa", "1");
      }
      document.head.appendChild(s);
      document.querySelectorAll("ins.adsbygoogle").forEach(() => {
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {
          // ignore duplicate push
        }
      });
    }
    if (personalized && cfg.ga4MeasurementId && !document.getElementById("ga4-script")) {
      const ga = document.createElement("script");
      ga.id = "ga4-script";
      ga.async = true;
      ga.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4MeasurementId)}`;
      document.head.appendChild(ga);
    }
  };

  const savedConsent = localStorage.getItem(CONSENT_KEY);
  if (!savedConsent && banner) {
    banner.classList.add("show");
  } else if (savedConsent === "accepted") {
    loadAdScripts(true);
  } else if (savedConsent === "essential") {
    loadAdScripts(false);
  }

  document.querySelectorAll("[data-consent]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = (btn as HTMLElement).dataset.consent || "essential";
      localStorage.setItem(CONSENT_KEY, val);
      banner?.classList.remove("show");
      loadAdScripts(val === "accepted");
    });
  });

  document.querySelectorAll("[data-open-consent]").forEach((btn) => {
    btn.addEventListener("click", () => {
      banner?.classList.add("show");
    });
  });

  // Pro Modal handlers
  const modal = document.getElementById("pro-modal");
  document.querySelectorAll("[data-open-pro]").forEach((b) =>
    b.addEventListener("click", () => modal?.classList.add("open"))
  );
  document.querySelectorAll("[data-close-pro]").forEach((b) =>
    b.addEventListener("click", () => modal?.classList.remove("open"))
  );
  modal?.addEventListener("click", (ev) => {
    if (ev.target === modal) modal.classList.remove("open");
  });

  document.querySelectorAll("[data-toggle-pro-preview]").forEach((btn) => {
    const syncLabel = () => {
      const active = document.body.classList.contains("pro-ad-free");
      btn.textContent = active ? "Disable Ad-Free Preview" : "Preview Ad-Free Mode Locally";
    };
    syncLabel();
    btn.addEventListener("click", () => {
      const next = !document.body.classList.contains("pro-ad-free");
      document.body.classList.toggle("pro-ad-free", next);
      localStorage.setItem(PRO_KEY, next ? "1" : "0");
      syncLabel();
      modal?.classList.remove("open");
    });
  });

  // If Stripe links are not configured yet, clicking Pro CTA activates local preview
  document.querySelectorAll("[data-pro-checkout]").forEach((link) => {
    link.addEventListener("click", (ev) => {
      const href = (link as HTMLAnchorElement).getAttribute("href");
      if (!href || href === "#activate-pro") {
        ev.preventDefault();
        document.body.classList.add("pro-ad-free");
        localStorage.setItem(PRO_KEY, "1");
        modal?.classList.remove("open");
      }
    });
  });
}

// ---------------------------------------------------------------------
// 2. Live Calculator Hydration + Charts + CSV + AI Optimizer
// ---------------------------------------------------------------------
function readFormParams(form: HTMLFormElement): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  const fd = new FormData(form);
  fd.forEach((val, key) => {
    const str = String(val);
    const num = Number(str);
    out[key] = str !== "" && !Number.isNaN(num) && key !== "country" && key !== "mode" ? num : str;
  });
  return out;
}

function hydrateCalculator(section: HTMLElement): void {
  const toolId = section.dataset.calculator as ToolCategory;
  const locale = (section.dataset.locale as Locale) || "en";
  const form = section.querySelector<HTMLFormElement>("[data-calc-form]");
  const kpiWrap = section.querySelector<HTMLElement>("[data-calc-kpis]");
  const chartWrap = section.querySelector<HTMLElement>("[data-calc-chart]");
  const tableWrap = section.querySelector<HTMLElement>("[data-calc-table]");
  const aiHeadline = section.querySelector<HTMLElement>("[data-ai-headline]");
  const aiScore = section.querySelector<HTMLElement>("[data-ai-score]");
  const aiBullets = section.querySelector<HTMLElement>("[data-ai-bullets]");
  const aiSource = section.querySelector<HTMLElement>("[data-ai-source]");
  if (!form || !kpiWrap) return;

  // Apply URL query parameters if shared scenario link was opened
  const urlParams = new URLSearchParams(window.location.search);
  urlParams.forEach((value, key) => {
    const el = form.elements.namedItem(key) as HTMLInputElement | HTMLSelectElement | null;
    if (el) el.value = value;
  });

  let latestCsvRows: string[][] = [];

  const renderAi = (plan: AiActionPlan) => {
    if (aiHeadline) aiHeadline.textContent = plan.headline;
    if (aiScore) aiScore.textContent = `Score: ${plan.score}/100`;
    if (aiBullets) {
      aiBullets.innerHTML = plan.bullets.map((b) => `<li>${esc(b)}</li>`).join("");
    }
    if (aiSource) {
      aiSource.textContent =
        plan.source === "gemini-4"
          ? "Engine: Live Gemini 4 Hydrogen (Edge Worker)"
          : "Engine: Instant Algorithmic + Gemini 4 Ready";
    }
  };

  const recalc = () => {
    const p = readFormParams(form);
    latestCsvRows = [];

    if (toolId === "salary") {
      const res = calculateNetSalary({
        country: String(p.country || "US") as CountryCode,
        grossAnnual: Number(p.grossAnnual) || 0,
        paymentsPerYear: Number(p.paymentsPerYear) === 14 ? 14 : 12,
        pensionPct: Number(p.pensionPct) || 0,
      });
      kpiWrap.innerHTML = `
        <div class="kpi primary"><div class="kpi-label">Net Monthly (${res.paymentsPerYear}×)</div><div class="kpi-value">${formatMoneyExact(res.netMonthly, res.symbol, locale)}</div><div class="kpi-sub">${res.takeHomePct}% take-home</div></div>
        <div class="kpi emerald"><div class="kpi-label">Net Annual</div><div class="kpi-value">${formatMoney(res.netAnnual, res.symbol, locale)}</div><div class="kpi-sub">from ${formatMoney(res.grossAnnual, res.symbol, locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Income Tax</div><div class="kpi-value">${formatMoney(res.incomeTax, res.symbol, locale)}</div><div class="kpi-sub">Marginal: ${res.marginalRatePct}%</div></div>
        <div class="kpi"><div class="kpi-label">Social Security</div><div class="kpi-value">${formatMoney(res.socialSecurity, res.symbol, locale)}</div><div class="kpi-sub">Effective total: ${res.effectiveTaxRatePct}%</div></div>
      `;
      const takeW = Math.max(4, Math.min(95, res.takeHomePct));
      const taxW = Math.max(1, res.grossAnnual > 0 ? (res.incomeTax / res.grossAnnual) * 100 : 0);
      const socW = Math.max(0, 100 - takeW - taxW);
      if (chartWrap) {
        chartWrap.parentElement!.style.display = "block";
        chartWrap.innerHTML = `
          <svg viewBox="0 0 600 42" width="100%" height="42"><rect x="0" y="6" width="${(takeW * 6).toFixed(1)}" height="28" rx="6" fill="#047857"></rect><rect x="${(takeW * 6).toFixed(1)}" y="6" width="${(taxW * 6).toFixed(1)}" height="28" fill="#0b1f3a"></rect><rect x="${((takeW + taxW) * 6).toFixed(1)}" y="6" width="${(socW * 6).toFixed(1)}" height="28" rx="4" fill="#d97706"></rect></svg>
          <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:0.75rem;color:#475569;margin-top:6px">
            <span><strong style="color:#047857">■</strong> Net (${res.takeHomePct}%)</span>
            <span><strong style="color:#0b1f3a">■</strong> Tax (${formatMoney(res.incomeTax, res.symbol, locale)})</span>
            <span><strong style="color:#d97706">■</strong> Social (${formatMoney(res.socialSecurity, res.symbol, locale)})</span>
          </div>`;
      }
      if (tableWrap) {
        tableWrap.style.display = "block";
        const pct = (v: number) =>
          res.grossAnnual > 0 ? `${((v / res.grossAnnual) * 100).toFixed(1)}%` : "0.0%";
        tableWrap.innerHTML = `
          <table class="data-table"><thead><tr><th>Component</th><th>Annual</th><th>Per Payment (${res.paymentsPerYear}×)</th><th>% of Gross</th></tr></thead>
          <tbody>
            <tr><td>Gross Salary</td><td>${formatMoneyExact(res.grossAnnual, res.symbol, locale)}</td><td>${formatMoneyExact(res.grossAnnual / res.paymentsPerYear, res.symbol, locale)}</td><td>100.0%</td></tr>
            <tr><td>Pre-Tax Pension</td><td>-${formatMoneyExact(res.pensionContribution, res.symbol, locale)}</td><td>-${formatMoneyExact(res.pensionContribution / res.paymentsPerYear, res.symbol, locale)}</td><td>${pct(res.pensionContribution)}</td></tr>
            <tr><td>Income Tax</td><td>-${formatMoneyExact(res.incomeTax, res.symbol, locale)}</td><td>-${formatMoneyExact(res.incomeTax / res.paymentsPerYear, res.symbol, locale)}</td><td>${pct(res.incomeTax)}</td></tr>
            <tr><td>Social Security</td><td>-${formatMoneyExact(res.socialSecurity, res.symbol, locale)}</td><td>-${formatMoneyExact(res.socialSecurity / res.paymentsPerYear, res.symbol, locale)}</td><td>${pct(res.socialSecurity)}</td></tr>
            <tr><td><strong>Net Take-Home</strong></td><td><strong>${formatMoneyExact(res.netAnnual, res.symbol, locale)}</strong></td><td><strong>${formatMoneyExact(res.netMonthly, res.symbol, locale)}</strong></td><td><strong>${res.takeHomePct}%</strong></td></tr>
          </tbody></table>`;
      }
      latestCsvRows = [
        ["Component", "Annual", "Monthly"],
        ["Gross", String(res.grossAnnual), String((res.grossAnnual / res.paymentsPerYear).toFixed(2))],
        ["Income Tax", String(res.incomeTax), String((res.incomeTax / res.paymentsPerYear).toFixed(2))],
        ["Social Security", String(res.socialSecurity), String((res.socialSecurity / res.paymentsPerYear).toFixed(2))],
        ["Net Take-Home", String(res.netAnnual), String(res.netMonthly)],
      ];
    } else if (toolId === "mortgage") {
      const res = calculateMortgage({
        propertyPrice: Number(p.propertyPrice) || 300000,
        downPaymentPct: Number(p.downPaymentPct) || 20,
        annualInterestPct: Number(p.annualInterestPct) || 3.8,
        termYears: Number(p.termYears) || 30,
        extraMonthlyPayment: Number(p.extraMonthlyPayment) || 0,
      });
      kpiWrap.innerHTML = `
        <div class="kpi primary"><div class="kpi-label">Monthly Payment</div><div class="kpi-value">${formatMoneyExact(res.monthlyPayment, "€", locale)}</div><div class="kpi-sub">Loan: ${formatMoney(res.loanAmount, "€", locale)} (${res.ltvPct}% LTV)</div></div>
        <div class="kpi"><div class="kpi-label">Total Interest</div><div class="kpi-value">${formatMoney(res.totalInterest, "€", locale)}</div><div class="kpi-sub">Total paid: ${formatMoney(res.totalPaid, "€", locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Stress Test (+2%)</div><div class="kpi-value">${formatMoneyExact(res.stressPlus2PctMonthly, "€", locale)}</div><div class="kpi-sub">+1%: ${formatMoneyExact(res.stressPlus1PctMonthly, "€", locale)}/mo</div></div>
        <div class="kpi emerald"><div class="kpi-label">Extra Payment Savings</div><div class="kpi-value">${formatMoney(res.interestSavedWithExtra, "€", locale)}</div><div class="kpi-sub">${res.monthsSavedWithExtra} months shaved off</div></div>
      `;
      const sample = res.yearlySchedule.filter(
        (_, i, a) => i === 0 || (i + 1) % 5 === 0 || i === a.length - 1
      );
      if (chartWrap) {
        const maxBal = Math.max(1, res.loanAmount);
        chartWrap.parentElement!.style.display = "block";
        chartWrap.innerHTML = `<svg viewBox="0 0 600 145" width="100%" height="145">${sample
          .map((row, idx) => {
            const w = Math.max(16, Math.floor(540 / sample.length) - 8);
            const x = 30 + idx * (540 / sample.length);
            const h = Math.max(4, Math.round((row.remainingBalance / maxBal) * 110));
            return `<rect x="${x.toFixed(1)}" y="${120 - h}" width="${w}" height="${h}" rx="4" fill="#0b1f3a"></rect><text x="${(x + w / 2).toFixed(1)}" y="136" text-anchor="middle" font-size="10" fill="#64748b">Y${row.year}</text>`;
          })
          .join("")}</svg>`;
      }
      if (tableWrap) {
        tableWrap.style.display = "block";
        tableWrap.innerHTML = `<table class="data-table"><thead><tr><th>Year</th><th>Principal Paid</th><th>Interest Paid</th><th>Remaining Balance</th></tr></thead><tbody>${sample
          .map(
            (r) =>
              `<tr><td>Year ${r.year}</td><td>${formatMoney(r.principalPaid, "€", locale)}</td><td>${formatMoney(r.interestPaid, "€", locale)}</td><td>${formatMoney(r.remainingBalance, "€", locale)}</td></tr>`
          )
          .join("")}</tbody></table>`;
      }
      latestCsvRows = [
        ["Year", "PrincipalPaid", "InterestPaid", "RemainingBalance"],
        ...res.yearlySchedule.map((r) => [
          String(r.year),
          String(r.principalPaid),
          String(r.interestPaid),
          String(r.remainingBalance),
        ]),
      ];
    } else if (toolId === "compound") {
      const res = calculateCompoundInterest({
        initialAmount: Number(p.initialAmount) || 0,
        monthlyContribution: Number(p.monthlyContribution) || 0,
        annualReturnPct: Number(p.annualReturnPct) || 7.5,
        years: Number(p.years) || 20,
        inflationPct: Number(p.inflationPct) ?? 2.5,
        capitalGainsTaxPct: Number(p.capitalGainsTaxPct) || 0,
      });
      kpiWrap.innerHTML = `
        <div class="kpi primary"><div class="kpi-label">Future Value</div><div class="kpi-value">${formatMoney(res.finalBalance, "€", locale)}</div><div class="kpi-sub">${res.interestSharePct}% from interest</div></div>
        <div class="kpi emerald"><div class="kpi-label">Compound Interest</div><div class="kpi-value">+${formatMoney(res.totalInterestEarned, "€", locale)}</div><div class="kpi-sub">Contributed: ${formatMoney(res.totalContributed, "€", locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Real Value (Inflation)</div><div class="kpi-value">${formatMoney(res.inflationAdjustedBalance, "€", locale)}</div><div class="kpi-sub">Today's purchasing power</div></div>
        <div class="kpi"><div class="kpi-label">After Cap-Gains Tax</div><div class="kpi-value">${formatMoney(res.afterTaxBalance, "€", locale)}</div><div class="kpi-sub">Net liquid value</div></div>
      `;
      const sample = res.yearlySchedule.filter(
        (_, i, a) => i === 0 || (i + 1) % Math.max(1, Math.ceil(a.length / 8)) === 0 || i === a.length - 1
      );
      if (chartWrap) {
        const maxVal = Math.max(1, res.finalBalance);
        chartWrap.parentElement!.style.display = "block";
        chartWrap.innerHTML = `<svg viewBox="0 0 600 145" width="100%" height="145">${sample
          .map((row, idx) => {
            const w = Math.max(18, Math.floor(540 / sample.length) - 8);
            const x = 30 + idx * (540 / sample.length);
            const totH = Math.max(6, Math.round((row.nominalBalance / maxVal) * 112));
            const contH = Math.max(3, Math.round((row.contributed / maxVal) * 112));
            return `<rect x="${x.toFixed(1)}" y="${120 - totH}" width="${w}" height="${Math.max(0, totH - contH)}" rx="3" fill="#047857"></rect><rect x="${x.toFixed(1)}" y="${120 - contH}" width="${w}" height="${contH}" rx="2" fill="#0b1f3a"></rect><text x="${(x + w / 2).toFixed(1)}" y="136" text-anchor="middle" font-size="10" fill="#64748b">Y${row.year}</text>`;
          })
          .join("")}</svg>`;
      }
      if (tableWrap) {
        tableWrap.style.display = "block";
        tableWrap.innerHTML = `<table class="data-table"><thead><tr><th>Year</th><th>Contributed</th><th>Interest</th><th>Nominal</th><th>Real Value</th></tr></thead><tbody>${sample
          .map(
            (r) =>
              `<tr><td>Year ${r.year}</td><td>${formatMoney(r.contributed, "€", locale)}</td><td>+${formatMoney(r.interestEarned, "€", locale)}</td><td><strong>${formatMoney(r.nominalBalance, "€", locale)}</strong></td><td>${formatMoney(r.realBalance, "€", locale)}</td></tr>`
          )
          .join("")}</tbody></table>`;
      }
      latestCsvRows = [
        ["Year", "Contributed", "InterestEarned", "NominalBalance", "RealBalance"],
        ...res.yearlySchedule.map((r) => [
          String(r.year),
          String(r.contributed),
          String(r.interestEarned),
          String(r.nominalBalance),
          String(r.realBalance),
        ]),
      ];
    } else if (toolId === "fire") {
      const res = calculateFire({
        monthlyExpenses: Number(p.monthlyExpenses) || 2200,
        currentPortfolio: Number(p.currentPortfolio) || 0,
        monthlyInvestment: Number(p.monthlyInvestment) || 0,
        realReturnPct: Number(p.realReturnPct) || 5.5,
        safeWithdrawalRatePct: Number(p.safeWithdrawalRatePct) || 4,
      });
      kpiWrap.innerHTML = `
        <div class="kpi primary"><div class="kpi-label">FIRE Number</div><div class="kpi-value">${formatMoney(res.fireNumber, "€", locale)}</div><div class="kpi-sub">${res.progressPct}% funded today</div></div>
        <div class="kpi emerald"><div class="kpi-label">Years to FIRE</div><div class="kpi-value">${res.yearsToFire} yrs</div><div class="kpi-sub">10Y passive: ${formatMoney(res.projectedMonthlyPassiveIncomeIn10Y, "€", locale)}/mo</div></div>
        <div class="kpi"><div class="kpi-label">Lean FIRE</div><div class="kpi-value">${formatMoney(res.leanFireNumber, "€", locale)}</div><div class="kpi-sub">80% expenses</div></div>
        <div class="kpi"><div class="kpi-label">Fat FIRE</div><div class="kpi-value">${formatMoney(res.fatFireNumber, "€", locale)}</div><div class="kpi-sub">150% expenses</div></div>
      `;
      latestCsvRows = [
        ["Metric", "Value"],
        ["FIRE Number", String(res.fireNumber)],
        ["Years to FIRE", String(res.yearsToFire)],
        ["Lean FIRE", String(res.leanFireNumber)],
        ["Fat FIRE", String(res.fatFireNumber)],
      ];
    } else if (toolId === "freelance") {
      const res = calculateFreelanceRate({
        targetNetAnnual: Number(p.targetNetAnnual) || 48000,
        monthlyBusinessCosts: Number(p.monthlyBusinessCosts) || 0,
        effectiveTaxPct: Number(p.effectiveTaxPct) || 30,
        billableHoursPerWeek: Number(p.billableHoursPerWeek) || 28,
        workingWeeksPerYear: Number(p.workingWeeksPerYear) || 44,
      });
      kpiWrap.innerHTML = `
        <div class="kpi primary"><div class="kpi-label">Minimum Hourly Rate</div><div class="kpi-value">${formatMoneyExact(res.minimumHourlyRate, "€", locale)}/h</div><div class="kpi-sub">${res.billableHoursPerYear} billable hrs/yr</div></div>
        <div class="kpi emerald"><div class="kpi-label">Recommended Day Rate</div><div class="kpi-value">${formatMoney(res.recommendedDayRate, "€", locale)}/day</div><div class="kpi-sub">7.5h billable day</div></div>
        <div class="kpi"><div class="kpi-label">Monthly Gross Billing</div><div class="kpi-value">${formatMoney(res.requiredMonthlyRevenue, "€", locale)}</div><div class="kpi-sub">Excl. VAT/IVA</div></div>
        <div class="kpi"><div class="kpi-label">Annual Tax Reserve</div><div class="kpi-value">${formatMoney(res.estimatedAnnualTax, "€", locale)}</div><div class="kpi-sub">Annual gross: ${formatMoney(res.requiredGrossAnnual, "€", locale)}</div></div>
      `;
      latestCsvRows = [
        ["Metric", "Value"],
        ["MinimumHourlyRate", String(res.minimumHourlyRate)],
        ["RecommendedDayRate", String(res.recommendedDayRate)],
        ["MonthlyGrossBilling", String(res.requiredMonthlyRevenue)],
        ["AnnualGrossBilling", String(res.requiredGrossAnnual)],
      ];
    } else if (toolId === "loan") {
      const res = calculateLoan({
        amount: Number(p.amount) || 18000,
        aprPct: Number(p.aprPct) || 7.9,
        months: Number(p.months) || 60,
        extraMonthly: Number(p.extraMonthly) || 0,
      });
      kpiWrap.innerHTML = `
        <div class="kpi primary"><div class="kpi-label">Monthly Installment</div><div class="kpi-value">${formatMoneyExact(res.monthlyPayment, "€", locale)}</div><div class="kpi-sub">Total paid: ${formatMoney(res.totalRepayment, "€", locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Total Interest</div><div class="kpi-value">${formatMoney(res.totalInterest, "€", locale)}</div><div class="kpi-sub">${res.interestCostPct}% of principal</div></div>
        <div class="kpi emerald"><div class="kpi-label">Interest Saved (Extra)</div><div class="kpi-value">${formatMoney(res.interestSaved, "€", locale)}</div><div class="kpi-sub">${res.monthsSaved} months faster</div></div>
      `;
    } else if (toolId === "rent-vs-buy") {
      const res = calculateRentVsBuy({
        homePrice: Number(p.homePrice) || 300000,
        downPaymentPct: Number(p.downPaymentPct) || 20,
        mortgageRatePct: Number(p.mortgageRatePct) || 3.8,
        monthlyRent: Number(p.monthlyRent) || 1250,
        horizonYears: Number(p.horizonYears) || 10,
        homeAppreciationPct: 3,
        etfReturnPct: Number(p.etfReturnPct) || 7,
      });
      kpiWrap.innerHTML = `
        <div class="kpi primary"><div class="kpi-label">Winner</div><div class="kpi-value">${res.winner === "buy" ? "Buy Home" : "Rent + Invest"}</div><div class="kpi-sub">Ahead by ${formatMoney(res.advantageAmount, "€", locale)}</div></div>
        <div class="kpi emerald"><div class="kpi-label">Buyer Net Worth</div><div class="kpi-value">${formatMoney(res.buyerNetWorth, "€", locale)}</div><div class="kpi-sub">Outflow: ${formatMoney(res.buyerMonthlyOutflow, "€", locale)}/mo</div></div>
        <div class="kpi"><div class="kpi-label">Renter ETF Net Worth</div><div class="kpi-value">${formatMoney(res.renterNetWorth, "€", locale)}</div><div class="kpi-sub">5% rule rent: ${formatMoney(res.breakEvenRent, "€", locale)}/mo</div></div>
      `;
    } else {
      const res = calculateVatAndMargin({
        amount: Number(p.amount) || 1000,
        vatRatePct: Number(p.vatRatePct) || 23,
        mode: p.mode === "remove" ? "remove" : "add",
        unitCost: Number(p.unitCost) || 0,
      });
      kpiWrap.innerHTML = `
        <div class="kpi primary"><div class="kpi-label">Gross (Incl. VAT)</div><div class="kpi-value">${formatMoneyExact(res.grossAmount, "€", locale)}</div><div class="kpi-sub">VAT: ${formatMoneyExact(res.vatAmount, "€", locale)}</div></div>
        <div class="kpi"><div class="kpi-label">Net (Excl. VAT)</div><div class="kpi-value">${formatMoneyExact(res.netAmount, "€", locale)}</div><div class="kpi-sub">Base revenue</div></div>
        <div class="kpi emerald"><div class="kpi-label">Net Gross Margin</div><div class="kpi-value">${res.grossMarginPct}%</div><div class="kpi-sub">Profit: ${formatMoneyExact(res.grossProfit, "€", locale)} · Markup ${res.markupPct}%</div></div>
      `;
    }

    renderAi(buildInstantAiStrategy(toolId, p, locale));
  };

  form.addEventListener("input", recalc);
  form.addEventListener("change", recalc);
  if (window.location.search.length > 1) recalc();

  // Live AI button (calls Cloudflare Gemini 4 Edge Worker if configured, else refreshes algorithmic insights)
  section.querySelector("[data-run-ai]")?.addEventListener("click", async () => {
    const p = readFormParams(form);
    const endpoint = window.__NUMERA_CFG__?.aiApiEndpoint;
    if (endpoint) {
      if (aiSource) aiSource.textContent = "Querying Gemini 4 Edge Worker...";
      try {
        const resp = await fetch(`${endpoint.replace(/\/+$/, "")}/api/ai/optimize`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: toolId, locale, params: p }),
        });
        if (resp.ok) {
          const plan = (await resp.json()) as AiActionPlan;
          renderAi(plan);
          return;
        }
      } catch {
        // graceful fallback to instant algorithmic strategy
      }
    }
    renderAi(buildInstantAiStrategy(toolId, p, locale));
  });

  // Export CSV
  section.querySelector("[data-export-csv]")?.addEventListener("click", () => {
    if (latestCsvRows.length === 0) recalc();
    const rows =
      latestCsvRows.length > 0
        ? latestCsvRows
        : [
            ["Parameter", "Value"],
            ...Object.entries(readFormParams(form)).map(([k, v]) => [k, String(v)]),
          ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `numera-ai-${toolId}.csv`;
    a.click();
  });

  // Print / Save PDF
  section.querySelector("[data-print-pdf]")?.addEventListener("click", () => {
    window.print();
  });

  // Copy Shareable Scenario Link
  section.querySelector("[data-copy-scenario]")?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(readFormParams(form))) {
      qs.set(k, String(v));
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}?${qs.toString()}`;
    await navigator.clipboard.writeText(shareUrl);
    const orig = btn.textContent;
    btn.textContent = "✓ Copied!";
    setTimeout(() => {
      btn.textContent = orig;
    }, 1800);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMonetizationAndConsent();
  document.querySelectorAll<HTMLElement>("[data-calculator]").forEach(hydrateCalculator);
});
