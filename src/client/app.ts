import type { Locale, ToolCategory } from "../config/monetization.js";
import { buildInstantAiStrategy, type AiActionPlan } from "../core/ai-insights.js";
import { renderCalculatorOutput } from "../core/calc-render.js";
import { CLIENT_UI } from "../core/client-ui.js";

interface RuntimeConfig {
  locale: Locale;
  basePath: string;
  adsenseClientId?: string;
  ga4MeasurementId?: string;
  stripeProMonthlyUrl?: string;
  stripeProAnnualUrl?: string;
}

interface SearchEntry {
  t: string; // title
  u: string; // relative url
  l: Locale; // locale
  k: string; // tag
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
// 1. GDPR Consent, Pro Modal & Ad-Free Toggle
// ---------------------------------------------------------------------
function initMonetizationAndConsent(): void {
  const cfg = window.__NUMERA_CFG__ ?? { locale: "en", basePath: "" };
  const t = CLIENT_UI[cfg.locale] ?? CLIENT_UI.en;
  const banner = document.getElementById("gdpr-banner");
  const isPro = localStorage.getItem(PRO_KEY) === "1";

  if (isPro) {
    document.body.classList.add("pro-ad-free");
  }

  const loadOptionalAnalytics = (personalized: boolean) => {
    if (document.body.classList.contains("pro-ad-free")) return;
    if (cfg.adsenseClientId && !document.getElementById("adsense-script")) {
      const s = document.createElement("script");
      s.id = "adsense-script";
      s.async = true;
      s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsenseClientId)}`;
      if (!personalized) s.setAttribute("data-npa", "1");
      document.head.appendChild(s);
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
    loadOptionalAnalytics(true);
  }

  document.querySelectorAll("[data-consent]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = (btn as HTMLElement).dataset.consent || "essential";
      localStorage.setItem(CONSENT_KEY, val);
      banner?.classList.remove("show");
      loadOptionalAnalytics(val === "accepted");
    });
  });

  document.querySelectorAll("[data-open-consent]").forEach((btn) => {
    btn.addEventListener("click", () => banner?.classList.add("show"));
  });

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
      btn.textContent = active ? t.pro_preview_off : t.pro_preview_on;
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

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      modal?.classList.remove("open");
    }
  });
}

// ---------------------------------------------------------------------
// 2. Instant Global Search across all 550+ Calculators & Scenarios
// ---------------------------------------------------------------------
function initGlobalSearch(): void {
  const input = document.querySelector<HTMLInputElement>("[data-global-search]");
  const resultsBox = document.querySelector<HTMLElement>("[data-search-results]");
  if (!input || !resultsBox) return;

  const cfg = window.__NUMERA_CFG__ ?? { locale: "en", basePath: "" };
  let indexCache: SearchEntry[] | null = null;

  const loadIndex = async (): Promise<SearchEntry[]> => {
    if (indexCache) return indexCache;
    try {
      const res = await fetch(`${cfg.basePath}/assets/search-index.json`);
      if (res.ok) {
        indexCache = (await res.json()) as SearchEntry[];
        return indexCache;
      }
    } catch {
      // ignore network failure
    }
    return [];
  };

  input.addEventListener("focus", () => {
    void loadIndex();
  });

  input.addEventListener("input", async () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) {
      resultsBox.classList.remove("open");
      resultsBox.innerHTML = "";
      return;
    }
    const items = await loadIndex();
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = items
      .filter((it) => {
        const hay = `${it.t} ${it.k} ${it.u}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      })
      .sort((a, b) => (a.l === cfg.locale ? -1 : 1) - (b.l === cfg.locale ? -1 : 1))
      .slice(0, 12);

    if (scored.length === 0) {
      resultsBox.classList.remove("open");
      return;
    }

    resultsBox.innerHTML = scored
      .map(
        (it) =>
          `<a class="search-item" href="${esc(cfg.basePath + it.u)}"><span>${esc(it.t)}</span><span class="search-tag">${esc(it.l.toUpperCase())} · ${esc(it.k)}</span></a>`
      )
      .join("");
    resultsBox.classList.add("open");
  });

  document.addEventListener("click", (ev) => {
    if (!input.contains(ev.target as Node) && !resultsBox.contains(ev.target as Node)) {
      resultsBox.classList.remove("open");
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      resultsBox.classList.remove("open");
    }
  });
}

// ---------------------------------------------------------------------
// 3. Unified 12-Calculator Hydration + Sliders + Embed + WhatsApp Share
// ---------------------------------------------------------------------
function readFormParams(form: HTMLFormElement): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  const fd = new FormData(form);
  fd.forEach((val, key) => {
    const str = String(val);
    const num = Number(str);
    out[key] =
      str !== "" &&
      !Number.isNaN(num) &&
      key !== "country" &&
      key !== "countryA" &&
      key !== "countryB" &&
      key !== "mode"
        ? num
        : str;
  });
  return out;
}

