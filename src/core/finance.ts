export type CountryCode =
  | "US"
  | "UK"
  | "DE"
  | "PT"
  | "ES"
  | "FR"
  | "IE"
  | "NL"
  | "CA"
  | "BR"
  | "AU"
  | "CH"
  | "IT"
  | "BE";

export interface TaxBracket {
  upTo: number;
  rate: number;
}

export interface CountryTaxModel {
  code: CountryCode;
  currency: "USD" | "GBP" | "EUR" | "CAD" | "BRL" | "AUD" | "CHF";
  symbol: string;
  eurRate: number; // Approximate EUR per 1 unit of local currency for cross-country offer comparison
  names: { en: string; pt: string; es: string };
  defaultGross: number;
  defaultPaymentsPerYear: 12 | 14;
  standardDeduction: number;
  incomeBrackets: TaxBracket[];
  socialRate: number;
  socialCap: number;
  extraSocialRateOverCap?: number;
}

export const COUNTRY_TAX_MODELS: Record<CountryCode, CountryTaxModel> = {
  US: {
    code: "US",
    currency: "USD",
    symbol: "$",
    eurRate: 0.92,
    names: { en: "United States", pt: "Estados Unidos", es: "Estados Unidos" },
    defaultGross: 85000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 15000,
    incomeBrackets: [
      { upTo: 11925, rate: 0.1 },
      { upTo: 48475, rate: 0.12 },
      { upTo: 103350, rate: 0.22 },
      { upTo: 197300, rate: 0.24 },
      { upTo: 250525, rate: 0.32 },
      { upTo: 626350, rate: 0.35 },
      { upTo: Infinity, rate: 0.37 },
    ],
    socialRate: 0.0765,
    socialCap: 176100,
    extraSocialRateOverCap: 0.0145,
  },
  UK: {
    code: "UK",
    currency: "GBP",
    symbol: "£",
    eurRate: 1.18,
    names: { en: "United Kingdom", pt: "Reino Unido", es: "Reino Unido" },
    defaultGross: 55000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 12570,
    incomeBrackets: [
      { upTo: 37700, rate: 0.2 },
      { upTo: 112570, rate: 0.4 },
      { upTo: Infinity, rate: 0.45 },
    ],
    socialRate: 0.08,
    socialCap: 50270,
    extraSocialRateOverCap: 0.02,
  },
  CH: {
    code: "CH",
    currency: "CHF",
    symbol: "CHF ",
    eurRate: 1.06,
    names: { en: "Switzerland", pt: "Suíça", es: "Suiza" },
    defaultGross: 110000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 15000,
    incomeBrackets: [
      { upTo: 30000, rate: 0.06 },
      { upTo: 70000, rate: 0.13 },
      { upTo: 140000, rate: 0.21 },
      { upTo: 250000, rate: 0.28 },
      { upTo: Infinity, rate: 0.34 },
    ],
    socialRate: 0.115, // AHV/IV/EO + ALV + avg BVG employee pillar 2
    socialCap: 148200,
    extraSocialRateOverCap: 0.053,
  },
  AU: {
    code: "AU",
    currency: "AUD",
    symbol: "A$",
    eurRate: 0.61,
    names: { en: "Australia", pt: "Austrália", es: "Australia" },
    defaultGross: 105000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 18200,
    incomeBrackets: [
      { upTo: 26800, rate: 0.16 },
      { upTo: 116800, rate: 0.3 },
      { upTo: 171800, rate: 0.37 },
      { upTo: Infinity, rate: 0.45 },
    ],
    socialRate: 0.02, // Medicare Levy 2%
    socialCap: Infinity,
  },
  DE: {
    code: "DE",
    currency: "EUR",
    symbol: "€",
    eurRate: 1,
    names: { en: "Germany", pt: "Alemanha", es: "Alemania" },
    defaultGross: 65000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 12096,
    incomeBrackets: [
      { upTo: 5400, rate: 0.14 },
      { upTo: 54000, rate: 0.3 },
      { upTo: 265000, rate: 0.42 },
      { upTo: Infinity, rate: 0.45 },
    ],
    socialRate: 0.205,
    socialCap: 96600,
    extraSocialRateOverCap: 0,
  },
  PT: {
    code: "PT",
    currency: "EUR",
    symbol: "€",
    eurRate: 1,
    names: { en: "Portugal", pt: "Portugal", es: "Portugal" },
    defaultGross: 32000,
    defaultPaymentsPerYear: 14,
    standardDeduction: 4462,
    incomeBrackets: [
      { upTo: 8059, rate: 0.13 },
      { upTo: 12160, rate: 0.165 },
      { upTo: 17233, rate: 0.22 },
      { upTo: 22306, rate: 0.25 },
      { upTo: 28400, rate: 0.32 },
      { upTo: 41629, rate: 0.355 },
      { upTo: 44987, rate: 0.435 },
      { upTo: 83696, rate: 0.45 },
      { upTo: Infinity, rate: 0.48 },
    ],
    socialRate: 0.11,
    socialCap: Infinity,
  },
  ES: {
    code: "ES",
    currency: "EUR",
    symbol: "€",
    eurRate: 1,
    names: { en: "Spain", pt: "Espanha", es: "España" },
    defaultGross: 38000,
    defaultPaymentsPerYear: 14,
    standardDeduction: 5550,
    incomeBrackets: [
      { upTo: 12450, rate: 0.19 },
      { upTo: 20200, rate: 0.24 },
      { upTo: 35200, rate: 0.3 },
      { upTo: 60000, rate: 0.37 },
      { upTo: 300000, rate: 0.45 },
      { upTo: Infinity, rate: 0.47 },
    ],
    socialRate: 0.0647,
    socialCap: 58914,
    extraSocialRateOverCap: 0,
  },
  FR: {
    code: "FR",
    currency: "EUR",
    symbol: "€",
    eurRate: 1,
    names: { en: "France", pt: "França", es: "Francia" },
    defaultGross: 48000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 4800,
    incomeBrackets: [
      { upTo: 11497, rate: 0 },
      { upTo: 29315, rate: 0.11 },
      { upTo: 83823, rate: 0.3 },
      { upTo: 180294, rate: 0.41 },
      { upTo: Infinity, rate: 0.45 },
    ],
    socialRate: 0.22,
    socialCap: 190000,
    extraSocialRateOverCap: 0.097,
  },
  IT: {
    code: "IT",
    currency: "EUR",
    symbol: "€",
    eurRate: 1,
    names: { en: "Italy", pt: "Itália", es: "Italia" },
    defaultGross: 42000,
    defaultPaymentsPerYear: 14,
    standardDeduction: 1880,
    incomeBrackets: [
      { upTo: 28000, rate: 0.23 },
      { upTo: 50000, rate: 0.35 },
      { upTo: Infinity, rate: 0.43 },
    ],
    socialRate: 0.0919,
    socialCap: 119650,
    extraSocialRateOverCap: 0,
  },
  BE: {
    code: "BE",
    currency: "EUR",
    symbol: "€",
    eurRate: 1,
    names: { en: "Belgium", pt: "Bélgica", es: "Bélgica" },
    defaultGross: 55000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 10570,
    incomeBrackets: [
      { upTo: 15820, rate: 0.25 },
      { upTo: 27920, rate: 0.4 },
      { upTo: 48320, rate: 0.45 },
      { upTo: Infinity, rate: 0.5 },
    ],
    socialRate: 0.1307,
    socialCap: Infinity,
  },
  IE: {
    code: "IE",
    currency: "EUR",
    symbol: "€",
    eurRate: 1,
    names: { en: "Ireland", pt: "Irlanda", es: "Irlanda" },
    defaultGross: 60000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 20000,
    incomeBrackets: [
      { upTo: 24000, rate: 0.2 },
      { upTo: Infinity, rate: 0.4 },
    ],
    socialRate: 0.081,
    socialCap: Infinity,
  },
  NL: {
    code: "NL",
    currency: "EUR",
    symbol: "€",
    eurRate: 1,
    names: { en: "Netherlands", pt: "Países Baixos", es: "Países Bajos" },
    defaultGross: 60000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 8000,
    incomeBrackets: [
      { upTo: 38441, rate: 0.3582 },
      { upTo: 76817, rate: 0.3748 },
      { upTo: Infinity, rate: 0.495 },
    ],
    socialRate: 0,
    socialCap: Infinity,
  },
  CA: {
    code: "CA",
    currency: "CAD",
    symbol: "C$",
    eurRate: 0.67,
    names: { en: "Canada", pt: "Canadá", es: "Canadá" },
    defaultGross: 80000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 16129,
    incomeBrackets: [
      { upTo: 57375, rate: 0.2005 },
      { upTo: 114750, rate: 0.2965 },
      { upTo: 177882, rate: 0.3716 },
      { upTo: 253414, rate: 0.4116 },
      { upTo: Infinity, rate: 0.4616 },
    ],
    socialRate: 0.076,
    socialCap: 71300,
    extraSocialRateOverCap: 0,
  },
  BR: {
    code: "BR",
    currency: "BRL",
    symbol: "R$",
    eurRate: 0.16,
    names: { en: "Brazil", pt: "Brasil", es: "Brasil" },
    defaultGross: 96000,
    defaultPaymentsPerYear: 12,
    standardDeduction: 36000,
    incomeBrackets: [
      { upTo: 12000, rate: 0.075 },
      { upTo: 24000, rate: 0.15 },
      { upTo: 36000, rate: 0.225 },
      { upTo: Infinity, rate: 0.275 },
    ],
    socialRate: 0.11,
    socialCap: 97884,
    extraSocialRateOverCap: 0,
  },
};

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

