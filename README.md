# AI Mufassir

A no-build Vanilla JavaScript Quran study PWA.

## Run
Serve this folder over localhost or HTTPS. For example: `python -m http.server 8000`, then open `http://localhost:8000`.

## Read Aloud / TTS
- The default engine uses Google Cloud Text-to-Speech Chirp 3 HD when a Cloud TTS API key is configured.
- In Google Cloud, enable **Cloud Text-to-Speech API** and billing, create an API key, and add it under Settings → Read aloud. Cloud usage may incur charges.
- Urdu script uses `ur-IN` voices. Roman Urdu is first transliterated into Urdu script, then spoken by the Urdu voice. English uses `en-IN`.
- Without a Cloud TTS key, the app tries browser/device voices. Urdu will only work if the device has an Urdu voice installed; browser speech quality varies.
- TTS audio is generated speech, not a human recording.

## Fonts and appearance
- Arabic: Noto Naskh Arabic, Amiri, Scheherazade New.
- Urdu: Noto Nastaliq Urdu, Noto Naskh Arabic, Amiri.
- English: Inter, Noto Sans, system sans.
- Fonts download from Google Fonts on first online load and are cached by the service worker for subsequent/offline visits.
- Settings include independent text sizes, two layouts, three themes, and panel-width control. The center divider can also be dragged.

## AI settings
Gemini remains the primary summary provider and OpenAI is the fallback. API keys are stored in browser local storage. A static frontend cannot protect shared API keys; use a backend proxy and rate limits for public deployments.

## Notes
Live API calls, Cloud TTS billing/permissions, and real Safari/Chrome device testing must be verified with your own keys and devices.