function hydrateCalculator(section: HTMLElement): void {
  const toolId = section.dataset.calculator as ToolCategory;
  const locale = (section.dataset.locale as Locale) || "en";
  const cfg = window.__NUMERA_CFG__ ?? { locale, basePath: "" };
  const form = section.querySelector<HTMLFormElement>("[data-calc-form]");
  const kpiWrap = section.querySelector<HTMLElement>("[data-calc-kpis]");
  const chartWrap = section.querySelector<HTMLElement>("[data-calc-chart]");
  const tableWrap = section.querySelector<HTMLElement>("[data-calc-table]");
  const nextWrap = section.querySelector<HTMLElement>("[data-next-links]");
  const waLink = section.querySelector<HTMLAnchorElement>("[data-share-wa]");
  const aiHeadline = section.querySelector<HTMLElement>("[data-ai-headline]");
  const aiScore = section.querySelector<HTMLElement>("[data-ai-score]");
  const aiBullets = section.querySelector<HTMLElement>("[data-ai-bullets]");
  if (!form || !kpiWrap) return;

  // Bind synchronized range sliders <-> numeric inputs
  form.querySelectorAll<HTMLInputElement>("input[type='range'][data-sync-target]").forEach((rng) => {
    const targetId = rng.dataset.syncTarget;
    if (!targetId) return;
    const numInput = document.getElementById(targetId) as HTMLInputElement | null;
    if (!numInput) return;

    rng.addEventListener("input", () => {
      numInput.value = rng.value;
      recalc();
    });
    numInput.addEventListener("input", () => {
      const v = Number(numInput.value);
      if (!Number.isNaN(v)) {
        rng.value = String(Math.min(Number(rng.max), Math.max(Number(rng.min), v)));
      }
    });
  });

  // Apply URL query parameters when arriving from a cross-tool journey or shared link
  const urlParams = new URLSearchParams(window.location.search);
  urlParams.forEach((value, key) => {
    const el = form.elements.namedItem(key) as HTMLInputElement | HTMLSelectElement | null;
    if (el) {
      el.value = value;
      const syncedRange = form.querySelector<HTMLInputElement>(
        `input[type='range'][data-sync-target='${el.id}']`
      );
      if (syncedRange) {
        const numVal = Number(value);
        const st = Number(syncedRange.step) || 1;
        if (!Number.isNaN(numVal) && st > 1 && Math.abs(numVal % st) > 1e-6) {
          syncedRange.step = "1";
        }
        syncedRange.value = value;
      }
    }
  });

  let latestCsvRows: string[][] = [];

  const renderStrategy = (plan: AiActionPlan) => {
    const t = CLIENT_UI[locale] ?? CLIENT_UI.en;
    if (aiHeadline) aiHeadline.textContent = plan.headline;
    if (aiScore) aiScore.textContent = `${t.score_lbl}: ${plan.score}/100`;
    if (aiBullets) {
      aiBullets.innerHTML = plan.bullets.map((b) => `<li>${esc(b)}</li>`).join("");
    }
  };

  const recalc = () => {
    const p = readFormParams(form);
    const out = renderCalculatorOutput(toolId, p, locale, cfg.basePath);
    kpiWrap.innerHTML = out.kpiHtml;
    latestCsvRows = out.csvRows;

    if (chartWrap) {
      if (out.chartSvg) {
        chartWrap.parentElement!.style.display = "block";
        chartWrap.innerHTML = out.chartSvg;
      } else {
        chartWrap.parentElement!.style.display = "none";
      }
    }

    if (tableWrap) {
      if (out.tableHtml) {
        tableWrap.style.display = "block";
        tableWrap.innerHTML = out.tableHtml;
      } else {
        tableWrap.style.display = "none";
      }
    }

    if (nextWrap) {
      nextWrap.innerHTML = out.nextLinksHtml;
    }

    if (waLink) {
      const shareText = `${out.shareSummary} — ${window.location.href}`;
      waLink.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    }

    renderStrategy(buildInstantAiStrategy(toolId, p, locale));
  };

  form.addEventListener("input", recalc);
  form.addEventListener("change", recalc);
  if (window.location.search.length > 1) recalc();

  section.querySelector("[data-run-ai]")?.addEventListener("click", recalc);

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

  section.querySelector("[data-print-pdf]")?.addEventListener("click", () => window.print());

  section.querySelector("[data-copy-scenario]")?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(readFormParams(form))) qs.set(k, String(v));
    const shareUrl = `${window.location.origin}${window.location.pathname}?${qs.toString()}`;
    await navigator.clipboard.writeText(shareUrl);
    const t = CLIENT_UI[locale] ?? CLIENT_UI.en;
    const orig = btn.textContent;
    btn.textContent = t.copied;
    setTimeout(() => {
      btn.textContent = orig;
    }, 1800);
  });

  // Backlink-generating Embed Widget Code
  section.querySelector("[data-copy-embed]")?.addEventListener("click", async (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    const t = CLIENT_UI[locale] ?? CLIENT_UI.en;
    const embedCode = `<iframe src="${window.location.origin}${window.location.pathname}" width="100%" height="680" style="border:1px solid #e2e8f0;border-radius:12px" loading="lazy"></iframe><p style="font-size:12px">Calculator powered by <a href="${window.location.origin}${cfg.basePath}/" target="_blank" rel="noopener">NumeraAI</a></p>`;
    await navigator.clipboard.writeText(embedCode);
    const orig = btn.textContent;
    btn.textContent = t.embed_copied;
    setTimeout(() => {
      btn.textContent = orig;
    }, 2000);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMonetizationAndConsent();
  initGlobalSearch();
  document.querySelectorAll<HTMLElement>("[data-calculator]").forEach(hydrateCalculator);
});
