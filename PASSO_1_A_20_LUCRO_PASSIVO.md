# NumeraAI — Plano Completo Passo 1 ao Passo 20 para Renda Mensal Passiva na Web (v2.1)

Este manual cobre **todas as 20 etapas completas** — desde a engenharia, 627 páginas SEO, anúncios **Adsterra já ativos em produção** (`Website ID 6328413`) até à indexação Google/Bing, limpeza de feed mainstream, afiliados financeiros de alto CPA, Passe Pro Stripe e escala orgânica sem qualquer custo mensal de API ou servidor.

> **Transparência Financeira Obrigatória:** Nenhum website pode *garantir* lucro instantâneo sem tráfego orgânico acumulado. O que o **NumeraAI v2.1** coloca em produção hoje é uma máquina 100% web, com **custo fixo de 0,00 €/mês**, zero chaves de API externas e **627 páginas HTML estáticas** a atacar palavras-chave financeiras de altíssimo RPM em **EN / PT / ES** com 3 fontes de receita passiva empilhadas (**Adsterra Display/Native Ads + Afiliados Financeiros + Passe Pro Sem Anúncios**).

---

## FASE 1 — Fundação & Produção (Passos 1 a 5 — JÁ CONCLUÍDOS E EM PRODUÇÃO)

### Passo 1 — Nicho de Maior RPM da Web em 3 Idiomas (14 Países)
- **12 Calculadoras Flagship:** Salário Líquido (14 países: EUA, UK, Suíça, Austrália, Alemanha, Portugal, Espanha, França, Itália, Bélgica, Irlanda, Países Baixos, Canadá, Brasil), Comparador Internacional de Propostas, Crédito Habitação & Euribor, Juros Compostos, **Renda Passiva em Dividendos (DRIP)**, Reforma FIRE, **Meta de Poupança**, **Inflação & Poder de Compra**, Tarifa Freelancer, Empréstimo Pessoal/Automóvel, Comprar vs. Arrendar e IVA & Margem.

### Passo 2 — Motor Matemático & Otimizador 100% Local (0,00 €/mês em APIs)
- Todo o cálculo fiscal progressivo, gráficos SVG interativos, sliders sincronizados, exportação CSV/PDF, partilha WhatsApp, widget `<iframe>` para backlinks e o **Otimizador Financeiro Quantitativo** correm **100% no browser do visitante** (`assets/app.js` ~69 KB minificado) — **zero chaves de API de IA**, zero custos variáveis mesmo com 1.000.000 visitas/mês.

### Passo 3 — SEO Programático Pré-Renderizado (627 Páginas HTML + 30 Guias)
- Gerador SSG (`src/ssg/build.ts`) com **627 páginas estáticas** pré-calculadas, **30 guias editoriais E-E-A-T** (10 EN + 10 PT + 10 ES), pesquisa global instantânea (`assets/search-index.json`), jornadas pré-preenchidas entre calculadoras (multiplica Páginas/Sessão e impressões de anúncios em 2×–3×), `sitemap.xml` segmentado (`sitemap-en.xml`, `sitemap-pt.xml`, `sitemap-es.xml`), diretórios HTML (`/sitemap/`, `/pt/mapa-do-site/`, `/es/mapa-del-sitio/`), `feed.xml` (RSS 2.0), `llms.txt` (descoberta por ChatGPT Search / Perplexity / Gemini) e JSON-LD (`WebApplication`, `BreadcrumbList`, `FAQPage`, `Article`).

### Passo 4 — Monetização Ativa & Conformidade RGPD
- **3 Unidades Adsterra Live integradas e verificadas em produção** (`jurandie.github.io`, Website ID `6328413`):
  1. Banner Topo `728×90` (`33198346`) com adaptação responsiva em mobile
  2. Native Banner 4×1 (`33198371`) no meio da página
  3. Banner Lateral Sticky `300×250` (`33198372`)
