const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = "gpt-4o";

async function getApiKey() {
  const result = await chrome.storage.sync.get("openai_api_key");
  return result.openai_api_key || null;
}

async function callOpenAI(systemPrompt, userPrompt) {
  const apiKey = await getApiKey();
  if (!apiKey) {
    throw new Error("NO_API_KEY");
  }

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    if (response.status === 401) throw new Error("INVALID_API_KEY");
    if (response.status === 429) throw new Error("RATE_LIMIT");
    throw new Error(error.error?.message || `API-fel: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;
  if (!content) throw new Error("Tomt svar från AI");

  return JSON.parse(content);
}

async function estimatePrice({ title, description, category, currentPrice }) {
  const systemPrompt = `Du är en expert på svenska andrahandsmarknaden, specifikt Tradera. Analysera denna annons och ge en prisuppskattning.

Svara ALLTID med giltig JSON i detta format:
{
  "estimated_low": number,
  "estimated_high": number,
  "confidence": "hög" | "medel" | "låg",
  "assessment": "bra_pris" | "marknadspris" | "dyrt" | "riktigt_fynd",
  "reasoning": "kort förklaring på svenska"
}`;

  const userPrompt = `Annons: ${title}
Beskrivning: ${description || "Ingen beskrivning"}
Kategori: ${category || "Okänd"}
Nuvarande pris/bud: ${currentPrice || "Ej angivet"}`;

  return callOpenAI(systemPrompt, userPrompt);
}

async function optimizeListing({ itemDescription, category }) {
  const systemPrompt = `Du är en expert på att skriva säljande annonser för Tradera (svensk auktionssajt). Optimera denna annons för maximal synlighet och försäljning.

Svara ALLTID med giltig JSON i detta format:
{
  "title": "SEO-optimerad titel (max 80 tecken, inkludera relevanta sökord)",
  "description": "Engagerande beskrivning med relevanta sökord och detaljer",
  "suggested_price": number,
  "tags": ["tag1", "tag2", "tag3"],
  "tips": ["tips för bättre annons"]
}`;

  const userPrompt = `Vara: ${itemDescription}
Kategori: ${category || "Övrigt"}`;

  return callOpenAI(systemPrompt, userPrompt);
}

export { getApiKey, estimatePrice, optimizeListing };