// =====================================================================
// 1. NET SALARY & INCOME TAX CALCULATOR
// =====================================================================
export interface SalaryInput {
  country: CountryCode;
  grossAnnual: number;
  paymentsPerYear?: 12 | 14;
  pensionPct?: number;
}

export interface SalaryResult {
  country: CountryCode;
  currency: string;
  symbol: string;
  grossAnnual: number;
  pensionContribution: number;
  socialSecurity: number;
  incomeTax: number;
  totalTaxAndSocial: number;
  netAnnual: number;
  netMonthly: number;
  netMonthlyEur: number;
  paymentsPerYear: 12 | 14;
  effectiveTaxRatePct: number;
  marginalRatePct: number;
  takeHomePct: number;
}

export function calculateNetSalary(input: SalaryInput): SalaryResult {
  const model = COUNTRY_TAX_MODELS[input.country] ?? COUNTRY_TAX_MODELS.US;
  const gross = Math.max(0, Number(input.grossAnnual) || 0);
  const payments = input.paymentsPerYear ?? model.defaultPaymentsPerYear;
  const pensionPct = Math.max(0, Math.min(40, Number(input.pensionPct) || 0));
  const pensionContribution = round2(gross * (pensionPct / 100));

  const cappedBase = Math.min(gross, model.socialCap);
  const overCap = Math.max(0, gross - model.socialCap);
  const socialSecurity = round2(
    cappedBase * model.socialRate + overCap * (model.extraSocialRateOverCap ?? 0)
  );

  const deductibleSocial =
    input.country === "PT" || input.country === "US" || input.country === "UK" || input.country === "AU"
      ? 0
      : socialSecurity;
  const taxable = Math.max(0, gross - pensionContribution - deductibleSocial - model.standardDeduction);

  let incomeTax = 0;
  let prev = 0;
  let marginal = 0;

  for (const b of model.incomeBrackets) {
    if (taxable <= prev) break;
    const span = Math.min(taxable, b.upTo) - prev;
    if (span > 0) {
      incomeTax += span * b.rate;
      marginal = b.rate;
    }
    prev = b.upTo;
  }

  incomeTax = round2(incomeTax);
  const totalTaxAndSocial = round2(incomeTax + socialSecurity);
  const netAnnual = round2(Math.max(0, gross - pensionContribution - totalTaxAndSocial));
  const netMonthly = round2(netAnnual / payments);
  const netMonthlyEur = round2((netAnnual / 12) * model.eurRate);
  const effectiveTaxRatePct = gross > 0 ? round2((totalTaxAndSocial / gross) * 100) : 0;
  const takeHomePct = gross > 0 ? round2((netAnnual / gross) * 100) : 0;

  return {
    country: model.code,
    currency: model.currency,
    symbol: model.symbol,
    grossAnnual: round2(gross),
    pensionContribution,
    socialSecurity,
    incomeTax,
    totalTaxAndSocial,
    netAnnual,
    netMonthly,
    netMonthlyEur,
    paymentsPerYear: payments,
    effectiveTaxRatePct,
    marginalRatePct: round2(marginal * 100),
    takeHomePct,
  };
}

