# AI Mufassir — updated implementation notes

Vanilla JS PWA for Quran study. No build step required; serve over HTTPS or localhost.

## Features
- Verse navigation, Quran.com word data, recitation, cached verse bundles.
- Select multiple commentary/translation editions across English, Urdu script and Roman Urdu; unavailable editions are explicitly identified.
- Gemini-first AI synthesis with OpenAI fallback. Both keys are user-supplied and stored in local browser storage.
- Summary output language: Roman Urdu, Urdu script or English.
- Word inspection shows source-provided English meaning, root and lemma when available; optional AI-generated Urdu + English grammar explanation.
- Selectable Indo-Pak, Naskh and Scheherazade Arabic fonts. Urdu content prefers locally installed Jameel Noori Nastaleeq, then Noto Nastaliq Urdu.
- Read-aloud for English, Urdu script and Roman Urdu using installed browser speech voices; voice availability varies by device/browser.
- PWA static shell caching and responsive layout.

## Important implementation limits
- Commentary editions are not interchangeable with Tafsir. The list labels translations as translations and does not misrepresent them as full Tafsir.
- Some listed editions may not have an ayat-level text in the upstream API; the UI marks those as unavailable instead of substituting a different scholar.
- Jameel Noori Nastaleeq is used if installed locally. The app falls back to Noto Nastaliq Urdu; include a properly licensed font file if guaranteed rendering is required on every device.
- API keys entered into a client-side PWA are visible to that browser user. Public deployments should proxy Gemini/OpenAI calls through a secured backend with quotas and rate limits.
