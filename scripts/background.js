chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "CALL_GEMINI") {
    chrome.storage.local.get("geminiApiKey").then(({ geminiApiKey }) => {
      if (!geminiApiKey) {
        sendResponse({ success: false, error: "Configure a Gemini API key in extension storage." });
        return;
      }
      const url = `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent`;
    
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiApiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: request.prompt }] }]
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          sendResponse({ success: false, error: data.error.message });
        } else if (data.candidates && data.candidates[0].content) {
          sendResponse({ success: true, answer: data.candidates[0].content.parts[0].text });
        } else {
          sendResponse({ success: false, error: "Malformed API response" });
        }
      })
      .catch(err => {
        sendResponse({ success: false, error: "Network Error: " + err.message });
      });

    }).catch(() => sendResponse({ success: false, error: "Could not read extension settings." }));

    return true; // Keeps the channel open for the async fetch
  }
});