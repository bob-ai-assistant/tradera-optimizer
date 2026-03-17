import { estimatePrice, optimizeListing, getApiKey } from "../lib/api.js";

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "ESTIMATE_PRICE") {
    estimatePrice(message.data)
      .then((result) => sendResponse({ success: true, data: result }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.type === "OPTIMIZE_LISTING") {
    optimizeListing(message.data)
      .then((result) => sendResponse({ success: true, data: result }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.type === "CHECK_API_KEY") {
    getApiKey()
      .then((key) => sendResponse({ hasKey: !!key }))
      .catch(() => sendResponse({ hasKey: false }));
    return true;
  }
});
