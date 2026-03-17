document.addEventListener("DOMContentLoaded", () => {
  const mainPanel = document.getElementById("main-panel");
  const settingsPanel = document.getElementById("settings-panel");
  const noKeyBanner = document.getElementById("no-key-banner");
  const optimizeBtn = document.getElementById("optimize-btn");
  const itemDescription = document.getElementById("item-description");
  const categorySelect = document.getElementById("category-select");
  const loading = document.getElementById("loading");
  const errorMsg = document.getElementById("error-msg");
  const results = document.getElementById("results");
  const apiKeyInput = document.getElementById("api-key-input");
  const saveKeyBtn = document.getElementById("save-key-btn");
  const keyStatus = document.getElementById("key-status");

  // Check API key on load
  checkApiKey();

  // Navigation
  document.getElementById("settings-btn").addEventListener("click", showSettings);
  document.getElementById("setup-key-btn")?.addEventListener("click", showSettings);
  document.getElementById("back-btn").addEventListener("click", showMain);

  // Save API key
  saveKeyBtn.addEventListener("click", async () => {
    const key = apiKeyInput.value.trim();
    if (!key) {
      showKeyStatus("Ange en API-nyckel.", "error");
      return;
    }
    await chrome.storage.sync.set({ openai_api_key: key });
    showKeyStatus("API-nyckel sparad!", "success");
    setTimeout(() => {
      showMain();
      checkApiKey();
    }, 1000);
  });

  // Optimize
  optimizeBtn.addEventListener("click", async () => {
    const description = itemDescription.value.trim();
    if (!description) {
      showError("Ange en beskrivning av din vara.");
      return;
    }

    hideError();
    results.style.display = "none";
    loading.style.display = "flex";
    optimizeBtn.disabled = true;

    chrome.runtime.sendMessage(
      {
        type: "OPTIMIZE_LISTING",
        data: {
          itemDescription: description,
          category: categorySelect.value,
        },
      },
      (response) => {
        loading.style.display = "none";
        optimizeBtn.disabled = false;

        if (chrome.runtime.lastError) {
          showError("Kunde inte kommunicera med tillägget.");
          return;
        }

        if (!response?.success) {
          const errorMessages = {
            NO_API_KEY: "Ingen API-nyckel konfigurerad. Gå till inställningar.",
            INVALID_API_KEY: "Ogiltig API-nyckel. Kontrollera din nyckel.",
            RATE_LIMIT: "För många förfrågningar. Vänta en stund.",
          };
          showError(errorMessages[response?.error] || response?.error || "Ett oväntat fel uppstod.");
          return;
        }

        displayResults(response.data);
      }
    );
  });

  // Copy buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      const text = document.getElementById(targetId)?.textContent || "";
      navigator.clipboard.writeText(text).then(() => {
        const original = btn.textContent;
        btn.textContent = "\u2713";
        setTimeout(() => (btn.textContent = original), 1500);
      });
    });
  });

  function checkApiKey() {
    // With proxy mode, no API key is needed — hide the banner by default
    chrome.storage.sync.get(["openai_api_key", "use_proxy"], (result) => {
      const hasKey = !!result.openai_api_key;
      const useProxy = result.use_proxy !== false;
      // Only show banner if proxy is disabled AND no key is set
      noKeyBanner.style.display = (!useProxy && !hasKey) ? "flex" : "none";
    });
  }

  function showSettings() {
    mainPanel.style.display = "none";
    settingsPanel.style.display = "block";
    chrome.storage.sync.get("openai_api_key", (result) => {
      if (result.openai_api_key) {
        apiKeyInput.value = result.openai_api_key;
      }
    });
  }

  function showMain() {
    settingsPanel.style.display = "none";
    mainPanel.style.display = "block";
    keyStatus.style.display = "none";
  }

  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = "block";
  }

  function hideError() {
    errorMsg.style.display = "none";
  }

  function showKeyStatus(msg, type) {
    keyStatus.textContent = msg;
    keyStatus.className = `status-msg ${type}`;
    keyStatus.style.display = "block";
  }

  function displayResults(data) {
    results.style.display = "block";

    document.getElementById("result-title").textContent = data.title || "";
    document.getElementById("result-description").textContent = data.description || "";
    document.getElementById("result-price").textContent = data.suggested_price
      ? `${data.suggested_price} kr`
      : "—";

    const tagsContainer = document.getElementById("result-tags");
    tagsContainer.innerHTML = "";
    (data.tags || []).forEach((tag) => {
      const span = document.createElement("span");
      span.className = "tag";
      span.textContent = tag;
      tagsContainer.appendChild(span);
    });

    const tipsList = document.getElementById("result-tips");
    tipsList.innerHTML = "";
    (data.tips || []).forEach((tip) => {
      const li = document.createElement("li");
      li.textContent = tip;
      tipsList.appendChild(li);
    });

    results.scrollIntoView({ behavior: "smooth" });
  }
});
