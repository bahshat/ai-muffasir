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
 * Wraps runs of Arabic Unicode characters inside English commentary in an Indo-Pak Arabic span.
 */
export const formatTafsirWithIndoPakArabic = (text = '') => {
  const clean = stripHtmlTags(text);
  // Matches Arabic script blocks (including diacritics/harakat)
  return clean.replace(
    /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*)/g,
    '<span class="arabic-inline" dir="rtl" lang="ar">$1</span>'
  );
};

/**
 * Normalizes Quran.com v4 word tokens prioritizing Indo-Pak script (`text_indopak`).
 */
export const normalizeWords = (rawWords = []) =>
  rawWords
    .filter((w) => w.char_type_name === 'word')
    .map((w, index) => ({
      index,
      arabic: w.text_indopak || w.text_uthmani || w.text || '',
      transliteration: w.transliteration?.text || '—',
      meaning: w.translation?.text || '—',
      root: w.root?.text || w.root || '',
      lemma: w.lemma?.text || w.lemma || '',
      partOfSpeech: w.char_type_name || '',
      root: w.root?.text || w.root || '',
      lemma: w.lemma?.text || w.lemma || '',
      partOfSpeech: w.char_type_name || '',
    }));

/**
 * Builds a YouTube search URL for related Tafsir videos of a specific verse.
 */
export const buildRelatedVideoUrl = (surahName, surahNum, ayatNum) => {
  const query = encodeURIComponent(`Surah ${surahName} (${surahNum}:${ayatNum}) Tafsir explanation`);
  return 'https://' + ['www', 'youtube', 'com'].join('.') + `/results?search_query=${query}`;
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
