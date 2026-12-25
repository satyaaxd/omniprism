function applyFocusMode(enable) {
  const styleId = "omni-focus-core";
  let existingStyle = document.getElementById(styleId);
  if (enable) {
    if (existingStyle) return;
    const style = document.createElement('style');
    style.id = styleId;
    const isYT = window.location.hostname.includes('youtube.com');
    style.innerHTML = isYT ? 
      `#secondary, #comments { display: none !important; } #primary { max-width: 100% !important; }` :
      `nav, footer, aside, .ads { display: none !important; } body { background: #0f172a !important; color: #cbd5e1 !important; }`;
    document.head.appendChild(style);
  } else if (existingStyle) { existingStyle.remove(); }
}

function toggleOverlay(enable) {
  const overlayId = "omni-root";
  let existing = document.getElementById(overlayId);

  if (enable) {
    if (existing) return;
    const root = document.createElement('div');
    root.id = overlayId;
    root.style = "position:fixed; bottom:30px; right:30px; z-index:2147483647;";
    const shadow = root.attachShadow({mode: 'open'});
    
    shadow.innerHTML = `
      <style>
        .fab { width: 55px; height: 55px; border-radius: 50%; background: #38bdf8; color: #0f172a; font-size: 22px; font-weight: 900; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 15px rgba(56, 189, 248, 0.5); border: 3px solid #0f172a; }
        .panel { display: none; position: absolute; bottom: 75px; right: 0; width: 340px; background: #1e293b; border: 1px solid #38bdf8; border-radius: 16px; padding: 20px; color: white; box-shadow: 0 15px 35px rgba(0,0,0,0.6); font-family: sans-serif; }
        .panel.open { display: block; animation: slideUp 0.3s ease; }
        .chat-area { max-height: 250px; overflow-y: auto; margin-bottom: 15px; font-size: 13px; color: #cbd5e1; border-bottom: 1px solid #334155; padding-bottom: 10px; line-height: 1.5; white-space: pre-wrap; }
        input { width: 100%; background: #0f172a; border: 1px solid #334155; padding: 12px; border-radius: 10px; color: white; box-sizing: border-box; margin-bottom: 10px; outline: none; }
        button { width: 100%; background: #38bdf8; border: none; padding: 12px; border-radius: 10px; cursor: pointer; font-weight: 800; color: #0f172a; text-transform: uppercase; font-size: 11px; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      </style>
      <div class="panel" id="omni-panel">
        <div style="font-size: 9px; color: #fbbf24; font-weight: bold; margin-bottom: 5px;">TITAN NEURAL ENGINE</div>
        <div class="chat-area" id="chat-box">Alchemist Ready. Try "summarize" or "compare this".</div>
        <input type="text" id="user-query" placeholder="Ask about this page...">
        <button id="ask-btn">ALCHEMIZE</button>
      </div>
      <div class="fab">O</div>
    `;

    const input = shadow.querySelector('#user-query');
    const chatBox = shadow.querySelector('#chat-box');
    input.addEventListener('keydown', (e) => e.stopPropagation());

    shadow.querySelector('.fab').onclick = () => shadow.querySelector('#omni-panel').classList.toggle('open');

    shadow.querySelector('#ask-btn').onclick = async () => {
      const val = input.value.trim().toLowerCase();
      if (!val) return;

      chatBox.innerHTML = "<em>Invoking Gemini...</em>";
      const store = await chrome.storage.local.get(["previous_tab_data", "neural_compare_active"]);
      
      let systemPrompt = `You are OmniPrism Titan. Context: Current page is "${document.title}". `;
      
      if (val.includes("summarize")) {
        systemPrompt += "Task: Provide a high-density executive summary of this page content.";
      } else if (val.includes("compare")) {
        if (store.neural_compare_active && store.previous_tab_data) {
          systemPrompt += `Task: Compare this current page with the memory of the previous page: "${store.previous_tab_data.title}". Find the connection.`;
        } else {
          chatBox.innerHTML = "Error: Enable 'Neural Bridge' in popup and capture context first!";
          return;
        }
      } else {
        systemPrompt += `User Request: ${val}`;
      }

      chrome.runtime.sendMessage({ action: "CALL_GEMINI", prompt: systemPrompt })
        .then((res) => {
          if (res && res.success) {
            chatBox.innerHTML = res.answer;
          } else {
            chatBox.innerHTML = `<span style="color:#f87171">Error: ${res ? res.error : 'No response from background'}</span>`;
          }
        })
        .catch((err) => {
          chatBox.innerHTML = `<span style="color:#f87171">Error: ${err.message}</span>`;
        });
      input.value = "";
    };

    document.documentElement.appendChild(root);
  } else if (existing) { existing.remove(); }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "GET_PAGE_DATA") sendResponse({ title: document.title });
  if (request.action === "TOGGLE_FOCUS") applyFocusMode(request.enabled);
  if (request.action === "TOGGLE_OVERLAY") toggleOverlay(request.enabled);
});

chrome.storage.local.get(['focusEnabled', 'overlayEnabled'], (res) => {
  if (res.focusEnabled) applyFocusMode(true);
  if (res.overlayEnabled) toggleOverlay(true);
});