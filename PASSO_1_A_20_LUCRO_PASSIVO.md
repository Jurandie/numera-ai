# NumeraAI — Plano Completo Passo 1 ao Passo 20 para Renda Mensal Passiva na Web

Este manual cobre **todas as 20 etapas completas** — desde o código e deploy em produção (já concluídos automaticamente) até à indexação Google/Bing, aprovação no Google AdSense, ativação de afiliados financeiros de alto RPM, Passe Pro Stripe e crescimento semanal autónomo com IA.

> **Transparência Financeira Obrigatória:** Nenhum website pode *garantir* lucro instantâneo sem tráfego. O que o **NumeraAI** faz é colocar uma máquina 100% web, com **custo fixo de 0 €/mês**, a atacar **210+ palavras-chave financeiras de altíssimo RPM em EN/PT/ES** com 3 fontes de receita passiva empilhadas (Ads + Afiliados + Pro). Depois das configurações únicas abaixo (~30–45 minutos de conta pessoal, que apenas o titular legal pode assinar), o site cresce e monetiza autonomamente.

---

## FASE 1 — Fundação & Produção (Passos 1 a 5 — JÁ CONCLUÍDOS POR IA)

### Passo 1 — Seleção de Nicho de Maior RPM da Web
- Nicho escolhido: **Finanças Pessoais, Impostos Salariais (10 países), Crédito Habitação, Juros Compostos, Reforma FIRE, Freelancers e IVA** em **Inglês (Tier-1 EUA/UK/CA/UE: RPM 15 €–40 €)** + **Português (PT/BR)** + **Espanhol (ES/LATAM)**.

### Passo 2 — Motor Matemático & Fiscal de 2026 (Zero Custo por Visita)
- 8 calculadoras reais executadas 100% no browser (`src/core/finance.ts`) com tabelas progressivas de 10 países, stress test Euribor +1%/+2%, inflação real, gráficos SVG, CSV e PDF — **custo de servidor e API = 0,00 € por visita**.

### Passo 3 — SEO Programático Pré-Renderizado (210+ Páginas HTML Estáticas)
- Gerador SSG (`src/ssg/build.ts`) que pré-calcula números reais diretamente no HTML de cada página (evitando penalização de "thin content" da Google), com Schema `WebApplication`, `FAQPage`, `Article`, `canonical`, `hreflang` (EN/PT/ES), `sitemap.xml`, `robots.txt` e `ads.txt`.

### Passo 4 — Infraestrutura de Monetização & Conformidade RGPD/AdSense
- Slots de anúncios sem layout shift (`CLS = 0`), banner de consentimento **RGPD UE**, 15 páginas obrigatórias de confiança E-E-A-T (`About`, `Methodology`, `Privacy`, `Terms`, `Contact` nos 3 idiomas), cartões de afiliados contextuais (`rel="sponsored"`) e modal self-serve **NumeraAI Pro (7 €/mês ou 29 €/ano)**.

### Passo 5 — Deploy Automático em Produção HTTPS (Custo 0 €/mês)
- Publicado em produção pública via **GitHub Pages** (`https://jurandie.github.io/numera-ai/`) com CI/CD automático (`.github/workflows/deploy-pages.yml`).

---

## FASE 2 — Domínio Próprio & Indexação Acelerada (Passos 6 a 8)

### Passo 6 — Registar Domínio Próprio (~10 €/ano — Altamente Recomendado para AdSense)
- O Google AdSense aprova domínios próprios raiz (ex.: `numeraai.com`, `numera-calc.com`, `calcnumera.eu`) muito mais rápido do que subdomínios `github.io`.
- Registe ao preço de custo (~9–10 €/ano) na **Cloudflare Registrar** ou **Porkbun**.
- Em GitHub → Repositório `numera-ai` → **Settings → Pages → Custom domain**, adicione o seu domínio e nos **Repository Variables** atualize:
  - `SITE_URL=https://oseudominio.com`
  - `BASE_PATH=` *(vazio)*

