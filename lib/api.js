// API Configuration
const PROXY_API_URL = "https://tradera-optimizer-api.vercel.app/api/analyze";
const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = "gpt-4.1-nano"; // Cheapest OpenAI model: $0.10/M input, $0.40/M output. Perfect for structured JSON tasks.

async function getSettings() {
  const result = await chrome.storage.sync.get(["openai_api_key", "use_proxy"]);
  return {
    apiKey: result.openai_api_key || null,
    useProxy: result.use_proxy !== false, // Default: use proxy
  };
}

// --- Proxy API (default, no key needed) ---

async function callProxy(type, data) {
  const response = await fetch(PROXY_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, data }),
  });

  if (response.status === 429) {
    const err = await response.json().catch(() => ({}));
    throw new Error("RATE_LIMIT");
  }

  if (!response.ok) {
    throw new Error(`API-fel: ${response.status}`);
  }

  const result = await response.json();
  if (!result.success) {
    throw new Error(result.error || "Okänt fel");
  }

  return result.data;
}

// --- Direct OpenAI API (for users with own key) ---

async function callOpenAI(systemPrompt, userPrompt, apiKey) {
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
      max_tokens: 500,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    if (response.status === 401) throw new Error("INVALID_API_KEY");
    if (response.status === 429) throw new Error("RATE_LIMIT");
    throw new Error(`API-fel: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;
  if (!content) throw new Error("Tomt svar från AI");

  return JSON.parse(content);
}

// --- Public API ---

async function estimatePrice({ title, description, category, currentPrice }) {
  const settings = await getSettings();

  if (settings.useProxy && !settings.apiKey) {
    // Use proxy (free tier, no key needed)
    return callProxy("estimate", { title, description, category, currentPrice });
  }

  // Use direct OpenAI
  if (!settings.apiKey) throw new Error("NO_API_KEY");

  const systemPrompt = `Du är en expert på svenska andrahandsmarknaden, specifikt Tradera. Analysera denna annons och ge en prisuppskattning.

Svara ALLTID med giltig JSON i detta format:
{
  "estimated_low": number,
  "estimated_high": number,
  "confidence": "hög" | "medel" | "låg",
  "assessment": "bra_pris" | "marknadspris" | "dyrt" | "riktigt_fynd",
  "reasoning": "kort förklaring på svenska (max 2 meningar)"
}`;

  const userPrompt = `Annons: ${title}
Beskrivning: ${(description || "Ingen beskrivning").substring(0, 500)}
Kategori: ${category || "Okänd"}
Nuvarande pris/bud: ${currentPrice || "Ej angivet"}`;

  return callOpenAI(systemPrompt, userPrompt, settings.apiKey);
}

async function optimizeListing({ itemDescription, category }) {
  const settings = await getSettings();

  if (settings.useProxy && !settings.apiKey) {
    return callProxy("optimize", { itemDescription, category });
  }

  if (!settings.apiKey) throw new Error("NO_API_KEY");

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

  return callOpenAI(systemPrompt, userPrompt, settings.apiKey);
}

export { getSettings as getApiKey, estimatePrice, optimizeListing };