// =====================================================================
// 2. MORTGAGE & HOME LOAN SIMULATOR
// =====================================================================
export interface MortgageInput {
  propertyPrice: number;
  downPaymentPct: number;
  annualInterestPct: number;
  termYears: number;
  extraMonthlyPayment?: number;
}

export interface MortgageYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export interface MortgageResult {
  loanAmount: number;
  downPaymentAmount: number;
  ltvPct: number;
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  stressPlus1PctMonthly: number;
  stressPlus2PctMonthly: number;
  monthsSavedWithExtra: number;
  interestSavedWithExtra: number;
  yearlySchedule: MortgageYearRow[];
}

function calcPmt(principal: number, annualRatePct: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r <= 0) return principal / months;
  return (principal * (r * Math.pow(1 + r, months))) / (Math.pow(1 + r, months) - 1);
}

export function calculateMortgage(input: MortgageInput): MortgageResult {
  const price = Math.max(1000, Number(input.propertyPrice) || 250000);
  const dpPct = Math.max(0, Math.min(90, Number(input.downPaymentPct) || 0));
  const rate = Math.max(0, Math.min(25, Number(input.annualInterestPct) || 0));
  const years = Math.max(1, Math.min(45, Math.round(Number(input.termYears) || 30)));
  const extra = Math.max(0, Number(input.extraMonthlyPayment) || 0);

  const downPaymentAmount = round2(price * (dpPct / 100));
  const loanAmount = round2(price - downPaymentAmount);
  const ltvPct = round2(100 - dpPct);
  const totalMonths = years * 12;

  const monthlyPayment = round2(calcPmt(loanAmount, rate, totalMonths));
  const stressPlus1PctMonthly = round2(calcPmt(loanAmount, rate + 1, totalMonths));
  const stressPlus2PctMonthly = round2(calcPmt(loanAmount, rate + 2, totalMonths));

  const r = rate / 100 / 12;
  let bal = loanAmount;
  let baseInterest = 0;
  const yearlySchedule: MortgageYearRow[] = [];

  for (let y = 1; y <= years; y++) {
    let yrPrincipal = 0;
    let yrInterest = 0;
    for (let m = 0; m < 12; m++) {
      if (bal <= 0.01) break;
      const interest = bal * r;
      let principal = monthlyPayment - interest;
      if (principal > bal) principal = bal;
      bal = Math.max(0, bal - principal);
      yrPrincipal += principal;
      yrInterest += interest;
      baseInterest += interest;
    }
    yearlySchedule.push({
      year: y,
      principalPaid: round2(yrPrincipal),
      interestPaid: round2(yrInterest),
      remainingBalance: round2(bal),
    });
  }

  let monthsSavedWithExtra = 0;
  let interestSavedWithExtra = 0;
  if (extra > 0 && loanAmount > 0) {
    let eBal = loanAmount;
    let eInterest = 0;
    let eMonths = 0;
    while (eBal > 0.01 && eMonths < totalMonths) {
      const interest = eBal * r;
      let principal = monthlyPayment + extra - interest;
      if (principal > eBal) principal = eBal;
      eBal = Math.max(0, eBal - principal);
      eInterest += interest;
      eMonths++;
    }
    monthsSavedWithExtra = Math.max(0, totalMonths - eMonths);
    interestSavedWithExtra = round2(Math.max(0, baseInterest - eInterest));
  }

  const totalInterest = round2(baseInterest);
  const totalPaid = round2(loanAmount + totalInterest);

  return {
    loanAmount,
    downPaymentAmount,
    ltvPct,
    monthlyPayment,
    totalPaid,
    totalInterest,
    stressPlus1PctMonthly,
    stressPlus2PctMonthly,
    monthsSavedWithExtra,
    interestSavedWithExtra,
    yearlySchedule,
  };
}

