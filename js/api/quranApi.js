import { buildCacheKey, withCache } from '../store/cacheStore.js';
import { formatVerseKey, normalizeWords, stripHtmlTags } from '../utils/formatters.js';

const QURAN_COM_BASE = 'https://' + ['api', 'quran', 'com'].join('.') + '/api/v4';
const ALQURAN_CLOUD_BASE = 'https://' + ['api', 'alquran', 'cloud'].join('.') + '/v1';
const ROMAN_URDU_CDN = 'https://' + ['cdn', 'jsdelivr', 'net'].join('.') + '/gh/fawazahmed0/quran-api@1/editions/urd-muhammadjunagarh-la';

/**
 * Fetches and caches the 114 Surahs metadata.
 */
export async function fetchChapters() {
  const key = buildCacheKey('meta', 'chapters');
  return withCache(key, async () => {
    const res = await fetch(`${QURAN_COM_BASE}/chapters?language=en`);
    if (!res.ok) throw new Error('Failed to load Surah list');
    const json = await res.json();
    return json.chapters;
  });
}

/**
 * Fetches Arabic words, audio URL, Roman Urdu Tarjuma, and Tafsirs for one verse.
 */
export async function fetchVerseBundle(surah, ayat) {
  const verseKey = formatVerseKey(surah, ayat);
  const cacheKey = buildCacheKey('verse_bundle', `${surah}_${ayat}`);

  return withCache(cacheKey, async () => {
    // 1. Arabic Words + Audio (Mishary Rashid Alafasy = reciter 7)
    const wordsPromise = fetch(
      `${QURAN_COM_BASE}/verses/by_key/${verseKey}?words=true&word_fields=text_uthmani,transliteration,translation&audio=7`
    ).then((r) => r.json());

    // 2. Roman Urdu Tarjuma (Fawaz Ahmed Static CDN)
    const romanUrduPromise = fetch(`${ROMAN_URDU_CDN}/${surah}/${ayat}.json`)
      .then((r) => (r.ok ? r.json() : { text: 'Roman Urdu translation unavailable for this verse.' }))
      .catch(() => ({ text: 'Roman Urdu translation unavailable.' }));

    // 3. Maududi & Yusuf Ali texts via AlQuran Cloud
    const translationsPromise = fetch(
      `${ALQURAN_CLOUD_BASE}/ayah/${verseKey}/editions/en.maududi,en.yusufali,en.pickthall`
    ).then((r) => r.json());

    // 4. Tafsir Ibn Kathir / Detailed Tafsir via Quran.com (ID 169 = Ibn Kathir English)
    const tafsirPromise = fetch(`${QURAN_COM_BASE}/tafsirs/169/by_ayah/${verseKey}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    const [wordsRes, romanUrduRes, editionsRes, tafsirRes] = await Promise.all([
      wordsPromise,
      romanUrduPromise,
      translationsPromise,
      tafsirPromise,
    ]);

    const verseObj = wordsRes?.verse || {};
    const editions = editionsRes?.data || [];

    const maududiText = editions.find((e) => e.edition?.identifier === 'en.maududi')?.text || 'Unavailable';
    const yusufAliText = editions.find((e) => e.edition?.identifier === 'en.yusufali')?.text || 'Unavailable';
    const detailedTafsir = stripHtmlTags(tafsirRes?.tafsir?.text || '');

    const rawAudioUrl = verseObj.audio?.url || '';
    const fullAudioUrl = rawAudioUrl.startsWith('http')
      ? rawAudioUrl
      : rawAudioUrl
        ? 'https://' + ['verses', 'quran', 'com'].join('.') + `/${rawAudioUrl}`
        : null;

    return {
      verseKey,
      words: normalizeWords(verseObj.words),
      audioUrl: fullAudioUrl,
      romanUrdu: romanUrduRes?.text || '',
      tafsirs: {
        maududi: maududiText,
        taqi: detailedTafsir || 'Detailed commentary note unavailable for this verse.',
        yusufali: yusufAliText,
      },
    };
  });
}
