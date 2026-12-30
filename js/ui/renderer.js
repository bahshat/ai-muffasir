import { buildRelatedVideoUrl } from '../utils/formatters.js';

export function renderSurahOptions(selectEl, chapters, selectedSurah) {
  selectEl.innerHTML = chapters
    .map(
      (c) =>
        `<option value="${c.id}" ${c.id === selectedSurah ? 'selected' : ''}>
          Surah ${c.id}: ${c.name_simple} (${c.verses_count})
        </option>`
    )
    .join('');
}

export function renderAyatOptions(selectEl, totalAyats, selectedAyat) {
  const options = [];
  for (let i = 1; i <= totalAyats; i++) {
    options.push(
      `<option value="${i}" ${i === selectedAyat ? 'selected' : ''}>Ayat ${i}</option>`
    );
  }
  selectEl.innerHTML = options.join('');
}

export function renderArabicWords(containerEl, words) {
  containerEl.innerHTML = words
    .map(
      (w) =>
        `<span class="word-token" data-index="${w.index}" title="${w.meaning}">${w.arabic}</span>`
    )
    .join(' ');
}

export function renderWordInsight(boxEl, word) {
  if (!word) {
    boxEl.textContent = 'Click any Arabic word above to inspect its root meaning and transliteration.';
    return;
  }
  boxEl.innerHTML = `
    <strong>${word.arabic}</strong> &bull;
    <em>${word.transliteration}</em> &bull;
    <span>Meaning: <strong>${word.meaning}</strong></span>
  `;
}

export function renderVerseContent(elements, chapter, ayat, bundle) {
  renderArabicWords(elements.arabicWordsContainer, bundle.words);
  renderWordInsight(elements.wordInsightBox, null);

  elements.romanUrduText.textContent = bundle.romanUrdu;
  elements.tafsirMaududi.textContent = bundle.tafsirs.maududi;
  elements.tafsirTaqi.textContent = bundle.tafsirs.taqi;
  elements.tafsirYusufAli.textContent = bundle.tafsirs.yusufali;

  elements.relatedVideoLink.href = buildRelatedVideoUrl(chapter.name_simple, chapter.id, ayat);
}
