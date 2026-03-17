(function () {
  "use strict";

  if (document.getElementById("tradera-optimizer-panel")) return;

  function extractListingData() {
    const title =
      document.querySelector("h1")?.textContent?.trim() ||
      document.querySelector('[data-testid="item-title"]')?.textContent?.trim() ||
      "";

    const priceEl =
      document.querySelector('[data-testid="current-price"]') ||
      document.querySelector('[class*="Price"]') ||
      document.querySelector('[class*="price"]');
    const currentPrice = priceEl?.textContent?.trim() || "";

    const descriptionEl =
      document.querySelector('[data-testid="item-description"]') ||
      document.querySelector('[class*="description"]') ||
      document.querySelector('[class*="Description"]');
    const description = descriptionEl?.textContent?.trim().slice(0, 500) || "";

    const breadcrumbs = document.querySelectorAll('[class*="breadcrumb"] a, nav a');
    const category = breadcrumbs.length > 1
      ? breadcrumbs[breadcrumbs.length - 1]?.textContent?.trim()
      : "";

    const images = document.querySelectorAll(
      '[class*="gallery"] img, [class*="image"] img, [data-testid*="image"] img'
    );

    const sellerEl =
      document.querySelector('[data-testid="seller-name"]') ||
      document.querySelector('[class*="seller"] a') ||
      document.querySelector('[class*="Seller"] a');
    const seller = sellerEl?.textContent?.trim() || "";

    return {
      title,
      currentPrice,
      description,
      category,
      imageCount: images.length,
      seller,
    };
  }

  function createPanel() {
    const panel = document.createElement("div");
    panel.id = "tradera-optimizer-panel";
    panel.innerHTML = `
      <div class="to-header">
        <span class="to-logo">&#128269; Tradera Optimizer</span>
        <button class="to-close" title="Stäng">&times;</button>
      </div>
      <div class="to-body">
        <div class="to-loading">
          <div class="to-spinner"></div>
          <p>Analyserar...</p>
        </div>
        <div class="to-result" style="display:none">
          <div class="to-price-range"></div>
          <div class="to-confidence"></div>
          <div class="to-assessment"></div>
          <div class="to-reasoning"></div>
        </div>
        <div class="to-error" style="display:none"></div>
      </div>
      <div class="to-footer">
        <button class="to-retry" style="display:none">Försök igen</button>
      </div>
    `;

    document.body.appendChild(panel);

    panel.querySelector(".to-close").addEventListener("click", () => {
      panel.style.display = "none";
    });

    panel.querySelector(".to-retry").addEventListener("click", () => {
      analyze();
    });

    return panel;
  }

  function showLoading(panel) {
    panel.querySelector(".to-loading").style.display = "flex";
    panel.querySelector(".to-result").style.display = "none";
    panel.querySelector(".to-error").style.display = "none";
    panel.querySelector(".to-retry").style.display = "none";
  }

  function showError(panel, message) {
    panel.querySelector(".to-loading").style.display = "none";
    panel.querySelector(".to-result").style.display = "none";
    const errorEl = panel.querySelector(".to-error");
    errorEl.style.display = "block";
    errorEl.textContent = message;
    panel.querySelector(".to-retry").style.display = "inline-block";
  }

  function showResult(panel, data) {
    panel.querySelector(".to-loading").style.display = "none";
    panel.querySelector(".to-error").style.display = "none";
    panel.querySelector(".to-retry").style.display = "none";
    const resultEl = panel.querySelector(".to-result");
    resultEl.style.display = "block";

    const assessmentLabels = {
      riktigt_fynd: { text: "Riktigt fynd!", class: "to-badge-green" },
      bra_pris: { text: "Bra pris", class: "to-badge-green" },
      marknadspris: { text: "Marknadspris", class: "to-badge-yellow" },
      dyrt: { text: "Dyrt", class: "to-badge-red" },
    };

    const confidenceLabels = {
      "hög": "Hög",
      "medel": "Medel",
      "låg": "Låg",
    };

    resultEl.querySelector(".to-price-range").innerHTML =
      `<span class="to-label">Uppskattat värde</span>
       <span class="to-price">${data.estimated_low} - ${data.estimated_high} kr</span>`;

    const conf = confidenceLabels[data.confidence] || data.confidence;
    resultEl.querySelector(".to-confidence").innerHTML =
      `<span class="to-label">Tillförlitlighet</span>
       <span class="to-conf-badge">${conf}</span>`;

    const assessment = assessmentLabels[data.assessment] || {
      text: data.assessment,
      class: "to-badge-yellow",
    };
    resultEl.querySelector(".to-assessment").innerHTML =
      `<span class="${assessment.class}">${assessment.text}</span>`;

    if (data.reasoning) {
      resultEl.querySelector(".to-reasoning").innerHTML =
        `<p class="to-reasoning-text">${data.reasoning}</p>`;
    }
  }

  function analyze() {
    const panel = document.getElementById("tradera-optimizer-panel");
    const listingData = extractListingData();

    if (!listingData.title) {
      showError(panel, "Kunde inte hitta annonsinformation på denna sida.");
      return;
    }

    showLoading(panel);

    chrome.runtime.sendMessage(
      { type: "ESTIMATE_PRICE", data: listingData },
      (response) => {
        if (chrome.runtime.lastError) {
          showError(panel, "Kunde inte kommunicera med tillägget.");
          return;
        }
        if (!response?.success) {
          const errorMessages = {
            NO_API_KEY: "Ingen API-nyckel konfigurerad. Klicka på tilläggsikonen för att ange din OpenAI API-nyckel.",
            INVALID_API_KEY: "Ogiltig API-nyckel. Kontrollera din nyckel i inställningarna.",
            RATE_LIMIT: "För många förfrågningar. Vänta en stund och försök igen.",
          };
          showError(panel, errorMessages[response?.error] || response?.error || "Ett oväntat fel uppstod.");
          return;
        }
        showResult(panel, response.data);
      }
    );
  }

  const panel = createPanel();
  analyze();
})();
