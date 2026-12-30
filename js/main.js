import { fetchChapters, fetchVerseBundle } from './api/quranApi.js';
import { generateAyatSummaryAndTadabbur } from './api/aiService.js';
import { getSettings, saveSettings, DEFAULT_PROMPT } from './store/settingsStore.js';
import { computeAdjacentVerse, formatVerseKey } from './utils/formatters.js';
import {
  renderSurahOptions,
  renderAyatOptions,
  renderVerseContent,
  renderWordInsight,
  renderAiSummaryJson,
  renderTafsirAccordions,
} from './ui/renderer.js';

const state = {
  chapters: [],
  currentSurah: 25,
  currentAyat: 1,
  activeBundle: null,
  settings: getSettings(),
  audio: new Audio(),
  deferredInstallPrompt: null,
};

const dom = {
  surahSelect: document.getElementById('surahSelect'),
  ayatSelect: document.getElementById('ayatSelect'),
  arabicWordsContainer: document.getElementById('arabicWordsContainer'),
  wordInsightBox: document.getElementById('wordInsightBox'),
  romanUrduText: document.getElementById('romanUrduText'),
  relatedVideoLink: document.getElementById('relatedVideoLink'),
  prevAyatBtn: document.getElementById('prevAyatBtn'),
  nextAyatBtn: document.getElementById('nextAyatBtn'),
  playArabicBtn: document.getElementById('playArabicBtn'),
  playUrduBtn: document.getElementById('playUrduBtn'),
  statusIndicator: document.getElementById('statusIndicator'),
  accordionGroup: document.getElementById('tafsirAccordionGroup'),
  summarizeBtn: document.getElementById('summarizeBtn'),
  aiSummaryOutput: document.getElementById('aiSummaryOutput'),
  settingsBtn: document.getElementById('settingsBtn'),
  settingsModal: document.getElementById('settingsModal'),
  settingsForm: document.getElementById('settingsForm'),
  closeSettingsBtn: document.getElementById('closeSettingsBtn'),
  geminiApiKeyInput: document.getElementById('geminiApiKeyInput'),
  geminiModelInput: document.getElementById('geminiModelInput'),
  customPromptInput: document.getElementById('customPromptInput'),
  resetPromptBtn: document.getElementById('resetPromptBtn'),
  installPwaBtn: document.getElementById('installPwaBtn'),
};

function registerPwa() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW registration failed:', err));
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    dom.installPwaBtn.hidden = false;
  });

  dom.installPwaBtn.addEventListener('click', async () => {
    if (!state.deferredInstallPrompt) return;
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice;
    state.deferredInstallPrompt = null;
    dom.installPwaBtn.hidden = true;
  });
}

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
    renderVerseContent(dom, chapter, state.currentAyat, data, state.settings.activeScholars);
    dom.statusIndicator.textContent = fromCache ? 'Loaded from cache ⚡' : 'Fetched live 🌐';
  } catch (err) {
    console.error(err);
    dom.statusIndicator.textContent = 'Error loading verse';
  }
}

function openSettingsModal() {
  state.settings = getSettings();
  dom.geminiApiKeyInput.value = state.settings.apiKey;
  dom.geminiModelInput.value = state.settings.model;
  dom.customPromptInput.value = state.settings.customPrompt;

  dom.settingsForm.querySelectorAll('input[name="scholars"]').forEach((cb) => {
    cb.checked = state.settings.activeScholars.includes(cb.value);
  });

  dom.settingsModal.showModal();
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
    const prev = computeAdjacentVerse(state.chapters, state.currentSurah, state.currentAyat, 'prev');
    state.currentSurah = prev.surah;
    state.currentAyat = prev.ayat;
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

  dom.arabicWordsContainer.addEventListener('click', (e) => {
    const token = e.target.closest('.word-token');
    if (!token || !state.activeBundle) return;

    dom.arabicWordsContainer.querySelectorAll('.word-token').forEach((el) => el.classList.remove('selected'));
    token.classList.add('selected');

    const word = state.activeBundle.words[Number(token.dataset.index)];
    renderWordInsight(dom.wordInsightBox, word);
  });

  dom.playArabicBtn.addEventListener('click', () => {
    if (!state.activeBundle?.audioUrl) return;
    state.audio.src = state.activeBundle.audioUrl;
    state.audio.play();
  });

  dom.playUrduBtn.addEventListener('click', () => {
    if (!state.activeBundle?.romanUrdu || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(state.activeBundle.romanUrdu);
    window.speechSynthesis.speak(utterance);
  });

  dom.accordionGroup.addEventListener('click', (e) => {
    const header = e.target.closest('.tafsir-header');
    if (!header) return;

    const card = header.closest('.tafsir-card');
    const body = card.querySelector('.tafsir-body');
    const isNowOpen = body.hidden;

    body.hidden = !isNowOpen;
    card.classList.toggle('active', isNowOpen);
    header.setAttribute('aria-expanded', String(isNowOpen));
    header.querySelector('.chevron').textContent = isNowOpen ? '▲' : '▼';
  });

  // Multi-Mufassir JSON AI Summarizer
  dom.summarizeBtn.addEventListener('click', async () => {
    if (!state.activeBundle) return;
    dom.summarizeBtn.disabled = true;
    dom.summarizeBtn.textContent = '⏳ Generating Summary & Tadabbur...';

    try {
      const arabicSentence = state.activeBundle.words.map((w) => w.arabic).join(' ');
      const { data: aiJson, fromCache } = await generateAyatSummaryAndTadabbur({
        verseKey: formatVerseKey(state.currentSurah, state.currentAyat),
        arabicText: arabicSentence,
        romanUrdu: state.activeBundle.romanUrdu,
        tafsirs: state.activeBundle.tafsirs,
        settings: state.settings,
      });

      renderAiSummaryJson(dom.aiSummaryOutput, aiJson);
      dom.statusIndicator.textContent = fromCache ? 'AI Summary from cache ⚡' : 'AI Summary generated ✨';
    } catch (err) {
      dom.aiSummaryOutput.hidden = false;
      dom.aiSummaryOutput.innerHTML = `<p style="color:#b91c1c;">⚠️ ${err.message}</p>`;
    } finally {
      dom.summarizeBtn.disabled = false;
      dom.summarizeBtn.textContent = '✨ Summarise Selected Mufassirs & Tadabbur';
    }
  });

  // Settings Modal Wiring
  dom.settingsBtn.addEventListener('click', openSettingsModal);
  dom.closeSettingsBtn.addEventListener('click', () => dom.settingsModal.close());

  dom.resetPromptBtn.addEventListener('click', () => {
    dom.customPromptInput.value = DEFAULT_PROMPT;
  });

  dom.settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const checkedScholars = Array.from(
      dom.settingsForm.querySelectorAll('input[name="scholars"]:checked')
    ).map((cb) => cb.value);

    state.settings = saveSettings({
      apiKey: dom.geminiApiKeyInput.value.trim(),
      model: dom.geminiModelInput.value.trim() || 'gemini-2.5-flash-lite',
      activeScholars: checkedScholars.length ? checkedScholars : ['maududi'],
      customPrompt: dom.customPromptInput.value.trim() || DEFAULT_PROMPT,
    });

    if (state.activeBundle) {
      renderTafsirAccordions(dom.accordionGroup, state.settings.activeScholars, state.activeBundle.tafsirs);
    }
    dom.settingsModal.close();
    dom.statusIndicator.textContent = 'Settings saved ✓';
  });
}

async function init() {
  registerPwa();
  renderTafsirAccordions(dom.accordionGroup, state.settings.activeScholars);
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
