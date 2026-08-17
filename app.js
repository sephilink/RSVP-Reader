"use strict";
(() => {
  const wpmInput = document.getElementById('wpm-input');
  const fileBtn = document.getElementById('file-btn');
  const fileInput = document.getElementById('file-input');
  const playBtn = document.getElementById('play-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const resetBtn = document.getElementById('reset-btn');
  const wordBefore = document.getElementById('word-before');
  const wordFocus = document.getElementById('word-focus');
  const wordAfter = document.getElementById('word-after');
  const contextBefore = document.getElementById('context-before');
  const contextAfter = document.getElementById('context-after');
  const progressEl = document.getElementById('progress');

  let words = [];
  let pauseFlags = []; // true if word ends a sentence/line (extra pause)
  let currentIndex = 0;
  let timer = null;
  let isPlaying = false;

  // Optimal Recognition Point (ORP) - the letter the eye should fixate on
  function getORPIndex(word) {
    const len = word.length;
    if (len <= 1) return 0;
    if (len <= 5) return Math.floor(len / 3);
    if (len <= 9) return Math.floor(len / 3);
    return Math.floor(len / 4);
  }

  function renderWord(index) {
    if (index >= words.length) return;

    const word = words[index];
    const orpIdx = getORPIndex(word);

    // Split word around the ORP letter
    const before = word.slice(0, orpIdx);
    const focus = word[orpIdx];
    const after = word.slice(orpIdx + 1);

    // Update the focused word columns
    wordBefore.textContent = before;
    wordFocus.textContent = focus;
    wordAfter.textContent = after;

    // Show surrounding context words (grey)
    const prevWords = words.slice(Math.max(0, index - 8), index);
    const nextWords = words.slice(index + 1, index + 9);

    contextBefore.textContent = prevWords.length > 0 ? prevWords.join(' ') + ' ' : '';
    contextAfter.textContent = nextWords.length > 0 ? ' ' + nextWords.join(' ') : '';
  }

  function getInterval() {
    const wpm = parseInt(wpmInput.value, 10) || 300;
    return 60000 / wpm;
  }

  function updateProgress() {
    const pct = words.length > 0 ? (currentIndex / words.length) * 100 : 0;
    progressEl.style.width = `${pct}%`;
  }

  function step() {
    if (currentIndex >= words.length) {
      stop();
      wordBefore.textContent = '';
      wordFocus.textContent = '✓';
      wordAfter.textContent = '';
      contextBefore.textContent = '';
      contextAfter.textContent = '';
      return;
    }

    renderWord(currentIndex);
    updateProgress();

    const idx = currentIndex;
    currentIndex++;

    // Schedule next step with variable delay
    if (isPlaying) {
      const baseInterval = getInterval();
      // Add 500ms pause after punctuation or line breaks
      const extraDelay = pauseFlags[idx] ? 500 : 0;
      timer = setTimeout(step, baseInterval + extraDelay);
    }
  }

  function play() {
    if (words.length === 0) return;
    isPlaying = true;
    playBtn.hidden = true;
    pauseBtn.hidden = false;
    resetBtn.hidden = false;

    step();
  }

  function pause() {
    isPlaying = false;
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    playBtn.hidden = false;
    pauseBtn.hidden = true;
  }

  function stop() {
    pause();
    playBtn.hidden = false;
    pauseBtn.hidden = true;
  }

  function reset() {
    stop();
    currentIndex = 0;
    updateProgress();
    if (words.length > 0) {
      renderWord(0);
    }
  }

  // WPM change while playing: next step will pick up the new value automatically
  wpmInput.addEventListener('change', () => {});

  fileBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      loadText(text);
    };
    reader.readAsText(file);
  });

  // Load from textarea
  const textInput = document.getElementById('text-input');
  const loadTextBtn = document.getElementById('load-text-btn');

  loadTextBtn.addEventListener('click', () => {
    const text = textInput.value;
    if (text.trim().length > 0) {
      loadText(text);
    }
  });

  function loadText(text) {
    // Split on whitespace but track where line breaks were
    const tokens = [];
    const flags = [];

    // Split by line first to detect paragraph/line breaks
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const lineWords = lines[i].trim().split(/\s+/).filter((w) => w.length > 0);
      for (let j = 0; j < lineWords.length; j++) {
        tokens.push(lineWords[j]);
        const word = lineWords[j];
        // Pause after sentence-ending punctuation (.!?…) or if it's the last word of a line
        const endsWithPunctuation = /[.!?…;:]$/.test(word);
        const isLastWordOfLine = (j === lineWords.length - 1) && (i < lines.length - 1);
        flags.push(endsWithPunctuation || isLastWordOfLine);
      }
    }

    words = tokens;
    pauseFlags = flags;
    currentIndex = 0;
    updateProgress();
    playBtn.disabled = false;
    renderWord(0);
  }

  playBtn.addEventListener('click', play);
  pauseBtn.addEventListener('click', pause);
  resetBtn.addEventListener('click', reset);

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target === wpmInput || e.target === textInput) return;
    if (e.code === 'Space') {
      e.preventDefault();
      if (isPlaying) pause();
      else play();
    }
  });
})();