### Passo 7 — Submeter o Sitemap no Google Search Console (5 minutos)
1. Aceda a `https://search.google.com/search-console` e adicione a sua propriedade (URL ou domínio).
2. No menu esquerdo → **Sitemaps** → submeta `sitemap.xml` (contém todas as 210+ páginas).
3. Use a ferramenta **Inspeção de URL** para pedir indexação prioritária da homepage EN (`/`), PT (`/pt/`), ES (`/es/`) e 5 calculadoras principais.

### Passo 8 — Ativar Bing Webmaster Tools & IndexNow (3 minutos)
1. Aceda a `https://www.bing.com/webmasters` e importe diretamente do Google Search Console (1 clique!).
2. O ficheiro de verificação IndexNow já é gerado automaticamente no build; sempre que quiser notificar Bing/Yandex instantaneamente, corra `npm run seo:ping`.

---

## FASE 3 — Ativar as 3 Camadas de Renda Passiva (Passos 9 a 14)

### Passo 9 — Pedir Aprovação no Google AdSense (Camada 1: Display Ads)
1. Aceda a `https://adsense.google.com` com a sua conta Google, adicione o seu domínio e os seus dados fiscais/bancários.
2. Quando receber o seu **Publisher ID** (`ca-pub-XXXXXXXXXXXXXXXX`) e criar 4 unidades de anúncios responsivas (`top`, `mid`, `sidebar`, `bottom`):
3. No GitHub → **Settings → Secrets and variables → Actions → Variables**, adicione:
   - `ADSENSE_CLIENT_ID` = `ca-pub-XXXXXXXXXXXXXXXX`
   - `ADSENSE_SLOT_TOP` / `ADSENSE_SLOT_MID` / `ADSENSE_SLOT_SIDEBAR` / `ADSENSE_SLOT_BOTTOM`
4. Faça **Re-run** ao workflow `deploy-pages.yml` → o site publica automaticamente o `<script>` oficial do AdSense (com gating RGPD) e o ficheiro `ads.txt` validado!

### Passo 10 — Ativar Google Analytics 4 (Opcional, para medir páginas de maior lucro)
- Crie uma propriedade GA4 gratuita e coloque `GA4_MEASUREMENT_ID=G-XXXXXXXXXX` nas Variables do GitHub. Assim vê quais países e calculadoras trazem mais visitas.

### Passo 11 — Aderir aos Programas de Afiliados Financeiros de Alto CPA (Camada 2)
Estes programas pagam **25 € a 120 € por cada cliente registado**, multiplicando o rendimento do tráfego muito acima dos anúncios sozinhos:
- **Europa / Global (ETFs & Corretoras):** XTB, Freedom24, Interactive Brokers, Trade Republic / DEGIRO (via **Awin**, **TradeDoubler**, **FinanceAds** ou **Impact**).
- **Contas Multimoeda & Freelancers (Salário / Freelance):** **Wise Partner Program** (~15 €–55 €/utilizador), **Revolut Business Affiliate**.
- **Crédito Habitação & Empréstimos (PT/ES/UK/US):** ComparaJá / Doutor Finanças (PT), Rastreator / iAhorro (ES), LendingTree / Bankrate (US).

### Passo 12 — Inserir os Seus Links de Afiliado num Único Ficheiro
- Edite os 3 URLs em `src/config/monetization.ts` (`etf-brokers`, `mortgage-compare`, `multi-currency-bank`) e faça `git push`.
- Automaticamente, **todas as 210+ páginas** passam a exibir os seus links de afiliado com `rel="sponsored noopener noreferrer"`.

### Passo 13 — Ativar Pagamentos Passivos "NumeraAI Pro" na Stripe (Camada 3)
1. Na sua conta **Stripe** → **Payment Links** → crie 2 links recorrentes em EUR:
   - **Pro Mensal:** `7 €/mês`
   - **Pro Anual:** `29 €/ano`
2. Cole os 2 URLs nas Variables do GitHub (`STRIPE_PRO_MONTHLY_URL` e `STRIPE_PRO_ANNUAL_URL`) e faça re-deploy. Zero backend necessário para faturar!

