import { buildRelatedVideoUrl } from '../utils/formatters.js';

const SCHOLAR_NAMES = {
  maududi: 'By Maududi',
  taqi: 'By Taqi Usmani',
  yusufali: 'By Yusuf Ali',
};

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
    options.push(`<option value="${i}" ${i === selectedAyat ? 'selected' : ''}>Ayat ${i}</option>`);
  }
  selectEl.innerHTML = options.join('');
}

export function renderTafsirAccordions(containerEl, activeScholars, tafsirs = {}) {
  const scholars = activeScholars.length ? activeScholars : ['maududi'];
  containerEl.innerHTML = scholars
    .map((id, idx) => {
      const isFirst = idx === 0;
      const bodyText = tafsirs[id] || 'Loading commentary...';
      return `
        <div class="tafsir-card ${isFirst ? 'active' : ''}" data-scholar="${id}">
          <button class="tafsir-header" type="button" aria-expanded="${isFirst}">
            <span>${SCHOLAR_NAMES[id] || id}</span>
            <span class="chevron">${isFirst ? '▲' : '▼'}</span>
          </button>
          <div class="tafsir-body" ${isFirst ? '' : 'hidden'}>${bodyText}</div>
        </div>
      `;
    })
    .join('');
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

export function renderAiSummaryJson(containerEl, aiData) {
  const pointsHtml = (aiData.tadabbur_points || [])
    .map((pt) => `<li>${pt}</li>`)
    .join('');

  containerEl.hidden = false;
  containerEl.innerHTML = `
    <div>
      <h4>📖 Combined Tafsir Summary</h4>
      <p>${aiData.summary || ''}</p>
    </div>
    <div>
      <h4>💡 Tadabbur & Amal Points</h4>
      <ul class="tadabbur-list">${pointsHtml}</ul>
    </div>
  `;
}

export function renderVerseContent(elements, chapter, ayat, bundle, activeScholars) {
  renderArabicWords(elements.arabicWordsContainer, bundle.words);
  renderWordInsight(elements.wordInsightBox, null);
  renderTafsirAccordions(elements.accordionGroup, activeScholars, bundle.tafsirs);

  elements.romanUrduText.textContent = bundle.romanUrdu;
  elements.relatedVideoLink.href = buildRelatedVideoUrl(chapter.name_simple, chapter.id, ayat);
  elements.aiSummaryOutput.hidden = true;
}