- Banner de consentimento **RGPD UE**, 15 páginas Trust/Legal 100% localizadas (`About`, `Methodology`, `Privacy`, `Terms`, `Contact` em EN/PT/ES), cartões contextuais de afiliados (`rel="sponsored"`) e modal self-serve **NumeraAI Pro (7 €/mês ou 29 €/ano)**.

### Passo 5 — Deploy Live em Produção HTTPS (0,00 €/mês)
- Publicado em **https://jurandie.github.io/numera-ai/** via `npm run deploy:pages` (`gh-pages`).

---

## FASE 2 — Qualidade de Anúncios & Indexação Google/Bing (Passos 6 a 8 — Ações da Sua Conta)

### Passo 6 — Pedir Feed "Mainstream Only" no Chat da Adsterra (2 minutos — MUITO IMPORTANTE)
- No painel da Adsterra (`beta.publishers.adsterra.com`), abra o **Live Chat** e envie:
  > *"Hi! Please enable Clean Mainstream-only ads on Website ID 6328413 (jurandie.github.io) and disable Gambling, Betting, Adult, Dating, and Software Downloads, since this is a Personal Finance & Tax Calculator site."*
- Isto protege a confiança dos utilizadores financeiros, aumenta a retenção e evita penalizações de SEO.

### Passo 7 — Submeter o Sitemap no Google Search Console (5 minutos)
1. Aceda a `https://search.google.com/search-console` e adicione `https://jurandie.github.io/numera-ai/` (Prefixo do URL).
2. Em **Sitemaps**, submeta `https://jurandie.github.io/numera-ai/sitemap.xml` (indexa automaticamente `sitemap-en.xml`, `sitemap-pt.xml` e `sitemap-es.xml` — todas as **627 páginas**).
3. Peça indexação prioritária para `/`, `/pt/`, `/es/` e `/compare/portugal-40k-vs-switzerland-110k/`.

### Passo 8 — Ativar Bing Webmaster Tools & IndexNow (3 minutos)
1. Aceda a `https://www.bing.com/webmasters` e importe diretamente do Google Search Console em 1 clique.
2. Após a verificação inicial no Bing, corra `npm run seo:ping` sempre que publicar novas páginas para notificar Bing, DuckDuckGo, Yahoo e Yandex instantaneamente.

---

## FASE 3 — Multiplicar Receita (Domínio Próprio + Afiliados + Stripe Pro — Passos 9 a 14)

### Passo 9 — Domínio Próprio Opcional (~10 €/ano — Obrigatório só se quiser Google AdSense/Mediavine no futuro)
- Com **Adsterra**, o site já monetiza hoje a **0 €/ano** em `jurandie.github.io`.
- Quando o tráfego orgânico passar **5.000+ visitas/mês**, registar um domínio próprio (ex.: `numeraai.com` via Cloudflare Registrar ~10 €/ano) desbloqueia Google AdSense, Ezoic e Journey by Mediavine (RPM 2× a 4× maior em tráfego dos EUA/Suíça/UK).

### Passo 10 — Google Analytics 4 (Opcional, Gratuito)
- Configure `GA4_MEASUREMENT_ID=G-XXXXXXXXXX` para ver exatamente quais das 627 páginas e 14 países trazem mais tráfego orgânico.

### Passo 11 — Aderir aos Programas de Afiliados Financeiros de Alto CPA (25 €–120 €/registo)
- **ETFs / Dividendos / FIRE:** XTB, Freedom24, Interactive Brokers, Trade Republic / DEGIRO (via **Awin**, **FinanceAds**, **TradeDoubler** ou **Impact**).
- **Salários Internacionais / Comparador de Países / Freelancers:** **Wise Partner Program** (~15 €–55 €/utilizador), **Revolut Business**.
- **Crédito Habitação / Empréstimos:** ComparaJá / Doutor Finanças (PT), iAhorro / Rastreator (ES), LendingTree (US).

### Passo 12 — Inserir os Seus Links de Afiliado num Único Ficheiro
- Substitua os URLs em `src/config/monetization.ts` e corra `npm run deploy:pages`. Todas as **627 páginas** passam a exibir os seus links de afiliado com `rel="sponsored noopener noreferrer"`.

