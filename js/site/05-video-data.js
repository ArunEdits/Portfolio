// 05-video-data — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Video Edits & Reels (YouTube + Instagram) — single source of truth
const youtubeWorks = [
  {
    id: 'MxyMBRS0SOQ',
    url: 'https://youtu.be/MxyMBRS0SOQ?si=DwSpM-j5F_t9qhfK',
    channel: 'IOF - Tamil',
    title: 'The Chaser — Promo Cut (Prime Video)',
    shortName: 'The Chaser',
    role: 'IOF · Prime Video',
    quote: '"Rhythm-driven theatrical cuts engineered for retention."',
    desc: 'Fast-paced OTT promo cut with punchy SFX stems and tight beat-synced transitions.',
    meta: '24 FPS · PROMO',
  },
  {
    id: 'kUqGrTA9hn0',
    url: 'https://youtu.be/kUqGrTA9hn0?si=Mrl-v8Re2AbI-rht',
    channel: 'IOF - Tamil',
    title: 'Creation Of The Gods (தமிழ்) — Promo',
    shortName: 'Creation Of Gods',
    role: 'IOF · Tamil Release',
    quote: '"Epic trailer pacing built around dramatic audio risers."',
    desc: 'High-impact theatrical teaser cut for Tamil digital and cinema release.',
    meta: '24 FPS · TRAILER',
  },
  {
    id: 'RNb4cQMOO5s',
    url: 'https://youtu.be/RNb4cQMOO5s?si=L0Xvsblj3ky-BJXg',
    channel: 'RS Infotainment',
    title: 'Making of Viduthalai — A Cinematic Journey #1',
    shortName: 'Viduthalai #1',
    role: 'RS Infotainment',
    quote: '"Behind-the-scenes cinema craft cut into a gripping featurette."',
    desc: 'Documentary-style making-of featurette balancing on-set grit and score.',
    meta: '24 FPS · BTS',
  },
  {
    id: 'lc3Tirei3U8',
    url: 'https://youtu.be/lc3Tirei3U8?si=eVNebYUElILUlZtS',
    channel: 'IOF - Tamil',
    title: 'Wandering Earth 2 — Promo',
    shortName: 'Wandering Earth 2',
    role: 'IOF · Sci-Fi Cut',
    quote: '"Scale, tension, and sound design locked to every frame."',
    desc: 'High-energy sci-fi trailer cut engineered for YouTube and OTT discovery.',
    meta: '24 FPS · PROMO',
  },
  {
    id: '5wh5kfMoi8E',
    url: 'https://youtu.be/5wh5kfMoi8E?si=ewi-4bA_IfIQKG2V',
    channel: 'Seven Screen Studio',
    title: 'Thalapathy Vijay — Birthday Special Edit',
    shortName: 'Vijay Edit',
    role: 'Seven Screen Studio',
    quote: '"Fan-favorite tribute cut with explosive beat-matched energy."',
    desc: 'Fast-cut celebratory tribute reel crafted for viral social engagement.',
    meta: '60 FPS · REEL',
  },
];

// ── Out-of-Box 35mm Sprocket Showcase (js/reel-sprocket.js — B1 + B2 + B5) ──
// Flip USE_SPROCKET_REEL true ↔ false, or override via ?reel=classic / ?reel=sprocket
const USE_SPROCKET_REEL = true;
const reelModeParam = new URLSearchParams(window.location.search).get('reel');
const isSprocketReelActive = reelModeParam === 'classic'
  ? false
  : (reelModeParam === 'sprocket' ? true : USE_SPROCKET_REEL);

const sprocketContainer  = document.getElementById('sprocketContainer');
const classicStageEl     = document.getElementById('inlineCinemaStage');
const classicGridSection = document.getElementById('youtubeCardsSection');

if (sprocketContainer) {
  sprocketContainer.classList.toggle('hidden', !isSprocketReelActive);
  if (classicStageEl)     classicStageEl.classList.toggle('hidden', isSprocketReelActive);
  if (classicGridSection) classicGridSection.classList.toggle('hidden', isSprocketReelActive);
}

if (isSprocketReelActive && sprocketContainer && typeof window.initSprocketReel === 'function') {
  window.initSprocketReel({
    container: sprocketContainer,
    stories: youtubeWorks,
    getActiveWorkTab: () => activeWorkTab,
    isModalOpen: () => !modal.classList.contains('hidden') && !modal.classList.contains('is-closing'),
    onPlayCut: (item, triggerEl) => {
      openVideoModal(item.title, `${item.role} · ${item.desc}`, item.id, item.url, triggerEl);
    },
  });
}
