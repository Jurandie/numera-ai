import { describe, expect, it } from "vitest";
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
} from "../src/core/finance";
import { buildInstantAiStrategy } from "../src/core/ai-insights";

describe("NumeraAI Financial & 10-Country Tax Engine", () => {
  it("computes realistic net salaries across all 10 statutory tax models", () => {
    const countries = Object.keys(COUNTRY_TAX_MODELS) as CountryCode[];
    expect(countries.length).toBe(10);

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
      expect(res.effectiveTaxRatePct).toBeGreaterThan(5);
      expect(res.effectiveTaxRatePct).toBeLessThan(55);
      expect(res.netMonthly).toBeCloseTo(res.netAnnual / res.paymentsPerYear, 1);
    }

    // Verify pre-tax pension lowers income tax
    const baseUs = calculateNetSalary({ country: "US", grossAnnual: 100000, pensionPct: 0 });
    const penUs = calculateNetSalary({ country: "US", grossAnnual: 100000, pensionPct: 10 });
    expect(penUs.incomeTax).toBeLessThan(baseUs.incomeTax);
  });

  it("computes exact mortgage PMT, +2% stress test, and extra payment interest savings", () => {
    const res = calculateMortgage({
      propertyPrice: 300000,
      downPaymentPct: 20,
      annualInterestPct: 3.8,
      termYears: 30,
      extraMonthlyPayment: 150,
    });
    expect(res.loanAmount).toBe(240000);
    expect(res.ltvPct).toBe(80);
    expect(res.monthlyPayment).toBeGreaterThan(1100);
    expect(res.monthlyPayment).toBeLessThan(1150);
    expect(res.stressPlus2PctMonthly).toBeGreaterThan(res.stressPlus1PctMonthly);
    expect(res.stressPlus1PctMonthly).toBeGreaterThan(res.monthlyPayment);
    expect(res.monthsSavedWithExtra).toBeGreaterThan(45);
    expect(res.interestSavedWithExtra).toBeGreaterThan(20000);
    expect(res.yearlySchedule.length).toBe(30);
    expect(res.yearlySchedule[29].remainingBalance).toBeLessThan(1);
  });

  it("computes compound interest with inflation adjustment and capital gains tax drag", () => {
    const res = calculateCompoundInterest({
      initialAmount: 5000,
      monthlyContribution: 500,
      annualReturnPct: 7.5,
      years: 20,
      inflationPct: 2.5,
      capitalGainsTaxPct: 20,
    });
    expect(res.totalContributed).toBe(125000);
    expect(res.finalBalance).toBeGreaterThan(280000);
    expect(res.totalInterestEarned).toBeGreaterThan(155000);
    expect(res.inflationAdjustedBalance).toBeLessThan(res.finalBalance);
    expect(res.afterTaxBalance).toBeLessThan(res.finalBalance);
    expect(res.afterTaxBalance).toBeGreaterThan(res.totalContributed);
  });

  it("computes FIRE targets, Freelance rate, Loan payoff, Rent vs Buy, and VAT/Margin", () => {
    const fire = calculateFire({
      monthlyExpenses: 2000,
      currentPortfolio: 20000,
      monthlyInvestment: 1000,
      realReturnPct: 5.5,
      safeWithdrawalRatePct: 4,
    });
    expect(fire.fireNumber).toBe(600000);
    expect(fire.leanFireNumber).toBe(480000);
    expect(fire.fatFireNumber).toBe(900000);
    expect(fire.yearsToFire).toBeGreaterThan(15);
    expect(fire.yearsToFire).toBeLessThan(35);

    const fr = calculateFreelanceRate({
      targetNetAnnual: 48000,
      monthlyBusinessCosts: 400,
      effectiveTaxPct: 30,
      billableHoursPerWeek: 28,
      workingWeeksPerYear: 44,
    });
    expect(fr.minimumHourlyRate).toBeGreaterThan(55);
    expect(fr.recommendedDayRate).toBeCloseTo(fr.minimumHourlyRate * 7.5, 0);

    const loan = calculateLoan({ amount: 18000, aprPct: 8, months: 60, extraMonthly: 100 });
    expect(loan.monthlyPayment).toBeCloseTo(364.98, 1);
    expect(loan.monthsSaved).toBeGreaterThan(10);

    const rvb = calculateRentVsBuy({
      homePrice: 300000,
      downPaymentPct: 20,
      mortgageRatePct: 3.8,
      monthlyRent: 1250,
      horizonYears: 10,
      homeAppreciationPct: 3,
      etfReturnPct: 7,
    });
    expect(rvb.buyerNetWorth).toBeGreaterThan(100000);
    expect(rvb.renterNetWorth).toBeGreaterThan(100000);

    const vatAdd = calculateVatAndMargin({ amount: 1000, vatRatePct: 23, mode: "add", unitCost: 450 });
    expect(vatAdd.grossAmount).toBe(1230);
    expect(vatAdd.vatAmount).toBe(230);
    expect(vatAdd.grossMarginPct).toBe(55);

    const vatRem = calculateVatAndMargin({ amount: 1230, vatRatePct: 23, mode: "remove", unitCost: 450 });
    expect(vatRem.netAmount).toBe(1000);
    expect(vatRem.vatAmount).toBe(230);
  });

  it("generates localized instant AI strategy plans for every category", () => {
    const planPt = buildInstantAiStrategy("mortgage", { propertyPrice: 250000 }, "pt");
    expect(planPt.bullets.length).toBeGreaterThanOrEqual(2);
    expect(planPt.score).toBeGreaterThan(40);

    const planEn = buildInstantAiStrategy("compound", { monthlyContribution: 500, years: 20 }, "en");
    expect(planEn.headline).toContain("%");
  });
});