// =====================================================================
// 3. COMPOUND INTEREST & WEALTH GROWTH
// =====================================================================
export interface CompoundInput {
  initialAmount: number;
  monthlyContribution: number;
  annualReturnPct: number;
  years: number;
  inflationPct?: number;
  capitalGainsTaxPct?: number;
}

export interface CompoundYearRow {
  year: number;
  contributed: number;
  interestEarned: number;
  nominalBalance: number;
  realBalance: number;
}

export interface CompoundResult {
  finalBalance: number;
  totalContributed: number;
  totalInterestEarned: number;
  inflationAdjustedBalance: number;
  afterTaxBalance: number;
  interestSharePct: number;
  yearlySchedule: CompoundYearRow[];
}

export function calculateCompoundInterest(input: CompoundInput): CompoundResult {
  const initial = Math.max(0, Number(input.initialAmount) || 0);
  const monthly = Math.max(0, Number(input.monthlyContribution) || 0);
  const annualReturn = Math.max(-20, Math.min(40, Number(input.annualReturnPct) || 0));
  const years = Math.max(1, Math.min(60, Math.round(Number(input.years) || 20)));
  const inflation = Math.max(0, Math.min(20, Number(input.inflationPct) ?? 2.5));
  const cgTax = Math.max(0, Math.min(50, Number(input.capitalGainsTaxPct) || 0));

  const rMonthly = annualReturn / 100 / 12;
  let balance = initial;
  let contributed = initial;
  const yearlySchedule: CompoundYearRow[] = [];

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + rMonthly) + monthly;
      contributed += monthly;
    }
    const realBalance = balance / Math.pow(1 + inflation / 100, y);
    yearlySchedule.push({
      year: y,
      contributed: round2(contributed),
      interestEarned: round2(Math.max(0, balance - contributed)),
      nominalBalance: round2(balance),
      realBalance: round2(realBalance),
    });
  }

  const finalBalance = round2(balance);
  const totalContributed = round2(contributed);
  const totalInterestEarned = round2(Math.max(0, finalBalance - totalContributed));
  const inflationAdjustedBalance = round2(finalBalance / Math.pow(1 + inflation / 100, years));
  const taxOwed = round2(totalInterestEarned * (cgTax / 100));
  const afterTaxBalance = round2(finalBalance - taxOwed);
  const interestSharePct =
    finalBalance > 0 ? round2((totalInterestEarned / finalBalance) * 100) : 0;

  return {
    finalBalance,
    totalContributed,
    totalInterestEarned,
    inflationAdjustedBalance,
    afterTaxBalance,
    interestSharePct,
    yearlySchedule,
  };
}

// =====================================================================
// 4. FIRE & EARLY RETIREMENT PLANNER (with yearly wealth trajectory)
// =====================================================================
export interface FireInput {
  monthlyExpenses: number;
  currentPortfolio: number;
  monthlyInvestment: number;
  realReturnPct: number;
  safeWithdrawalRatePct: number;
}

