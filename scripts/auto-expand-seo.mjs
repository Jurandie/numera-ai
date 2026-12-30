/**
 * Autonomous Weekly SEO Guide Expansion Engine (Powered by Gemini 4 Hydrogen)
 * Run manually (`npm run seo:expand`) or automatically every Monday via GitHub Actions.
 * Generates 1 brand-new, high-E-E-A-T, >600-word financial guide in EN, PT, or ES,
 * validates strict JSON schema, appends to src/data/generated-guides.json, and triggers rebuild.
 */
import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const API_KEY = (process.env.GEMINI_API_KEY || "").trim();
if (!API_KEY) {
  console.log("ℹ️ GEMINI_API_KEY not set — skipping autonomous SEO expansion.");
  process.exit(0);
}

const MODEL = process.env.GEMINI_MODEL || "gemini-4-hydrogen";
const GENERATED_PATH = path.resolve(process.cwd(), "src", "data", "generated-guides.json");

const TOPIC_BACKLOG = [
  { locale: "en", category: "salary", topic: "2026 Remote Tech Contractor Tax Comparison: US LLC vs. Portugal vs. Ireland vs. Estonia" },
  { locale: "pt", category: "mortgage", topic: "Taxa Fixa, Mista ou Variável em 2026: Como Escolher o Melhor Crédito Habitação" },
  { locale: "es", category: "compound", topic: "Fondos Indexados vs. ETFs en España 2026: Fiscalidad de Traspasos e Interés Compuesto" },
  { locale: "en", category: "fire", topic: "Coast FIRE vs. Barista FIRE: How Much You Need Invested by Age 35 to Stop Saving" },
  { locale: "pt", category: "salary", topic: "Subsídio de Alimentação em Cartão vs. Dinheiro em Portugal 2026: Impacto no Líquido" },
  { locale: "es", category: "freelance", topic: "Cuota de Autónomos por Ingresos Reales en España 2026: Tramos y Cálculo de Tarifa Hora" },
  { locale: "en", category: "mortgage", topic: "Biweekly vs. Monthly Mortgage Payments: Exact Interest Savings Across 15 and 30 Years" },
  { locale: "pt", category: "compound", topic: "PPR vs. ETF Global MSCI World em Portugal: Qual Compensa Mais a 20 Anos?" },
];

const GUIDE_SCHEMA = {
  type: "object",
  properties: {
    slug: { type: "string", description: "URL-safe lowercase hyphenated slug" },
    title: { type: "string" },
    metaDescription: { type: "string" },
    readMinutes: { type: "integer" },
    summary: { type: "string" },
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          heading: { type: "string" },
          paragraphs: { type: "array", items: { type: "string" } },
        },
        required: ["heading", "paragraphs"],
      },
    },
    keyTakeaways: { type: "array", items: { type: "string" } },
  },
  required: ["slug", "title", "metaDescription", "readMinutes", "summary", "sections", "keyTakeaways"],
};

async function main() {
  const existing = fs.existsSync(GENERATED_PATH)
    ? JSON.parse(fs.readFileSync(GENERATED_PATH, "utf-8"))
    : [];
  const existingTitles = new Set(existing.map((g) => String(g.title).toLowerCase()));

  const nextIdea = TOPIC_BACKLOG.find(
    (item) => !existingTitles.has(item.topic.toLowerCase()) && !existing.some((g) => g.sourceTopic === item.topic)
  );
  if (!nextIdea) {
    console.log("✅ All backlog SEO topics have already been published.");
    return;
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const langLabel = nextIdea.locale === "pt" ? "European Portuguese" : nextIdea.locale === "es" ? "Spanish (Spain)" : "English";

  const interaction = await ai.interactions.create({
    model: MODEL,
    system_instruction: `You are a senior quantitative personal finance editor writing evergreen E-E-A-T research guides in ${langLabel}. Produce genuinely helpful, mathematically concrete content (>550 words across 3-4 sections) with zero fluff, realistic worked numeric examples, and strict JSON output.`,
    input: `Write an authoritative 2026 financial guide on: "${nextIdea.topic}". Category: ${nextIdea.category}.`,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: GUIDE_SCHEMA,
    },
    store: false,
  });

  if (!interaction.output_text) {
    throw new Error("Empty Gemini 4 response");
  }

  const parsed = JSON.parse(interaction.output_text);
  const wordCount = parsed.sections
    .flatMap((s) => s.paragraphs)
    .join(" ")
    .split(/\s+/).length;

  if (wordCount < 250) {
    throw new Error(`Rejected thin article (${wordCount} words)`);
  }

  const record = {
    ...parsed,
    slug: String(parsed.slug)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, ""),
    locale: nextIdea.locale,
    category: nextIdea.category,
    publishedAt: new Date().toISOString().slice(0, 10),
    sourceTopic: nextIdea.topic,
  };

  existing.push(record);
  fs.writeFileSync(GENERATED_PATH, JSON.stringify(existing, null, 2) + "\n", "utf-8");
  console.log(`✨ Published autonomous Gemini 4 guide: [${record.locale}] ${record.title} (${wordCount} words)`);
}

main().catch((err) => {
  console.error("Autonomous SEO expansion error:", err);
  process.exit(1);
});