### Passo 14 — (Opcional) Ligar o Worker Edge de IA Gemini 4 na Cloudflare (Custo 0 € até 100k req/dia)
Para que o botão **"Atualizar Análise IA"** use **Gemini 4 Hydrogen ao vivo** na nuvem:
```bash
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```
Depois coloque o URL gerado (`https://numera-ai-edge.<seu-subdominio>.workers.dev`) em `AI_API_ENDPOINT` nas Variables do GitHub!

---

## FASE 4 — Crescimento Orgânico em Piloto Automático (Passos 15 a 20)

### Passo 15 — Ligar o Robô Semanal Autónomo de Artigos SEO (Gemini 4 + GitHub Actions)
- No GitHub → **Settings → Secrets and variables → Actions → Secrets**, adicione `GEMINI_API_KEY`.
- A partir daí, **todas as segundas-feiras às 06:00 UTC**, o workflow `.github/workflows/auto-seo-publish.yml` acorda sozinho, pede ao **Gemini 4 Hydrogen** um novo guia financeiro aprofundado (>550 palavras), valida qualidade, recompila o site + `sitemap.xml` e publica em produção sem você tocar num botão!

### Passo 16 — Primeiros Backlinks Naturais de Arranque (Semana 1–2 — 1 única vez)
Para sair mais rápido da "sandbox" da Google:
- Submeta o site gratuitamente em diretórios legítimos: **Product Hunt**, **AlternativeTo**, **SaaSHub**, **Reddit** (`r/literaciafinanceira`, `r/EuropeFIRE`, `r/personalfinance` — partilhe quando alguém perguntar como simular IRS/Euribor, sem spam!).

### Passo 17 — Escalar de 210 para 1.000+ Páginas Programáticas (Mês 2)
- Olhe para o Google Search Console: descubra quais países/calculadoras já recebem impressões na página 2 da Google (posições 11–20).
- Adicione mais patamares de salário, montantes de crédito ou novos países (Suíça, Itália, Austrália, Bélgica) em `src/data/pseo.ts` — o gerador SSG cria centenas de novas páginas em 2 segundos.

### Passo 18 — Upgrade de AdSense para Redes Premium (Ezoic / Journey by Mediavine)
- Assim que atingir **10.000 sessões/mês** (especialmente em inglês EUA/UK/UE), candidate-se ao **Journey by Mediavine** ou **Ezoic**. O RPM médio costuma subir **+60% a +150%** face ao AdSense padrão.

### Passo 19 — Otimização Trimestral de RPM & Conversão (15 min / trimestre)
- Teste títulos de maior CTR no Google Search Console (ex.: atualizar o ano `2026` → `2027` nas tabelas fiscais).
- Destaque nas páginas de maior tráfego os parceiros afiliados que gerarem maior EPC (ganho por clique).

### Passo 20 — Escala Realista até ≥ 1.000 €/mês Passivos (Projeção Conservadora)

| Fase | Tráfego Orgânico/Mês | Ads (Blended EN+EU RPM ~10–15 €) | Afiliados Financeiros | Passe Pro (7 €/mês) | Total Estimado/Mês |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Mês 1–2 (Indexação)** | 1.000 – 4.000 | 10 € – 45 € | 0 € – 50 € | 0 € – 21 € | **10 € – 115 €** |
| **Mês 3–5 (Tração)** | 15.000 – 30.000 | 160 € – 380 € | 120 € – 300 € | 70 € – 180 € | **350 € – 860 €** |
| **Mês 6–9 (Maturidade)** | **45.000 – 75.000** | **500 € – 950 €** | **300 € – 600 €** | **210 € – 420 €** | **1.010 € – 1.970 €/mês** |
| **Mês 12+ (Escala 1k págs)** | 120.000+ | 1.400 € – 2.400 € | 800 € – 1.500 € | 500 €+ | **2.700 € – 4.400 €/mês** |

---

*Mantenha o foco na consistência técnica: 0 € de custos fixos + 210+ páginas úteis em 3 idiomas + expansão semanal automática com Gemini 4 = ativo digital composto que trabalha 24h/dia.*