export interface FireResult {
  fireNumber: number;
  leanFireNumber: number;
  fatFireNumber: number;
  yearsToFire: number;
  progressPct: number;
  projectedMonthlyPassiveIncomeIn10Y: number;
  yearlyTrajectory: Array<{ year: number; balance: number; passiveMonthly: number }>;
}

export function calculateFire(input: FireInput): FireResult {
  const expensesYr = Math.max(100, Number(input.monthlyExpenses) || 2000) * 12;
  const current = Math.max(0, Number(input.currentPortfolio) || 0);
  const monthlyInv = Math.max(0, Number(input.monthlyInvestment) || 0);
  const realRet = Math.max(0.5, Math.min(20, Number(input.realReturnPct) || 5.5));
  const swr = Math.max(2, Math.min(8, Number(input.safeWithdrawalRatePct) || 4));

  const fireNumber = round2(expensesYr / (swr / 100));
  const leanFireNumber = round2(fireNumber * 0.8);
  const fatFireNumber = round2(fireNumber * 1.5);
  const progressPct = fireNumber > 0 ? round2(Math.min(100, (current / fireNumber) * 100)) : 0;

  const rMonthly = realRet / 100 / 12;
  let bal = current;
  let months = 0;
  while (bal < fireNumber && months < 12 * 70) {
    bal = bal * (1 + rMonthly) + monthlyInv;
    months++;
  }
  const yearsToFire = round2(months / 12);

  const horizon = Math.min(35, Math.max(12, Math.ceil(yearsToFire) + 2));
  const yearlyTrajectory: Array<{ year: number; balance: number; passiveMonthly: number }> = [];
  let tBal = current;
  let bal10 = current;
  for (let y = 1; y <= horizon; y++) {
    for (let m = 0; m < 12; m++) {
      tBal = tBal * (1 + rMonthly) + monthlyInv;
    }
    if (y === 10) bal10 = tBal;
    yearlyTrajectory.push({
      year: y,
      balance: round2(tBal),
      passiveMonthly: round2((tBal * (swr / 100)) / 12),
    });
  }
  const projectedMonthlyPassiveIncomeIn10Y = round2((bal10 * (swr / 100)) / 12);

  return {
    fireNumber,
    leanFireNumber,
    fatFireNumber,
    yearsToFire,
    progressPct,
    projectedMonthlyPassiveIncomeIn10Y,
    yearlyTrajectory,
  };
}

// =====================================================================
// 5. FREELANCE & HOURLY RATE CALCULATOR
// =====================================================================
export interface FreelanceInput {
  targetNetAnnual: number;
  monthlyBusinessCosts: number;
  effectiveTaxPct: number;
  billableHoursPerWeek: number;
  workingWeeksPerYear: number;
}

export interface FreelanceResult {
  requiredGrossAnnual: number;
  requiredMonthlyRevenue: number;
  billableHoursPerYear: number;
  minimumHourlyRate: number;
  recommendedDayRate: number;
  estimatedAnnualTax: number;
  annualBusinessCosts: number;
}

export function calculateFreelanceRate(input: FreelanceInput): FreelanceResult {
  const targetNet = Math.max(1000, Number(input.targetNetAnnual) || 45000);
  const annualBusinessCosts = round2(Math.max(0, Number(input.monthlyBusinessCosts) || 0) * 12);
  const taxPct = Math.max(0, Math.min(65, Number(input.effectiveTaxPct) || 30));
  const hrsWeek = Math.max(5, Math.min(60, Number(input.billableHoursPerWeek) || 28));
  const weeks = Math.max(10, Math.min(52, Number(input.workingWeeksPerYear) || 44));

  const preTaxProfitNeeded = targetNet / (1 - taxPct / 100);
  const requiredGrossAnnual = round2(preTaxProfitNeeded + annualBusinessCosts);
  const estimatedAnnualTax = round2(preTaxProfitNeeded - targetNet);
  const requiredMonthlyRevenue = round2(requiredGrossAnnual / 12);
  const billableHoursPerYear = Math.round(hrsWeek * weeks);
  const minimumHourlyRate = round2(requiredGrossAnnual / Math.max(1, billableHoursPerYear));
  const recommendedDayRate = round2(minimumHourlyRate * 7.5);

  return {
    requiredGrossAnnual,
    requiredMonthlyRevenue,
    billableHoursPerYear,
    minimumHourlyRate,
    recommendedDayRate,
    estimatedAnnualTax,
    annualBusinessCosts,
  };
}

// =====================================================================
// 6. PERSONAL / AUTO LOAN PAYOFF SIMULATOR
// =====================================================================
export interface LoanInput {
  amount: number;
  aprPct: number;
  months: number;
  extraMonthly?: number;
}

export interface LoanResult {
  monthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
  interestCostPct: number;
  monthsSaved: number;
  interestSaved: number;
  yearlyBalance: Array<{ year: number; balance: number }>;
}

