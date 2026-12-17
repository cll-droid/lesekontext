/**
 * LeseKontext — Almanca Sesli Okuma (Web Speech API)
 */
window.LeseTTS = (function () {
  let preferredVoice = null;
  let isReadingPage = false;
  let sentenceQueue = [];
  let currentIndex = 0;

  function findBestGermanVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const germanVoices = voices.filter((v) => /^de(-|_)?/i.test(v.lang));
    if (!germanVoices.length) return null;

    const priorityPatterns = [
      /google\s+deutsch/i,
      /microsoft\s+(katja|conrad|amala|killian|florian|seraphina)/i,
      /anna|markus|petra|yannick/i,
      /de-DE/i
    ];

    for (const pat of priorityPatterns) {
      const match = germanVoices.find((v) => pat.test(v.name) || pat.test(v.lang));
      if (match) return match;
    }
    return germanVoices[0];
  }

  function init() {
    if (!('speechSynthesis' in window)) return;
    preferredVoice = findBestGermanVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      preferredVoice = findBestGermanVoice();
    };
  }

  function isSupported() {
    return 'speechSynthesis' in window;
  }

  function stop() {
    isReadingPage = false;
    sentenceQueue = [];
    currentIndex = 0;
    if (isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  function speak(text, rate = 0.9, onEnd) {
    if (!isSupported() || !text) return false;
    stop();

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'de-DE';
    utter.rate = Math.max(0.5, Math.min(1.4, Number(rate) || 0.9));
    if (!preferredVoice) preferredVoice = findBestGermanVoice();
    if (preferredVoice) utter.voice = preferredVoice;
    if (typeof onEnd === 'function') {
      utter.onend = onEnd;
      utter.onerror = onEnd;
    }
    window.speechSynthesis.speak(utter);
    return true;
  }

  function speakSentences(sentences, rate = 0.9, onSentenceStart, onFinish) {
    if (!isSupported() || !sentences || !sentences.length) return false;
    stop();
    isReadingPage = true;
    sentenceQueue = sentences.slice();
    currentIndex = 0;

    function next() {
      if (!isReadingPage || currentIndex >= sentenceQueue.length) {
        isReadingPage = false;
        if (typeof onFinish === 'function') onFinish();
        return;
      }

      const item = sentenceQueue[currentIndex];
      if (typeof onSentenceStart === 'function') onSentenceStart(item.id, currentIndex);

      const utter = new SpeechSynthesisUtterance(item.text);
      utter.lang = 'de-DE';
      utter.rate = Math.max(0.5, Math.min(1.4, Number(rate) || 0.9));
      if (!preferredVoice) preferredVoice = findBestGermanVoice();
      if (preferredVoice) utter.voice = preferredVoice;

      utter.onend = () => {
        currentIndex++;
        if (isReadingPage) next();
      };
      utter.onerror = () => {
        isReadingPage = false;
        if (typeof onFinish === 'function') onFinish();
      };

      window.speechSynthesis.speak(utter);
    }

    next();
    return true;
  }

  init();

  return {
    isSupported,
    speak,
    speakSentences,
    stop,
    isSpeaking: () => isReadingPage || (isSupported() && window.speechSynthesis.speaking)
  };
})();
