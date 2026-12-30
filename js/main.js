import { fetchChapters, fetchVerseBundle } from './api/quranApi.js';
import { computeAdjacentVerse } from './utils/formatters.js';
import {
  renderSurahOptions,
  renderAyatOptions,
  renderVerseContent,
  renderWordInsight,
} from './ui/renderer.js';

const state = {
  chapters: [],
  currentSurah: 25, // Al-Furqan (or change to 32 for As-Sajdah)
  currentAyat: 1,
  activeBundle: null,
  selectedScholar: 'maududi',
  audio: new Audio(),
};

const dom = {
  surahSelect: document.getElementById('surahSelect'),
  ayatSelect: document.getElementById('ayatSelect'),
  arabicWordsContainer: document.getElementById('arabicWordsContainer'),
  wordInsightBox: document.getElementById('wordInsightBox'),
  romanUrduText: document.getElementById('romanUrduText'),
  tafsirMaududi: document.getElementById('tafsir-maududi'),
  tafsirTaqi: document.getElementById('tafsir-taqi'),
  tafsirYusufAli: document.getElementById('tafsir-yusufali'),
  relatedVideoLink: document.getElementById('relatedVideoLink'),
  prevAyatBtn: document.getElementById('prevAyatBtn'),
  nextAyatBtn: document.getElementById('nextAyatBtn'),
  playArabicBtn: document.getElementById('playArabicBtn'),
  playUrduBtn: document.getElementById('playUrduBtn'),
  statusIndicator: document.getElementById('statusIndicator'),
  accordionGroup: document.getElementById('tafsirAccordionGroup'),
};

async function loadActiveVerse() {
  dom.statusIndicator.textContent = 'Fetching verse...';
  state.audio.pause();
  window.speechSynthesis?.cancel();

  const chapter = state.chapters.find((c) => c.id === state.currentSurah);
  if (!chapter) return;

  renderAyatOptions(dom.ayatSelect, chapter.verses_count, state.currentAyat);

  try {
    const { data, fromCache } = await fetchVerseBundle(state.currentSurah, state.currentAyat);
    state.activeBundle = data;
    renderVerseContent(dom, chapter, state.currentAyat, data);
    dom.statusIndicator.textContent = fromCache ? 'Loaded from cache ⚡' : 'Fetched live 🌐';
  } catch (err) {
    console.error(err);
    dom.statusIndicator.textContent = 'Error loading verse';
  }
}

function wireEvents() {
  dom.surahSelect.addEventListener('change', (e) => {
    state.currentSurah = Number(e.target.value);
    state.currentAyat = 1;
    loadActiveVerse();
  });

  dom.ayatSelect.addEventListener('change', (e) => {
    state.currentAyat = Number(e.target.value);
    loadActiveVerse();
  });

  dom.prevAyatBtn.addEventListener('click', () => {
    const next = computeAdjacentVerse(state.chapters, state.currentSurah, state.currentAyat, 'prev');
    state.currentSurah = next.surah;
    state.currentAyat = next.ayat;
    dom.surahSelect.value = state.currentSurah;
    loadActiveVerse();
  });

  dom.nextAyatBtn.addEventListener('click', () => {
    const next = computeAdjacentVerse(state.chapters, state.currentSurah, state.currentAyat, 'next');
    state.currentSurah = next.surah;
    state.currentAyat = next.ayat;
    dom.surahSelect.value = state.currentSurah;
    loadActiveVerse();
  });

  // Word-by-word click insight
  dom.arabicWordsContainer.addEventListener('click', (e) => {
    const token = e.target.closest('.word-token');
    if (!token || !state.activeBundle) return;

    dom.arabicWordsContainer.querySelectorAll('.word-token').forEach((el) => el.classList.remove('selected'));
    token.classList.add('selected');

    const word = state.activeBundle.words[Number(token.dataset.index)];
    renderWordInsight(dom.wordInsightBox, word);
  });

  // Arabic Audio Recitation
  dom.playArabicBtn.addEventListener('click', () => {
    if (!state.activeBundle?.audioUrl) return;
    state.audio.src = state.activeBundle.audioUrl;
    state.audio.play();
  });

  // Roman Urdu Read-Aloud (Browser TTS)
  dom.playUrduBtn.addEventListener('click', () => {
    if (!state.activeBundle?.romanUrdu || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(state.activeBundle.romanUrdu);
    window.speechSynthesis.speak(utterance);
  });

  // Tafsir Accordion Switcher
  dom.accordionGroup.addEventListener('click', (e) => {
    const header = e.target.closest('.tafsir-header');
    if (!header) return;

    const card = header.closest('.tafsir-card');
    state.selectedScholar = card.dataset.scholar;

    dom.accordionGroup.querySelectorAll('.tafsir-card').forEach((c) => {
      const isSelected = c === card;
      c.classList.toggle('active', isSelected);
      c.querySelector('.tafsir-body').hidden = !isSelected;
      c.querySelector('.tafsir-header').setAttribute('aria-expanded', String(isSelected));
    });
  });
}

async function init() {
  try {
    const { data: chapters } = await fetchChapters();
    state.chapters = chapters;
    renderSurahOptions(dom.surahSelect, chapters, state.currentSurah);
    wireEvents();
    await loadActiveVerse();
  } catch (err) {
    dom.statusIndicator.textContent = 'Initialization error';
    console.error(err);
  }
}

init();