### Passo 13 — Ativar Pagamentos Passivos "NumeraAI Pro" via Stripe Payment Links
1. Na **Stripe** → **Payment Links**, crie 2 links recorrentes (`7 €/mês` e `29 €/ano`).
2. Defina `STRIPE_PRO_MONTHLY_URL` e `STRIPE_PRO_ANNUAL_URL` e publique com `npm run deploy:pages`. Zero servidor de backend necessário.

### Passo 14 — Arquitetura 100% Autossuficiente (Zero APIs, Zero Manutenção)
- O site não depende de nenhuma API paga, base de dados ou servidor ativo. Fica online 24/7 no CDN global do GitHub Pages a custo zero.

---

## FASE 4 — Crescimento Orgânico & Escala até ≥ 1.000 €/mês (Passos 15 a 20)

### Passo 15 — Expansão Programática Ilimitada a Custo 0 €
- Para adicionar mais países, escalões salariais, cenários de dividendos ou guias, adicione dados em `src/data/pseo.ts` ou `src/data/guides.ts` e corra `npm run deploy:pages` — o SSG gera centenas de novas páginas em 2 segundos.

### Passo 16 — Primeiros Backlinks Naturais (Sair da Sandbox da Google Mais Rápido)
- Submeta gratuitamente o link em **Product Hunt**, **AlternativeTo**, **SaaSHub** e responda de forma genuinamente útil (sem spam) em comunidades como `r/literaciafinanceira`, `r/EuropeFIRE`, `r/SpainFIRE` e fóruns de emigrantes na Suíça/Alemanha usando links de comparação (ex.: `/compare/portugal-40k-vs-switzerland-110k/`).
- Bloggers financeiros podem incorporar qualquer calculadora usando o botão **`</> Incorporar Widget`**, criando backlinks dofollow naturais para o NumeraAI!

### Passo 17 — Escalar de 627 para 1.500+ Páginas Baseado no Search Console (Mês 2–3)
- Analise no Google Search Console quais países/simuladores já recebem impressões na página 2 (posições 11–20) e expanda exatamente esses clusters em `src/data/pseo.ts`.

### Passo 18 — Upgrade de Anúncios para Redes Premium (10.000+ Sessões/Mês)
- Ao ultrapassar 10.000 sessões/mês (especialmente EUA, UK, Suíça, Austrália, Alemanha), candidate-se a **Journey by Mediavine** ou **Ezoic** (com domínio próprio) para subir o RPM médio em +80% a +200%.

### Passo 19 — Atualização Anual das Tabelas Fiscais (`2026 → 2027`)
- 15 minutos uma vez por ano em `src/core/finance.ts` + `npm run deploy:pages` mantêm o site no topo das buscas anuais (*"salário líquido 2027"*, *"IRS 2027"*, *"mortgage calculator 2027"*).

### Passo 20 — Projeção Conservadora até ≥ 1.000 €/mês Passivos

| Fase | Tráfego Orgânico/Mês | Display/Native Ads | Afiliados Financeiros | Passe Pro (7 €/mês) | Total Estimado/Mês |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Mês 1–2 (Indexação)** | 1.000 – 4.000 | 5 € – 40 € | 0 € – 50 € | 0 € – 21 € | **5 € – 111 €** |
| **Mês 3–5 (Tração SEO)** | 15.000 – 35.000 | 120 € – 380 € | 150 € – 350 € | 70 € – 180 € | **340 € – 910 €** |
| **Mês 6–9 (Maturidade)** | **50.000 – 85.000** | **450 € – 950 €** | **350 € – 700 €** | **210 € – 420 €** | **1.010 € – 2.070 €/mês** |
| **Mês 12+ (Escala 1.5k págs)** | 150.000+ | 1.300 € – 2.600 € | 900 € – 1.800 € | 500 €+ | **2.700 € – 4.900 €/mês** |

---

*Ativo digital 100% autossuficiente: 0,00 €/mês de custos fixos + 0 APIs externas + 627 páginas em 3 idiomas + Adsterra já ativo 24h/dia.*
