document.addEventListener('DOMContentLoaded', () => {
  const elements = {
    analyzeBtn: document.getElementById('analyze-btn'),
    compareToggle: document.getElementById('compare-toggle'),
    focusToggle: document.getElementById('focus-toggle'),
    overlayToggle: document.getElementById('overlay-toggle')
  };

  chrome.storage.local.get(['focusEnabled', 'overlayEnabled', 'neural_compare_active'], (res) => {
    elements.focusToggle.checked = !!res.focusEnabled;
    elements.overlayToggle.checked = !!res.overlayEnabled;
    elements.compareToggle.checked = !!res.neural_compare_active;
  });

  elements.analyzeBtn.onclick = async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    // Move current "active" data to "previous" before updating
    const current = await chrome.storage.local.get(["omni_bridge_data"]);
    if (current.omni_bridge_data) {
      await chrome.storage.local.set({ "previous_tab_data": current.omni_bridge_data });
    }
    await chrome.storage.local.set({ "omni_bridge_data": { title: tab.title } });
    elements.analyzeBtn.innerText = "CONTEXT CAPTURED ✅";
    setTimeout(() => { elements.analyzeBtn.innerText = "CAPTURE PAGE CONTEXT"; }, 2000);
  };

  elements.compareToggle.onchange = (e) => chrome.storage.local.set({ neural_compare_active: e.target.checked });
  elements.focusToggle.onchange = (e) => {
    chrome.storage.local.set({ focusEnabled: e.target.checked });
    chrome.tabs.query({active: true, currentWindow: true}, (t) => chrome.tabs.sendMessage(t[0].id, {action: "TOGGLE_FOCUS", enabled: e.target.checked}));
  };
  elements.overlayToggle.onchange = (e) => {
    chrome.storage.local.set({ overlayEnabled: e.target.checked });
    chrome.tabs.query({active: true, currentWindow: true}, (t) => chrome.tabs.sendMessage(t[0].id, {action: "TOGGLE_OVERLAY", enabled: e.target.checked}));
  };
});