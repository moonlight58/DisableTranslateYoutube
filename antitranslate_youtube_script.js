// ==UserScript==
// @name         YouTube Force English Titles, Audio, and Subtitles
// @namespace    https://tampermonkey.net/
// @version      1.0
// @description  Prevent YouTube from switching video title, audio, and subtitles to the user's local language. Always use English when possible.
// @match        https://www.youtube.com/*
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // --- Helper: wait for an element ---
  function waitFor(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      const interval = setInterval(() => {
        const el = document.querySelector(selector);
        if (el) {
          clearInterval(interval);
          resolve(el);
        } else if (Date.now() - start > timeout) {
          clearInterval(interval);
          reject();
        }
      }, 100);
    });
  }

  // --- Force English Title ---
  function restoreEnglishTitle() {
    try {
      const data = window.ytInitialPlayerResponse;
      const titleEl = document.querySelector('h1.title, h1.ytd-watch-metadata');
      if (!data || !titleEl) return;

      const details = data.videoDetails || {};
      const originalTitle = details.originalTitle || details.title;

      // If YouTube auto-translated the title (detected by mismatch), fix it:
      if (originalTitle && titleEl.innerText.trim() !== originalTitle.trim()) {
        titleEl.innerText = originalTitle;
      }
    } catch (e) {
      console.warn("YouTube title restore failed:", e);
    }
  }

  // --- Force English Subtitles ---
  function setEnglishSubtitle() {
    const btn = document.querySelector('.ytp-subtitles-button');
    if (!btn) return;
    // enable subs if not active
    if (!btn.classList.contains('ytp-button-active')) btn.click();

    // attempt to select English subs if available
    const engTrack = Array.from(document.querySelectorAll('.ytp-menuitem'))
      .find(el => el.innerText.includes('English'));
    if (engTrack) engTrack.click();
  }

  // --- Force English Audio Track ---
  function setEnglishAudioTrack() {
    const audioMenu = Array.from(document.querySelectorAll('.ytp-menuitem'))
      .find(el => el.innerText.includes('English'));
    if (audioMenu) audioMenu.click();
  }

  // --- Reapply when navigation changes (SPA) ---
  function handleVideo() {
    setTimeout(() => {
      restoreEnglishTitle();
      setEnglishSubtitle();
      setEnglishAudioTrack();
    }, 1000);
  }

  // Listen to page navigation events (YouTube SPA)
  window.addEventListener('yt-navigate-finish', handleVideo);
  window.addEventListener('yt-navigate-start', restoreEnglishTitle);
  window.addEventListener('load', handleVideo);

  // Mutation observer fallback
  const observer = new MutationObserver(() => restoreEnglishTitle());
  observer.observe(document.body, { childList: true, subtree: true });
})();