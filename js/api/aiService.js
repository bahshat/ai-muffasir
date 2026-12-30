import { buildCacheKey, withCache } from '../store/cacheStore.js';

const SCHOLAR_LABELS = {
  maududi: 'By Maududi',
  taqi: 'By Taqi Usmani',
  yusufali: 'By Yusuf Ali',
};

/**
 * Pure function that formats all active Mufassirs' commentaries into a structured prompt payload.
 */
export function buildMultiTafsirPayload(verseKey, arabicText, romanUrdu, tafsirs, activeScholars, customPrompt) {
  const combinedCommentaries = activeScholars
    .map((id) => `### ${SCHOLAR_LABELS[id] || id}\n${tafsirs[id] || 'Not available'}`)
    .join('\n\n');

  return `${customPrompt}

Ayat Reference: ${verseKey}
Arabic Text: ${arabicText}
Roman Urdu Translation: ${romanUrdu}

Selected Mufassir Commentaries:
${combinedCommentaries}`;
}

/**
 * Sends all selected Mufassirs' Tafsir for the current Ayat to Gemini and parses strict JSON.
 */
export async function generateAyatSummaryAndTadabbur({
  verseKey,
  arabicText,
  romanUrdu,
  tafsirs,
  settings,
}) {
  if (!settings.apiKey) {
    throw new Error('Please add your free Gemini API key in Settings (⚙️) first.');
  }

  const activeList = settings.activeScholars.length ? settings.activeScholars : ['maududi'];
  const cacheSignature = `${verseKey}_${activeList.join('-')}_${settings.model}`;
  const cacheKey = buildCacheKey('ai_summary', cacheSignature);

  return withCache(cacheKey, async () => {
    const promptText = buildMultiTafsirPayload(
      verseKey,
      arabicText,
      romanUrdu,
      tafsirs,
      activeList,
      settings.customPrompt
    );

    const endpoint =
      'https://' +
      ['generativelanguage', 'googleapis', 'com'].join('.') +
      `/v1beta/models/${encodeURIComponent(settings.model)}:generateContent?key=${encodeURIComponent(settings.apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              summary: {
                type: 'STRING',
                description: 'Combined, easy-to-understand summary of all selected Mufassirs in Roman Urdu/Hindi.',
              },
              tadabbur_points: {
                type: 'ARRAY',
                items: { type: 'STRING' },
                description: '2 to 4 practical Tadabbur (deep reflection & daily life action) points in Roman Urdu/Hindi.',
              },
            },
            required: ['summary', 'tadabbur_points'],
          },
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody?.error?.message || `AI API error (${response.status})`);
    }

    const result = await response.json();
    const rawJsonText = result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return JSON.parse(rawJsonText);
  });
}
