# Omniprism

Load the folder as an unpacked Chrome extension. To configure Gemini, open the extension service worker console and run `chrome.storage.local.set({ geminiApiKey: "YOUR_KEY" })`. Use your own key.

## What it does

Omniprism is a Chrome extension with Gemini-assisted browsing and a focus mode. It runs as a Manifest V3 extension.

## Setup

Open `chrome://extensions`, turn on Developer mode, and select **Load unpacked**. Choose the folder that contains [manifest.json](manifest.json). Open the extension popup after loading it. Gemini requests use the API key configured above.