export function calculateLoan(input: LoanInput): LoanResult {
  const amount = Math.max(100, Number(input.amount) || 15000);
  const apr = Math.max(0, Math.min(50, Number(input.aprPct) || 7.5));
  const months = Math.max(3, Math.min(180, Math.round(Number(input.months) || 60)));
  const extra = Math.max(0, Number(input.extraMonthly) || 0);

  const monthlyPayment = round2(calcPmt(amount, apr, months));
  const totalRepayment = round2(monthlyPayment * months);
  const totalInterest = round2(Math.max(0, totalRepayment - amount));
  const interestCostPct = round2((totalInterest / amount) * 100);

  const r = apr / 100 / 12;
  const yearlyBalance: Array<{ year: number; balance: number }> = [];
  let bBal = amount;
  for (let m = 1; m <= months; m++) {
    const interest = bBal * r;
    const principal = Math.min(bBal, Math.max(0, monthlyPayment - interest));
    bBal = Math.max(0, bBal - principal);
    if (m % 12 === 0 || m === months) {
      yearlyBalance.push({ year: Math.ceil(m / 12), balance: round2(bBal) });
    }
  }

  let monthsSaved = 0;
  let interestSaved = 0;
  if (extra > 0) {
    let eBal = amount;
    let eInt = 0;
    let eMonths = 0;
    while (eBal > 0.01 && eMonths < months) {
      const interest = eBal * r;
      let principal = monthlyPayment + extra - interest;
      if (principal > eBal) principal = eBal;
      eBal = Math.max(0, eBal - principal);
      eInt += interest;
      eMonths++;
    }
    monthsSaved = Math.max(0, months - eMonths);
    interestSaved = round2(Math.max(0, totalInterest - eInt));
  }

  return {
    monthlyPayment,
    totalRepayment,
    totalInterest,
    interestCostPct,
    monthsSaved,
    interestSaved,
    yearlyBalance,
  };
}

// =====================================================================
// 7. RENT VS BUY DECISION CALCULATOR (with yearly dual curve)
// =====================================================================
export interface RentVsBuyInput {
  homePrice: number;
  downPaymentPct: number;
  mortgageRatePct: number;
  monthlyRent: number;
  horizonYears: number;
  homeAppreciationPct: number;
  etfReturnPct: number;
}

export interface RentVsBuyResult {
  buyerNetWorth: number;
  renterNetWorth: number;
  advantageAmount: number;
  winner: "buy" | "rent";
  buyerMonthlyOutflow: number;
  breakEvenRent: number;
  yearlyComparison: Array<{ year: number; buyerNetWorth: number; renterNetWorth: number }>;
}

export function calculateRentVsBuy(input: RentVsBuyInput): RentVsBuyResult {
  const price = Math.max(50000, Number(input.homePrice) || 300000);
  const dpPct = Math.max(5, Math.min(80, Number(input.downPaymentPct) || 20));
  const rate = Math.max(0.5, Math.min(15, Number(input.mortgageRatePct) || 3.8));
  const rentStart = Math.max(200, Number(input.monthlyRent) || 1250);
  const years = Math.max(2, Math.min(35, Math.round(Number(input.horizonYears) || 10)));
  const homeApp = Number(input.homeAppreciationPct) ?? 3;
  const etfRet = Number(input.etfReturnPct) ?? 7;

  const closingCostsBuy = price * 0.05;
  const downPayment = price * (dpPct / 100);
  const loan = price - downPayment;
  const mortPmt = calcPmt(loan, rate, 30 * 12);
  const monthlyMaintAndTax = (price * 0.012) / 12;
  const buyerMonthlyOutflow = round2(mortPmt + monthlyMaintAndTax);

  const rMort = rate / 100 / 12;
  let remLoan = loan;
  let homeVal = price;

  const rEtf = etfRet / 100 / 12;
  let renterPortfolio = downPayment + closingCostsBuy;
  let currentRent = rentStart;
  const yearlyComparison: Array<{ year: number; buyerNetWorth: number; renterNetWorth: number }> = [];

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      const interest = remLoan * rMort;
      const principal = Math.min(remLoan, Math.max(0, mortPmt - interest));
      remLoan = Math.max(0, remLoan - principal);

      const monthlyDiff = buyerMonthlyOutflow - currentRent;
      renterPortfolio = renterPortfolio * (1 + rEtf) + monthlyDiff;
    }
    homeVal = homeVal * (1 + homeApp / 100);
    currentRent = currentRent * 1.025;
    yearlyComparison.push({
      year: y,
      buyerNetWorth: round2(homeVal - remLoan - homeVal * 0.04),
      renterNetWorth: round2(renterPortfolio),
    });
  }

  const buyerNetWorth = yearlyComparison[yearlyComparison.length - 1].buyerNetWorth;
  const renterNetWorth = yearlyComparison[yearlyComparison.length - 1].renterNetWorth;
  const winner = buyerNetWorth >= renterNetWorth ? "buy" : "rent";
  const advantageAmount = round2(Math.abs(buyerNetWorth - renterNetWorth));
  const breakEvenRent = round2((price * 0.045) / 12);

  return {
    buyerNetWorth,
    renterNetWorth,
    advantageAmount,
    winner,
    buyerMonthlyOutflow,
    breakEvenRent,
    yearlyComparison,
  };
}

