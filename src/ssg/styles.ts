export const SITE_CSS = `
:root {
  --bg: #f6f8fb;
  --surface: #ffffff;
  --surface-alt: #f0f4f9;
  --ink: #0f172a;
  --ink-soft: #475569;
  --ink-muted: #64748b;
  --navy: #0b1f3a;
  --navy-hover: #13315c;
  --emerald: #047857;
  --emerald-bg: #ecfdf5;
  --emerald-border: #a7f3d0;
  --amber: #b45309;
  --amber-bg: #fffbeb;
  --border: #e2e8f0;
  --radius: 16px;
  --radius-sm: 10px;
  --shadow: 0 1px 3px rgba(15, 23, 42, 0.06), 0 8px 24px rgba(15, 23, 42, 0.04);
  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-serif: "Instrument Serif", Georgia, serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; overflow-x: clip; }
body {
  margin: 0;
  overflow-x: clip;
  font-family: var(--font-sans);
  background: var(--bg);
  color: var(--ink);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
a { color: inherit; text-decoration: none; }
img { max-width: 100%; }

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Header */
.site-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.header-inner {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.02em;
  color: var(--navy);
}
.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--navy);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 0.9rem;
  font-weight: 700;
}
.brand span em { font-style: normal; color: var(--emerald); }

.nav-links {
  display: flex;
  align-items: center;
  gap: 22px;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--ink-soft);
}
.nav-links a:hover { color: var(--navy); }

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.lang-pills {
  display: inline-flex;
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 2px;
  gap: 2px;
}
.lang-pills a {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--ink-soft);
}
.lang-pills a.active {
  background: var(--navy);
  color: #fff;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 9px 16px;
  border-radius: var(--radius-sm);
  font-weight: 700;
  font-size: 0.84rem;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.16s ease;
  font-family: inherit;
}
.btn-primary { background: var(--navy); color: #fff; }
.btn-primary:hover { background: var(--navy-hover); }
.btn-emerald { background: var(--emerald); color: #fff; }
.btn-emerald:hover { background: #065f46; }
.btn-outline { background: #fff; color: var(--ink); border-color: var(--border); }
.btn-outline:hover { background: var(--surface-alt); }
.btn-sm { padding: 6px 12px; font-size: 0.78rem; }

/* Ad Containers (CLS-safe reserved dimensions) */
.ad-slot {
  margin: 18px auto;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 10px 12px;
  text-align: center;
  position: relative;
  overflow: hidden;
}
.ad-frame-wrap {
  max-width: 100%;
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  display: flex;
  justify-content: safe center;
  align-items: center;
}
.ad-native-wrap {
  width: 100%;
  max-width: 100%;
}
.ad-slot-top { min-height: 98px; max-width: 970px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ad-slot-mid { min-height: 112px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ad-slot-sidebar { min-height: 256px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.ad-slot-label {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #94a3b8;
  margin-bottom: 4px;
}
.ad-slot-placeholder {
  font-size: 0.76rem;
  color: #64748b;
  max-width: 520px;
}
body.pro-ad-free .ad-slot { display: none !important; }

/* Hero */
.hero {
  padding: 46px 0 36px;
  text-align: center;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--emerald-bg);
  border: 1px solid var(--emerald-border);
  color: var(--emerald);
  font-size: 0.76rem;
  font-weight: 700;
  margin-bottom: 18px;
}
.hero h1 {
  margin: 0 auto;
  max-width: 820px;
  font-size: clamp(2.1rem, 4.4vw, 3.4rem);
  line-height: 1.09;
  letter-spacing: -0.03em;
  font-weight: 800;
  color: var(--navy);
}
.hero p.lead {
  margin: 18px auto 0;
  max-width: 680px;
  font-size: 1.05rem;
  color: var(--ink-soft);
}
.hero-cta {
  margin-top: 26px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

/* Grids & Cards */
.section { padding: 28px 0 42px; }
.section-title {
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--navy);
  margin: 0 0 18px;
}
.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(268px, 1fr));
  gap: 16px;
}
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 22px;
  box-shadow: var(--shadow);
}
.tool-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.16s ease, border-color 0.16s ease;
}
.tool-card:hover {
  transform: translateY(-2px);
  border-color: #94a3b8;
}
.tool-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: var(--surface-alt);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  margin-bottom: 12px;
}
.tool-card h3 { margin: 0 0 6px; font-size: 1.02rem; font-weight: 800; color: var(--navy); }
.tool-card p { margin: 0; font-size: 0.85rem; color: var(--ink-soft); }
.tool-meta {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--emerald);
}

/* Calculator Two-Column Layout */
.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--ink-muted);
  margin: 18px 0 10px;
}
.breadcrumbs a:hover { color: var(--navy); text-decoration: underline; }

.page-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 24px;
  align-items: start;
  padding-bottom: 48px;
}
.main-col, .sidebar, .card, .table-wrap, .ad-slot, .ad-native-wrap {
  min-width: 0;
  max-width: 100%;
}
.sidebar { position: sticky; top: 82px; display: flex; flex-direction: column; gap: 18px; }

.page-h1 {
  margin: 0 0 8px;
  font-size: clamp(1.6rem, 3vw, 2.25rem);
  line-height: 1.15;
  letter-spacing: -0.025em;
  color: var(--navy);
}
.page-intro { margin: 0 0 20px; font-size: 0.96rem; color: var(--ink-soft); }

/* Form Controls */
.calc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
  gap: 14px;
}
.field label {
  display: block;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--ink-soft);
  margin-bottom: 5px;
}
.field input, .field select {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #fff;
  font-family: var(--font-mono);
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--ink);
}
.field input:focus, .field select:focus {
  outline: none;
  border-color: var(--emerald);
  box-shadow: 0 0 0 3px rgba(4, 120, 87, 0.14);
}

.field input[type="range"] {
  padding: 0;
  margin-top: 6px;
  border: none;
  box-shadow: none;
  accent-color: var(--emerald);
  cursor: pointer;
  height: 6px;
}
.chart-legend {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 0.75rem;
  color: #475569;
  margin-top: 8px;
}

/* Cross-Tool Journey Strip (Multiplies Pages/Session) */
.journey-strip {
  margin-top: 18px;
  padding: 16px;
  border-radius: 14px;
  background: var(--surface-alt);
  border: 1px solid var(--border);
}
.journey-title {
  font-size: 0.74rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--navy);
  margin: 0 0 10px;
}
.journey-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.journey-link {
  display: inline-flex;
  align-items: center;
  padding: 8px 13px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #cbd5e1;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--navy);
  transition: all 0.15s ease;
}
.journey-link:hover {
  background: var(--navy);
  color: #fff;
  border-color: var(--navy);
}

/* Instant Global Search */
.search-box-wrap {
  max-width: 620px;
  margin: 22px auto 0;
  position: relative;
  text-align: left;
}
.search-input {
  width: 100%;
  padding: 13px 16px;
  border-radius: 14px;
  border: 1px solid #cbd5e1;
  background: #fff;
  font-size: 0.92rem;
  font-family: inherit;
  box-shadow: var(--shadow);
}
.search-input:focus {
  outline: none;
  border-color: var(--emerald);
  box-shadow: 0 0 0 4px rgba(4, 120, 87, 0.14);
}
.search-results {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.16);
  z-index: 60;
  max-height: 320px;
  overflow-y: auto;
  display: none;
}
.search-results.open { display: block; }
.search-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--navy);
}
.search-item:last-child { border-bottom: none; }
.search-item:hover { background: var(--emerald-bg); color: var(--emerald); }
.search-tag {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--surface-alt);
  color: var(--ink-muted);
  flex-shrink: 0;
}

/* Result KPI Strip */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
  margin-top: 20px;
}
.kpi {
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px 16px;
}
.kpi.primary {
  background: var(--navy);
  border-color: var(--navy);
  color: #fff;
}
.kpi.emerald {
  background: var(--emerald-bg);
  border-color: var(--emerald-border);
}
.kpi-label { font-size: 0.72rem; font-weight: 700; opacity: 0.82; text-transform: uppercase; letter-spacing: 0.04em; }
.kpi-value { font-family: var(--font-mono); font-size: 1.38rem; font-weight: 800; margin-top: 4px; letter-spacing: -0.02em; }
.kpi.emerald .kpi-value { color: var(--emerald); }
.kpi-sub { font-size: 0.73rem; opacity: 0.76; margin-top: 2px; }

.action-bar {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* Chart Box */
.chart-wrap {
  margin-top: 20px;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: #fcfdff;
}
.chart-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--navy);
  margin: 0 0 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Data Tables */
.table-wrap {
  margin-top: 18px;
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: 12px;
}
table.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.83rem;
}
table.data-table th {
  background: var(--surface-alt);
  text-align: left;
  padding: 10px 12px;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-soft);
  border-bottom: 1px solid var(--border);
}
table.data-table td {
  padding: 9px 12px;
  border-bottom: 1px solid #f1f5f9;
  font-family: var(--font-mono);
}
table.data-table td:first-child { font-family: var(--font-sans); font-weight: 600; }
table.data-table tr:last-child td { border-bottom: none; }

/* AI Strategy Panel */
.ai-box {
  margin-top: 20px;
  border-radius: var(--radius);
  border: 1px solid #bae6fd;
  background: linear-gradient(135deg, #f0f9ff 0%, #ecfdf5 100%);
  padding: 20px;
}
.ai-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.ai-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.74rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--navy);
}
.ai-score {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--navy);
  color: #fff;
}
.ai-headline { font-size: 1rem; font-weight: 800; color: var(--navy); margin: 0 0 10px; }
.ai-bullets { margin: 0; padding-left: 18px; font-size: 0.87rem; color: #1e293b; display: grid; gap: 6px; }
.ai-foot { margin-top: 12px; font-size: 0.72rem; color: var(--ink-muted); display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }

/* Affiliate Partner Box */
.partner-box {
  background: linear-gradient(180deg, #fffbeb 0%, #ffffff 100%);
  border: 1px solid #fde68a;
  border-radius: var(--radius);
  padding: 18px;
}
.partner-badge {
  font-size: 0.68rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--amber);
}
.partner-box h3 { margin: 6px 0 8px; font-size: 0.96rem; line-height: 1.3; color: var(--navy); }
.partner-box p { margin: 0 0 14px; font-size: 0.82rem; color: var(--ink-soft); }

/* Link Pill Clusters (Internal SEO Mesh) */
.pill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.pill-link {
  padding: 6px 11px;
  border-radius: 999px;
  background: var(--surface-alt);
  border: 1px solid var(--border);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--navy);
}
.pill-link:hover { background: var(--navy); color: #fff; border-color: var(--navy); }

/* FAQ */
.faq-list { display: grid; gap: 10px; margin-top: 14px; }
.faq-item {
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  padding: 14px 16px;
}
.faq-item summary {
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--navy);
  cursor: pointer;
}
.faq-item p { margin: 8px 0 0; font-size: 0.86rem; color: var(--ink-soft); }

/* Editorial Prose */
.prose h2 { font-size: 1.32rem; color: var(--navy); margin: 24px 0 10px; }
.prose p { font-size: 0.95rem; color: #334155; margin: 0 0 14px; line-height: 1.72; }
.prose ul { padding-left: 20px; color: #334155; font-size: 0.93rem; }
.prose li { margin-bottom: 6px; }

/* Footer */
.site-footer {
  background: var(--navy);
  color: #cbd5e1;
  padding: 42px 0 32px;
  margin-top: 36px;
}
.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 28px;
}
.footer-col h4 { margin: 0 0 10px; color: #fff; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.06em; }
.footer-col ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; font-size: 0.83rem; }
.footer-col a:hover { color: #fff; text-decoration: underline; }
.footer-bottom {
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 0.76rem;
  color: #94a3b8;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
}

/* GDPR Cookie Consent Banner */
.cookie-banner {
  position: fixed;
  bottom: 16px;
  left: 16px;
  right: 16px;
  max-width: 720px;
  margin: 0 auto;
  background: #0f172a;
  color: #f8fafc;
  border: 1px solid rgba(255,255,255,0.16);
  border-radius: 16px;
  padding: 18px 20px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
  z-index: 90;
  display: none;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
}
.cookie-banner.show { display: flex; }
.cookie-text { flex: 1; min-width: 240px; }
.cookie-text strong { display: block; font-size: 0.88rem; margin-bottom: 3px; }
.cookie-text p { margin: 0; font-size: 0.76rem; color: #cbd5e1; line-height: 1.45; }
.cookie-actions { display: flex; gap: 8px; flex-wrap: wrap; }

/* Pro Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 18px;
}
.modal-backdrop.open { display: flex; }
.modal-card {
  background: #fff;
  border-radius: 20px;
  max-width: 480px;
  width: 100%;
  padding: 26px;
  box-shadow: 0 24px 60px rgba(0,0,0,0.28);
}

.pro-label-short { display: none; }
.btn-pro { white-space: nowrap; flex-shrink: 0; }

.mobile-nav {
  display: none;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
  gap: 8px;
  padding: 8px 16px;
  background: #fff;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}
.mobile-nav::-webkit-scrollbar { display: none; }
.mobile-nav a {
  display: inline-block;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface-alt);
  border: 1px solid var(--border);
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--navy);
}

/* Responsive */
@media (max-width: 960px) {
  .page-grid { grid-template-columns: minmax(0, 1fr); }
  .sidebar { position: static; }
  .footer-grid { grid-template-columns: minmax(0, 1fr); }
  .nav-links { display: none; }
  .mobile-nav { display: flex; }
}

@media (max-width: 768px) {
  .ad-slot-top { min-height: 68px; padding: 6px; }
  .ad-slot-top .ad-frame-wrap { overflow: hidden; zoom: 0.68; }
}

@media (max-width: 560px) {
  .container { padding: 0 14px; }
  .card { padding: 16px; }
  .header-inner { gap: 8px; }
  .brand { font-size: 1.02rem; gap: 7px; }
  .brand-mark { width: 30px; height: 30px; font-size: 0.82rem; }
  .header-actions { gap: 6px; }
  .pro-label-full { display: none; }
  .pro-label-short { display: inline; }
  .btn-pro { padding: 6px 10px; font-size: 0.76rem; }
  .calc-grid { grid-template-columns: minmax(0, 1fr); }
  .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .kpi { padding: 12px; }
  .kpi-value { font-size: 1.15rem; }
  .ad-slot-top { min-height: 54px; }
  .ad-slot-top .ad-frame-wrap { zoom: 0.46; }
}

@media print {
  .site-header, .site-footer, .ad-slot, .sidebar, .cookie-banner, .action-bar, .no-print { display: none !important; }
  body { background: #fff; }
  .page-grid { grid-template-columns: 1fr; }
  .card { box-shadow: none; border-color: #cbd5e1; }
}
`;
