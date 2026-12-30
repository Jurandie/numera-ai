import { describe, expect, it } from "vitest";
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
} from "../src/core/finance";
import { buildInstantAiStrategy } from "../src/core/ai-insights";

describe("NumeraAI v2.0 Financial & 14-Country Tax Engine", () => {
  it("computes realistic net salaries across all 14 statutory tax models", () => {
    const countries = Object.keys(COUNTRY_TAX_MODELS) as CountryCode[];
    expect(countries.length).toBe(14);

    for (const c of countries) {
      const m = COUNTRY_TAX_MODELS[c];
      const res = calculateNetSalary({
        country: c,
        grossAnnual: m.defaultGross,
        paymentsPerYear: m.defaultPaymentsPerYear,
        pensionPct: 0,
      });
      expect(res.netAnnual).toBeGreaterThan(0);
      expect(res.netAnnual).toBeLessThan(res.grossAnnual);
      expect(res.netMonthlyEur).toBeGreaterThan(500);
      expect(res.effectiveTaxRatePct).toBeGreaterThan(5);
      expect(res.effectiveTaxRatePct).toBeLessThan(55);
      expect(res.netMonthly).toBeCloseTo(res.netAnnual / res.paymentsPerYear, 1);
    }

    // Verify pre-tax pension lowers income tax
    const baseCh = calculateNetSalary({ country: "CH", grossAnnual: 120000, pensionPct: 0 });
    const penCh = calculateNetSalary({ country: "CH", grossAnnual: 120000, pensionPct: 8 });
    expect(penCh.incomeTax).toBeLessThan(baseCh.incomeTax);
  });

  it("computes mortgage, compound interest, FIRE, and dividend snowball accurately", () => {
    const mort = calculateMortgage({
      propertyPrice: 300000,
      downPaymentPct: 20,
      annualInterestPct: 3.8,
      termYears: 30,
      extraMonthlyPayment: 150,
    });
    expect(mort.loanAmount).toBe(240000);
    expect(mort.stressPlus2PctMonthly).toBeGreaterThan(mort.monthlyPayment);
    expect(mort.interestSavedWithExtra).toBeGreaterThan(20000);

    const comp = calculateCompoundInterest({
      initialAmount: 5000,
      monthlyContribution: 500,
      annualReturnPct: 7.5,
      years: 20,
      inflationPct: 2.5,
      capitalGainsTaxPct: 20,
    });
    expect(comp.finalBalance).toBeGreaterThan(280000);
    expect(comp.inflationAdjustedBalance).toBeLessThan(comp.finalBalance);

    const fire = calculateFire({
      monthlyExpenses: 2000,
      currentPortfolio: 20000,
      monthlyInvestment: 1000,
      realReturnPct: 5.5,
      safeWithdrawalRatePct: 4,
    });
    expect(fire.fireNumber).toBe(600000);
    expect(fire.yearlyTrajectory.length).toBeGreaterThanOrEqual(12);

    const div = calculateDividends({
      initialPortfolio: 20000,
      monthlyInvestment: 500,
      dividendYieldPct: 4.2,
      dividendGrowthPct: 4.5,
      dividendTaxPct: 25,
      years: 15,
    });
    expect(div.finalMonthlyNetDividends).toBeGreaterThan(400);
    expect(div.capitalNeededFor1000Mo).toBeGreaterThan(300000);
    expect(div.yearlySchedule.length).toBe(15);
  });

  it("computes inflation, savings goal, cross-country offer comparator, freelance, loan, rent-vs-buy, and VAT", () => {
    const inf = calculateInflation({ amountToday: 50000, annualInflationPct: 3, years: 15 });
    expect(inf.futurePurchasingPower).toBeLessThan(35000);
    expect(inf.equivalentFutureCost).toBeGreaterThan(75000);
    expect(inf.cumulativeInflationPct).toBeCloseTo(55.8, 0);

    const sg = calculateSavingsGoal({ targetAmount: 50000, initialSavings: 5000, years: 5, annualYieldPct: 4.5 });
    expect(sg.requiredMonthlySaving).toBeGreaterThan(600);
    expect(sg.requiredMonthlySaving).toBeLessThan(700);
    expect(sg.interestEarned).toBeGreaterThan(4000);

    const cmp = calculateOfferCompare({ countryA: "PT", grossA: 40000, countryB: "CH", grossB: 115000 });
    expect(cmp.winner).toBe("B");
    expect(cmp.monthlyDiffEur).toBeGreaterThan(4000);

    const fr = calculateFreelanceRate({
      targetNetAnnual: 48000,
      monthlyBusinessCosts: 400,
      effectiveTaxPct: 30,
      billableHoursPerWeek: 28,
      workingWeeksPerYear: 44,
    });
    expect(fr.minimumHourlyRate).toBeGreaterThan(55);

    const loan = calculateLoan({ amount: 18000, aprPct: 8, months: 60, extraMonthly: 100 });
    expect(loan.monthsSaved).toBeGreaterThan(10);
    expect(loan.yearlyBalance.length).toBe(5);

    const rvb = calculateRentVsBuy({
      homePrice: 300000,
      downPaymentPct: 20,
      mortgageRatePct: 3.8,
      monthlyRent: 1250,
      horizonYears: 10,
      homeAppreciationPct: 3,
      etfReturnPct: 7,
    });
    expect(rvb.yearlyComparison.length).toBe(10);

    const vat = calculateVatAndMargin({ amount: 1000, vatRatePct: 23, mode: "add", unitCost: 450 });
    expect(vat.grossAmount).toBe(1230);
    expect(vat.grossMarginPct).toBe(55);
  });

  it("generates localized zero-API strategy plans for all 12 categories", () => {
    for (const cat of [
      "salary",
      "offer-compare",
      "mortgage",
      "compound",
      "dividends",
      "fire",
      "savings-goal",
      "inflation",
      "freelance",
      "loan",
      "rent-vs-buy",
      "vat",
    ] as const) {
      const plan = buildInstantAiStrategy(cat, {}, "pt");
      expect(plan.source).toBe("local-engine");
      expect(plan.bullets.length).toBeGreaterThanOrEqual(2);
      expect(plan.score).toBeGreaterThanOrEqual(45);
    }
  });
});