// =====================================================================
// 8. EU / GLOBAL VAT & PROFIT MARGIN CALCULATOR
// =====================================================================
export interface VatInput {
  amount: number;
  vatRatePct: number;
  mode: "add" | "remove";
  unitCost?: number;
}

export interface VatResult {
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
  grossProfit: number;
  grossMarginPct: number;
  markupPct: number;
}

export function calculateVatAndMargin(input: VatInput): VatResult {
  const amt = Math.max(0, Number(input.amount) || 0);
  const rate = Math.max(0, Math.min(50, Number(input.vatRatePct) || 0));
  const cost = Math.max(0, Number(input.unitCost) || 0);

  let netAmount = amt;
  let grossAmount = amt;
  if (input.mode === "add") {
    netAmount = round2(amt);
    grossAmount = round2(amt * (1 + rate / 100));
  } else {
    grossAmount = round2(amt);
    netAmount = round2(amt / (1 + rate / 100));
  }
  const vatAmount = round2(grossAmount - netAmount);
  const grossProfit = round2(Math.max(0, netAmount - cost));
  const grossMarginPct = netAmount > 0 ? round2((grossProfit / netAmount) * 100) : 0;
  const markupPct = cost > 0 ? round2((grossProfit / cost) * 100) : 0;

  return {
    netAmount,
    vatAmount,
    grossAmount,
    grossProfit,
    grossMarginPct,
    markupPct,
  };
}

// =====================================================================
// 9. DIVIDEND & PASSIVE INCOME SNOWBALL CALCULATOR (NEW!)
// =====================================================================
export interface DividendInput {
  initialPortfolio: number;
  monthlyInvestment: number;
  dividendYieldPct: number;
  dividendGrowthPct: number;
  dividendTaxPct: number;
  years: number;
}

export interface DividendYearRow {
  year: number;
  portfolioValue: number;
  annualNetDividends: number;
  monthlyNetDividends: number;
}

export interface DividendResult {
  finalPortfolio: number;
  finalAnnualNetDividends: number;
  finalMonthlyNetDividends: number;
  capitalNeededFor1000Mo: number;
  yieldOnCostPct: number;
  yearlySchedule: DividendYearRow[];
}

export function calculateDividends(input: DividendInput): DividendResult {
  const init = Math.max(0, Number(input.initialPortfolio) || 10000);
  const monthly = Math.max(0, Number(input.monthlyInvestment) || 500);
  const baseYield = Math.max(0.5, Math.min(15, Number(input.dividendYieldPct) || 4.0));
  const growth = Math.max(0, Math.min(15, Number(input.dividendGrowthPct) || 4.5));
  const tax = Math.max(0, Math.min(45, Number(input.dividendTaxPct) || 25));
  const years = Math.max(1, Math.min(45, Math.round(Number(input.years) || 15)));

  const priceGrowth = 0.04; // Conservative 4% share appreciation + DRIP reinvestment
  let portfolio = init;
  let totalCostBasis = init;
  let effYield = baseYield / 100;
  const yearlySchedule: DividendYearRow[] = [];

  for (let y = 1; y <= years; y++) {
    const annualContribution = monthly * 12;
    totalCostBasis += annualContribution;
    const grossDiv = (portfolio + annualContribution * 0.5) * effYield;
    const netDiv = grossDiv * (1 - tax / 100);
    // DRIP reinvests net dividends + price appreciation
    portfolio = (portfolio + annualContribution) * (1 + priceGrowth) + netDiv;
    effYield = effYield * (1 + growth / 100) / (1 + priceGrowth);
    const yrAnnualNet = round2(portfolio * effYield * (1 - tax / 100));
    yearlySchedule.push({
      year: y,
      portfolioValue: round2(portfolio),
      annualNetDividends: yrAnnualNet,
      monthlyNetDividends: round2(yrAnnualNet / 12),
    });
  }

  const last = yearlySchedule[yearlySchedule.length - 1];
  const netYieldNow = (baseYield / 100) * (1 - tax / 100);
  const capitalNeededFor1000Mo = netYieldNow > 0 ? round2(12000 / netYieldNow) : 0;
  const yieldOnCostPct =
    totalCostBasis > 0 ? round2((last.annualNetDividends / totalCostBasis) * 100) : 0;

  return {
    finalPortfolio: last.portfolioValue,
    finalAnnualNetDividends: last.annualNetDividends,
    finalMonthlyNetDividends: last.monthlyNetDividends,
    capitalNeededFor1000Mo,
    yieldOnCostPct,
    yearlySchedule,
  };
}

