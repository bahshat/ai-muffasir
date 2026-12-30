/**
 * Formats a Surah and Ayat pair into standard "surah:ayat" key.
 */
export const formatVerseKey = (surah, ayat) => `${Number(surah)}:${Number(ayat)}`;

/**
 * Strips HTML tags safely from API commentary strings.
 */
export const stripHtmlTags = (htmlString = '') =>
  String(htmlString).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * Normalizes Quran.com v4 word tokens into clean UI objects (excludes end-of-ayah markers).
 */
export const normalizeWords = (rawWords = []) =>
  rawWords
    .filter((w) => w.char_type_name === 'word')
    .map((w, index) => ({
      index,
      arabic: w.text_uthmani || w.text || '',
      transliteration: w.transliteration?.text || '—',
      meaning: w.translation?.text || '—',
    }));

/**
 * Builds a YouTube search URL for related Tafsir videos of a specific verse.
 */
export const buildRelatedVideoUrl = (surahName, surahNum, ayatNum) => {
  const query = encodeURIComponent(`Surah ${surahName} (${surahNum}:${ayatNum}) Tafsir explanation`);
  return `https://youtube.com{query}`;
};

/**
 * Computes the next or previous { surah, ayat } coordinates cleanly.
 */
export const computeAdjacentVerse = (chapters, currentSurah, currentAyat, direction) => {
  const chapterIndex = chapters.findIndex((c) => c.id === currentSurah);
  if (chapterIndex === -1) return { surah: currentSurah, ayat: currentAyat };

  const currentChapter = chapters[chapterIndex];

  if (direction === 'next') {
    if (currentAyat < currentChapter.verses_count) {
      return { surah: currentSurah, ayat: currentAyat + 1 };
    }
    if (chapterIndex < chapters.length - 1) {
      return { surah: chapters[chapterIndex + 1].id, ayat: 1 };
    }
  }

  if (direction === 'prev') {
    if (currentAyat > 1) {
      return { surah: currentSurah, ayat: currentAyat - 1 };
    }
    if (chapterIndex > 0) {
      const prevChapter = chapters[chapterIndex - 1];
      return { surah: prevChapter.id, ayat: prevChapter.verses_count };
    }
  }

  return { surah: currentSurah, ayat: currentAyat };
};
