# Project: AI Muffasir

## Overview
A modular, vanilla HTML/CSS/JS web application for studying the Quran. Pairs Arabic Quranic verses and Roman Urdu translations with classical/modern Tafsirs (Maududi, Taqi Usmani, Yusuf Ali), word-by-word insights, read-aloud audio, and AI-powered commentary summaries.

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

## Core Features
- **Header:** App title ("AI Muffasir") and Settings modal trigger (API key, reciter, font size).
- **Right Panel (Primary Text):**
  - Surah & Ayat dropdown selectors.
  - Arabic Quranic Ayat with clickable word-by-word insight highlights.
  - Roman Urdu Tarjuma (transliteration).
  - Read-aloud speaker buttons for both Arabic recitation and Roman Urdu TTS.
- **Left Panel (Tafsir & AI):**
  - Expandable accordions for **Maududi**, **Taqi Usmani**, and **Yusuf Ali**.
  - **"Summarize Selected Mufassir"** button using Gemini API to condense the active Tafsir.
- **Footer & Extras:** Prev/Next Ayat navigation buttons and related video links per Ayat.

## Current Status & Build Phases
- [x] Phase 0: Wireframe & Architecture defined
- [x] Phase 1: Scaffold folder structure, `index.html`, and CSS layout (`variables.css`, `style.css`)
- [x] Phase 2: Implement `cacheStore.js`, `quranApi.js`, pure `formatters.js`, `renderer.js`, and `main.js`
- [ ] Phase 3: Wire up AI summarization (`aiService.js`) for "Summarize Selected Mufassir" using Gemini API
- [ ] Phase 4: Build Settings modal (Gemini API key storage, Arabic font size, reciter selection)
- [ ] Phase 5: Add Tafsir read-aloud TTS buttons inside each scholar card
