import type { Locale, SiteMonetizationConfig, ToolCategory } from "../config/monetization.js";
import { buildInstantAiStrategy } from "../core/ai-insights.js";
import { renderCalculatorOutput } from "../core/calc-render.js";
import { COUNTRY_TAX_MODELS } from "../core/finance.js";
import { localePrefix, UI_TEXT } from "../core/i18n.js";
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

function sliderField(
  id: string,
  name: string,
  label: string,
  val: number,
  min: number,
  max: number,
  step: number
): string {
  return `<div class="field">
    <label for="${id}">${escapeHtml(label)}</label>
    <input id="${id}" name="${name}" type="number" step="${step}" min="${min}" value="${val}" />
    <input type="range" data-sync-target="${id}" min="${min}" max="${max}" step="${step}" value="${Math.min(max, Math.max(min, val))}" aria-label="${escapeHtml(label)}" />
  </div>`;
}

function countryOptions(selected: string, locale: Locale): string {
  return Object.values(COUNTRY_TAX_MODELS)
    .map(
      (c) =>
        `<option value="${c.code}" ${c.code === selected ? "selected" : ""}>${escapeHtml(c.names[locale])} (${c.currency})</option>`
    )
    .join("");
}

function renderInputControls(
  toolId: ToolCategory,
  params: Record<string, number | string>,
  locale: Locale
): string {
  const t = UI_TEXT[locale];

  if (toolId === "salary") {
    return `
      <div class="field"><label for="f-country">${escapeHtml(t.lbl_country)}</label><select id="f-country" name="country">${countryOptions(String(params.country || "US"), locale)}</select></div>
      ${sliderField("f-gross", "grossAnnual", t.lbl_gross, Number(params.grossAnnual) || 85000, 10000, 300000, 1000)}
      <div class="field"><label for="f-pay">${escapeHtml(t.lbl_payments)}</label><select id="f-pay" name="paymentsPerYear"><option value="12" ${Number(params.paymentsPerYear) !== 14 ? "selected" : ""}>${escapeHtml(t.lbl_12m)}</option><option value="14" ${Number(params.paymentsPerYear) === 14 ? "selected" : ""}>${escapeHtml(t.lbl_14m)}</option></select></div>
      ${sliderField("f-pension", "pensionPct", t.lbl_pension, Number(params.pensionPct) || 0, 0, 25, 0.5)}
    `;
  }
  if (toolId === "offer-compare") {
    return `
      <div class="field"><label for="f-ca">${escapeHtml(t.lbl_country_a)}</label><select id="f-ca" name="countryA">${countryOptions(String(params.countryA || "PT"), locale)}</select></div>
      ${sliderField("f-ga", "grossA", t.lbl_gross_a, Number(params.grossA) || 45000, 15000, 250000, 1000)}
      <div class="field"><label for="f-cb">${escapeHtml(t.lbl_country_b)}</label><select id="f-cb" name="countryB">${countryOptions(String(params.countryB || "DE"), locale)}</select></div>
      ${sliderField("f-gb", "grossB", t.lbl_gross_b, Number(params.grossB) || 72000, 15000, 250000, 1000)}
    `;
  }
  if (toolId === "mortgage") {
    return `
      ${sliderField("f-price", "propertyPrice", t.lbl_price, Number(params.propertyPrice) || 300000, 50000, 1200000, 5000)}
      ${sliderField("f-dp", "downPaymentPct", t.lbl_dp, Number(params.downPaymentPct) || 20, 5, 70, 1)}
      ${sliderField("f-rate", "annualInterestPct", t.lbl_rate, Number(params.annualInterestPct) || 3.8, 0.5, 10, 0.1)}
      ${sliderField("f-term", "termYears", t.lbl_term_yrs, Number(params.termYears) || 30, 5, 40, 1)}
      ${sliderField("f-extra", "extraMonthlyPayment", t.lbl_extra_mo, Number(params.extraMonthlyPayment) || 150, 0, 1500, 25)}
    `;
  }
  if (toolId === "compound") {
    return `
      ${sliderField("f-init", "initialAmount", t.lbl_init_dep, Number(params.initialAmount) || 5000, 0, 250000, 500)}
      ${sliderField("f-mo", "monthlyContribution", t.lbl_mo_contrib, Number(params.monthlyContribution) || 500, 0, 5000, 50)}
      ${sliderField("f-ret", "annualReturnPct", t.lbl_return, Number(params.annualReturnPct) || 7.5, 1, 15, 0.25)}
      ${sliderField("f-yrs", "years", t.lbl_horizon, Number(params.years) || 20, 1, 45, 1)}
      <div class="field"><label for="f-inf">${escapeHtml(t.lbl_inflation)}</label><input id="f-inf" name="inflationPct" type="number" step="0.1" min="0" max="15" value="${Number(params.inflationPct) ?? 2.5}" /></div>
      <div class="field"><label for="f-cgt">${escapeHtml(t.lbl_cgt)}</label><input id="f-cgt" name="capitalGainsTaxPct" type="number" step="1" min="0" max="45" value="${Number(params.capitalGainsTaxPct) || 20}" /></div>
    `;
  }
  if (toolId === "dividends") {
    return `
      ${sliderField("f-di", "initialPortfolio", t.lbl_cur_port, Number(params.initialPortfolio) || 15000, 0, 500000, 1000)}
      ${sliderField("f-dm", "monthlyInvestment", t.lbl_mo_inv, Number(params.monthlyInvestment) || 500, 0, 5000, 50)}
      ${sliderField("f-dy", "dividendYieldPct", t.lbl_div_yield, Number(params.dividendYieldPct) || 4.2, 1, 10, 0.1)}
      ${sliderField("f-dg", "dividendGrowthPct", t.lbl_div_growth, Number(params.dividendGrowthPct) || 4.5, 0, 12, 0.5)}
      <div class="field"><label for="f-dt">${escapeHtml(t.lbl_div_tax)}</label><input id="f-dt" name="dividendTaxPct" type="number" step="1" min="0" max="40" value="${Number(params.dividendTaxPct) || 25}" /></div>
      ${sliderField("f-dyrs", "years", t.lbl_horizon, Number(params.years) || 15, 1, 35, 1)}
    `;
  }
  if (toolId === "fire") {
    return `
      ${sliderField("f-exp", "monthlyExpenses", t.lbl_mo_exp, Number(params.monthlyExpenses) || 2200, 500, 10000, 100)}
      ${sliderField("f-cur", "currentPortfolio", t.lbl_cur_port, Number(params.currentPortfolio) || 25000, 0, 500000, 2500)}
      ${sliderField("f-inv", "monthlyInvestment", t.lbl_mo_inv, Number(params.monthlyInvestment) || 1000, 100, 8000, 50)}
      ${sliderField("f-rr", "realReturnPct", t.lbl_real_ret, Number(params.realReturnPct) || 5.5, 2, 10, 0.25)}
      <div class="field"><label for="f-swr">${escapeHtml(t.lbl_swr)}</label><input id="f-swr" name="safeWithdrawalRatePct" type="number" step="0.1" min="2.5" max="6" value="${Number(params.safeWithdrawalRatePct) || 4}" /></div>
    `;
  }
  if (toolId === "inflation") {
    return `
      ${sliderField("f-at", "amountToday", t.lbl_amt_today, Number(params.amountToday) || 50000, 1000, 500000, 1000)}
      ${sliderField("f-air", "annualInflationPct", t.lbl_inflation, Number(params.annualInflationPct) || 3, 0.5, 12, 0.2)}
      ${sliderField("f-iy", "years", t.lbl_horizon, Number(params.years) || 15, 1, 40, 1)}
    `;
  }
  if (toolId === "savings-goal") {
    return `
      ${sliderField("f-tgt", "targetAmount", t.lbl_goal_amt, Number(params.targetAmount) || 50000, 1000, 500000, 1000)}
      ${sliderField("f-is", "initialSavings", t.lbl_init_sav, Number(params.initialSavings) || 5000, 0, 200000, 500)}
      ${sliderField("f-sy", "years", t.lbl_horizon, Number(params.years) || 5, 1, 30, 1)}
      ${sliderField("f-syld", "annualYieldPct", t.lbl_yield, Number(params.annualYieldPct) || 4.5, 0, 12, 0.25)}
    `;
  }
  if (toolId === "freelance") {
    return `
      ${sliderField("f-net", "targetNetAnnual", t.lbl_target_net, Number(params.targetNetAnnual) || 48000, 15000, 200000, 1000)}
      ${sliderField("f-cost", "monthlyBusinessCosts", t.lbl_biz_cost, Number(params.monthlyBusinessCosts) || 400, 0, 3000, 50)}
      ${sliderField("f-tax", "effectiveTaxPct", t.lbl_eff_tax, Number(params.effectiveTaxPct) || 30, 5, 55, 1)}
      <div class="field"><label for="f-hrs">${escapeHtml(t.lbl_bill_hrs)}</label><input id="f-hrs" name="billableHoursPerWeek" type="number" step="1" min="5" max="55" value="${Number(params.billableHoursPerWeek) || 28}" /></div>
      <div class="field"><label for="f-wks">${escapeHtml(t.lbl_work_wks)}</label><input id="f-wks" name="workingWeeksPerYear" type="number" step="1" min="20" max="52" value="${Number(params.workingWeeksPerYear) || 44}" /></div>
    `;
  }
  if (toolId === "loan") {
    return `
      ${sliderField("f-amt", "amount", t.lbl_loan_amt, Number(params.amount) || 18000, 1000, 100000, 500)}
      ${sliderField("f-apr", "aprPct", t.lbl_apr, Number(params.aprPct) || 7.9, 0.5, 25, 0.2)}
      ${sliderField("f-mos", "months", t.lbl_months, Number(params.months) || 60, 6, 120, 6)}
      ${sliderField("f-ext", "extraMonthly", t.lbl_extra_mo, Number(params.extraMonthly) || 100, 0, 1000, 25)}
    `;
  }
  if (toolId === "rent-vs-buy") {
    return `
      ${sliderField("f-hp", "homePrice", t.lbl_price, Number(params.homePrice) || 300000, 80000, 1000000, 10000)}
      ${sliderField("f-rdp", "downPaymentPct", t.lbl_dp, Number(params.downPaymentPct) || 20, 5, 60, 5)}
      ${sliderField("f-rmr", "mortgageRatePct", t.lbl_rate, Number(params.mortgageRatePct) || 3.8, 0.5, 10, 0.1)}
      ${sliderField("f-rent", "monthlyRent", t.lbl_rent, Number(params.monthlyRent) || 1250, 300, 5000, 50)}
      ${sliderField("f-hz", "horizonYears", t.lbl_horizon, Number(params.horizonYears) || 10, 3, 30, 1)}
      ${sliderField("f-etf", "etfReturnPct", t.lbl_etf_ret, Number(params.etfReturnPct) || 7, 2, 12, 0.5)}
    `;
  }
  return `
    ${sliderField("f-vamt", "amount", t.lbl_amount, Number(params.amount) || 1000, 10, 50000, 50)}
    ${sliderField("f-vrate", "vatRatePct", t.lbl_vat_rate, Number(params.vatRatePct) || 23, 0, 30, 0.5)}
    <div class="field"><label for="f-vmode">${escapeHtml(t.lbl_vat_mode)}</label><select id="f-vmode" name="mode"><option value="add" ${params.mode !== "remove" ? "selected" : ""}>${escapeHtml(t.lbl_vat_add)}</option><option value="remove" ${params.mode === "remove" ? "selected" : ""}>${escapeHtml(t.lbl_vat_rem)}</option></select></div>
    ${sliderField("f-vcost", "unitCost", t.lbl_unit_cost, Number(params.unitCost) || 450, 0, 30000, 25)}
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

  const initial = renderCalculatorOutput(args.toolId, args.params, args.locale, base);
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
            <a class="btn btn-outline btn-sm" target="_blank" rel="noopener" data-share-wa="1" href="https://wa.me/?text=${encodeURIComponent(initial.shareSummary + " — " + args.cfg.siteUrl)}">💬 ${escapeHtml(t.share_wa)}</a>
            <button type="button" class="btn btn-outline btn-sm" data-copy-embed="1">&lt;/&gt; ${escapeHtml(t.embed_btn)}</button>
          </div>

          ${
            initial.chartSvg
              ? `<div class="chart-wrap"><div class="chart-title"><span>${escapeHtml(t.visual_projection)}</span></div><div data-calc-chart="1">${initial.chartSvg}</div></div>`
              : `<div class="chart-wrap" style="display:none"><div data-calc-chart="1"></div></div>`
          }

          ${
            initial.tableHtml
              ? `<div class="table-wrap" data-calc-table="1">${initial.tableHtml}</div>`
              : `<div class="table-wrap" style="display:none" data-calc-table="1"></div>`
          }

          <!-- Quantitative Financial Strategy Optimizer -->
          <div class="ai-box" data-ai-box="1">
            <div class="ai-header">
              <span class="ai-badge">✨ ${escapeHtml(t.ai_title)}</span>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="ai-score" data-ai-score="1">${args.locale === "pt" ? "Pontuação" : args.locale === "es" ? "Puntuación" : "Score"}: ${ai.score}/100</span>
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

          <!-- Cross-Tool Next-Step Journey (Multiplies Pages/Session & Ad Impressions) -->
          <div class="journey-strip no-print">
            <div class="journey-title">${escapeHtml(t.next_steps_title)}</div>
            <div class="journey-list" data-next-links="1">${initial.nextLinksHtml}</div>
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
                    .slice(0, 16)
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