// =====================================================================
// 10. INFLATION & PURCHASING POWER CALCULATOR (NEW!)
// =====================================================================
export interface InflationInput {
  amountToday: number;
  annualInflationPct: number;
  years: number;
}

export interface InflationResult {
  futurePurchasingPower: number;
  valueLost: number;
  cumulativeInflationPct: number;
  equivalentFutureCost: number;
  yearlyCurve: Array<{ year: number; realValue: number; equivalentCost: number }>;
}

export function calculateInflation(input: InflationInput): InflationResult {
  const amt = Math.max(100, Number(input.amountToday) || 50000);
  const rate = Math.max(0, Math.min(30, Number(input.annualInflationPct) || 3.0));
  const years = Math.max(1, Math.min(50, Math.round(Number(input.years) || 15)));

  const yearlyCurve: Array<{ year: number; realValue: number; equivalentCost: number }> = [];
  for (let y = 1; y <= years; y++) {
    const factor = Math.pow(1 + rate / 100, y);
    yearlyCurve.push({
      year: y,
      realValue: round2(amt / factor),
      equivalentCost: round2(amt * factor),
    });
  }

  const last = yearlyCurve[yearlyCurve.length - 1];
  const cumulativeInflationPct = round2((Math.pow(1 + rate / 100, years) - 1) * 100);

  return {
    futurePurchasingPower: last.realValue,
    valueLost: round2(amt - last.realValue),
    cumulativeInflationPct,
    equivalentFutureCost: last.equivalentCost,
    yearlyCurve,
  };
}

// =====================================================================
// 11. SAVINGS GOAL & EMERGENCY FUND PLANNER (NEW!)
// =====================================================================
export interface SavingsGoalInput {
  targetAmount: number;
  initialSavings: number;
  years: number;
  annualYieldPct: number;
}

export interface SavingsGoalResult {
  requiredMonthlySaving: number;
  totalContributions: number;
  interestEarned: number;
  progressPct: number;
  yearlyCurve: Array<{ year: number; balance: number }>;
}

export function calculateSavingsGoal(input: SavingsGoalInput): SavingsGoalResult {
  const target = Math.max(500, Number(input.targetAmount) || 50000);
  const initial = Math.max(0, Number(input.initialSavings) || 5000);
  const years = Math.max(1, Math.min(40, Math.round(Number(input.years) || 5)));
  const yieldPct = Math.max(0, Math.min(25, Number(input.annualYieldPct) || 4.5));

  const months = years * 12;
  const r = yieldPct / 100 / 12;
  const fvInitial = initial * Math.pow(1 + r, months);
  const gap = Math.max(0, target - fvInitial);

  let requiredMonthlySaving = 0;
  if (gap > 0) {
    if (r <= 0) {
      requiredMonthlySaving = gap / months;
    } else {
      requiredMonthlySaving = (gap * r) / (Math.pow(1 + r, months) - 1);
    }
  }
  requiredMonthlySaving = round2(requiredMonthlySaving);

  const yearlyCurve: Array<{ year: number; balance: number }> = [];
  let bal = initial;
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      bal = bal * (1 + r) + requiredMonthlySaving;
    }
    yearlyCurve.push({ year: y, balance: round2(bal) });
  }

  const totalContributions = round2(initial + requiredMonthlySaving * months);
  const interestEarned = round2(Math.max(0, bal - totalContributions));
  const progressPct = round2(Math.min(100, (initial / target) * 100));

  return {
    requiredMonthlySaving,
    totalContributions,
    interestEarned,
    progressPct,
    yearlyCurve,
  };
}

// =====================================================================
// 12. CROSS-COUNTRY JOB OFFER & SALARY COMPARATOR (NEW!)
// =====================================================================
export interface OfferCompareInput {
  countryA: CountryCode;
  grossA: number;
  countryB: CountryCode;
  grossB: number;
}

export interface OfferCompareResult {
  offerA: SalaryResult;
  offerB: SalaryResult;
  winner: "A" | "B";
  monthlyDiffEur: number;
  annualDiffEur: number;
  pctBetter: number;
}

export function calculateOfferCompare(input: OfferCompareInput): OfferCompareResult {
  const offerA = calculateNetSalary({
    country: input.countryA,
    grossAnnual: input.grossA,
    paymentsPerYear: 12,
  });
  const offerB = calculateNetSalary({
    country: input.countryB,
    grossAnnual: input.grossB,
    paymentsPerYear: 12,
  });

  const winner = offerA.netMonthlyEur >= offerB.netMonthlyEur ? "A" : "B";
  const monthlyDiffEur = round2(Math.abs(offerA.netMonthlyEur - offerB.netMonthlyEur));
  const annualDiffEur = round2(monthlyDiffEur * 12);
  const base = Math.min(offerA.netMonthlyEur, offerB.netMonthlyEur);
  const pctBetter = base > 0 ? round2((monthlyDiffEur / base) * 100) : 0;

  return { offerA, offerB, winner, monthlyDiffEur, annualDiffEur, pctBetter };
}
