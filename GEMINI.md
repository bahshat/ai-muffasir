# Project: AI Muffasir

## Overview
A desktop-first, installable Progressive Web App (PWA) for studying the Quran—designed to run full-screen in Chrome/Edge and be packaged into an Android/Desktop APK via Web-to-App tools. Pairs Arabic Quranic verses and Roman Urdu translations with multiple selectable Mufassirs and structured JSON AI summaries + Tadabbur reflections.


## Tech Stack & Coding Standards
- **Frontend:** Vanilla HTML5, CSS3 (Grid/Flexbox, RTL support), Native ES6 Modules (`type="module"`). Zero build tools or frameworks.
- **Separation of Concerns:** Strict separation between HTML, CSS, API fetchers, cache storage, pure utility/formatting functions, and DOM renderers.
- **Functional Style:** Keep business logic and data transformations as pure functions (`input -> output`, no side effects).

## Directory Structure
- `index.html` — Semantic layout matching the two-panel wireframe.
- `css/variables.css` & `css/style.css` — Styling, theme tokens, and Arabic typography.
- `js/main.js` — Application state, event listeners, and orchestration.
- `js/api/quranApi.js` — All external `fetch()` calls (Quran.com API v4, jsDelivr Quran-API, AlQuran Cloud).
- `js/store/cacheStore.js` — `localStorage` + in-memory caching layer to minimize API calls.
- `js/utils/formatters.js` — Pure data normalization and text parsing functions.
- `js/utils/audioPlayer.js` — Verse recitation player and browser SpeechSynthesis (read-aloud).
- `js/ui/renderer.js` — Pure template/DOM builders for panels, word boxes, and dropdowns.


## Core Design & Architectural Decisions
- **Desktop-First Full-Screen PWA:** Uses `100vw x 100vh` split-pane layout with independent scrolling, `manifest.json` (`display: standalone`), and `sw.js` service worker. Top header features "AI Mufassir" title (no Bismillah banner).
- **Modular Vanilla JS (`type="module"`):** Strict separation across `api/` (`quranApi.js`, `aiService.js`), `store/` (`cacheStore.js`, `settingsStore.js`), `utils/` (`formatters.js`), and `ui/` (`renderer.js`).
- **Multi-Mufassir JSON Summarization (`aiService.js`):** Sends all active Mufassirs selected in Settings for the current Ayat to Gemini (`responseMimeType: "application/json"`), returning `{ summary, tadabbur_points }` in simple daily Indo-Pak spoken Roman Urdu/Hindi.
- **User-Customisable Settings:** API key, Gemini model ID (default `gemini-2.5-flash-lite`, easily switchable to fallback models later), active Mufassirs, and editable AI prompt are persisted in `localStorage`.

## Current Status & Roadmap
- [x] Phase 0–2: Wireframe, full-screen desktop CSS, cache layer, Quran.com + AlQuran Cloud + jsDelivr API integration
- [x] Phase 3: Multi-Mufassir structured JSON AI Summarizer (`aiService.js`), Settings modal (`settingsStore.js`), and PWA (`manifest.json`, `sw.js`)
- [ ] Phase 4: Add authentic Tafsir editions per language (full Urdu/English Maududi, Mufti Taqi Usmani) and summary language selector in Settings
- [ ] Phase 5: Add fallback AI provider switcher (OpenAI/Groq/OpenRouter) and read-aloud TTS for AI summary & Tadabbur points
