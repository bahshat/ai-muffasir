// js/utils/audioController.js
class AyatAudioController {
  constructor() {
    this.currentAudio = null;
    this.abortController = null;
    this.requestToken = 0;
  }

  stop() {
    this.requestToken++; // Invalidate any pending async loads immediately
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.src = '';
      this.currentAudio.load();
      this.currentAudio = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    document.querySelectorAll('.speaker-btn.speaking').forEach((btn) => {
      btn.classList.remove('speaking');
    });
  }

  async playUrl(url, buttonEl = null) {
    this.stop();
    const token = this.requestToken;
    this.abortController = new AbortController();

    try {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = url;
      this.currentAudio = audio;

      if (buttonEl) buttonEl.classList.add('speaking');

      audio.onended = () => {
        if (token === this.requestToken && buttonEl) {
          buttonEl.classList.remove('speaking');
        }
      };

      audio.onerror = () => {
        if (token === this.requestToken && buttonEl) {
          buttonEl.classList.remove('speaking');
        }
      };

      await audio.play();

      // Double-check after async play() resolves in case user switched mid-buffer
      if (token !== this.requestToken) {
        audio.pause();
        audio.src = '';
      }
    } catch (err) {
      if (err.name !== 'AbortError' && token === this.requestToken) {
        console.warn('Audio playback interrupted:', err);
      }
    }
  }
}

export const audioController = new AyatAudioController();
