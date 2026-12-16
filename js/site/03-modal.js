// 03-modal — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Artwork & Video Showcase modal (AD1: Origin-anchored & interruptible)
const modal = document.getElementById('projectModal');
const modalShell = document.getElementById('projectModalShell');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalImage = document.getElementById('modalImage');
const modalVideoWrap = document.getElementById('modalVideoWrap');
const modalVideoFrame = document.getElementById('modalVideoFrame');
const modalExternalLink = document.getElementById('modalExternalLink');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const modalReducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
let lastFocusedEl = null;
let modalCloseTimer = null;

function getTriggerDelta(triggerEl) {
  if (!triggerEl || typeof triggerEl.getBoundingClientRect !== 'function') return { dx: 0, dy: 24 };
  const r = triggerEl.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return { dx: 0, dy: 24 };
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  return {
    dx: Math.max(-220, Math.min(220, (r.left + r.width / 2) - cx)),
    dy: Math.max(-220, Math.min(220, (r.top + r.height / 2) - cy)),
  };
}

function presentModalFromTrigger(triggerEl) {
  clearTimeout(modalCloseTimer);
  modalCloseTimer = null;
  lastFocusedEl = triggerEl || document.activeElement;
  modal.classList.remove('hidden', 'is-closing');
  document.body.style.overflow = 'hidden';

  if (modalReducedMotionMq.matches || !modalShell) {
    if (modalShell) modalShell.style.transform = '';
    modal.classList.add('is-open');
    modalCloseBtn.focus();
    return;
  }

  const { dx, dy } = getTriggerDelta(lastFocusedEl);
  modal.classList.remove('is-open');
  modalShell.style.transition = 'none';
  modalShell.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(0.88)`;
  modalShell.style.opacity = '0';
  void modalShell.offsetWidth;
  modalShell.style.transition = '';
  modalShell.style.transform = '';
  modalShell.style.opacity = '';
  requestAnimationFrame(() => modal.classList.add('is-open'));
  modalCloseBtn.focus();
}

function openProjectModal(title, desc, imgSrc, triggerEl) {
  hideReelSlot();
  modalTitle.textContent = title;
  modalDesc.textContent = desc;
  modalVideoFrame.removeAttribute('src');
  modalVideoWrap.classList.add('hidden');
  modalExternalLink.classList.add('hidden');
  modalImage.classList.remove('hidden');
  modalImage.src = imgSrc;
  modalImage.alt = title;
  presentModalFromTrigger(triggerEl);
}

function openVideoModal(title, desc, videoId, externalUrl, triggerEl) {
  hideReelSlot();
  modalExternalLink.textContent = 'Watch on YouTube ↗';
  modalTitle.textContent = title;
  modalDesc.textContent = window.location.protocol === 'file:'
    ? `${desc} · Local file:// blocks YouTube embeds — preview via http://localhost or click Watch on YouTube ↗`
    : desc;
  modalImage.classList.add('hidden');
  modalImage.removeAttribute('src');
  modalVideoWrap.classList.remove('hidden');
  if (window.location.protocol !== 'file:') {
    modalVideoFrame.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
  } else {
    modalVideoFrame.removeAttribute('src');
  }
  if (externalUrl) {
    modalExternalLink.href = externalUrl;
    modalExternalLink.classList.remove('hidden');
  } else {
    modalExternalLink.classList.add('hidden');
  }
  presentModalFromTrigger(triggerEl);
}

// Instagram reel: Instagram's own 9:16 player inside the showcase modal
const modalReelWrap = document.getElementById('modalReelWrap');
function openReelModal(item, triggerEl) {
  modalTitle.textContent = item.title;
  modalDesc.textContent = item.desc || item.tag;
  modalImage.classList.add('hidden');
  modalImage.removeAttribute('src');
  modalVideoFrame.removeAttribute('src');
  modalVideoWrap.classList.add('hidden');
  const frame = document.createElement('iframe');
  frame.title = `${item.title} — Instagram player`;
  frame.src = `https://www.instagram.com/reel/${item.code}/embed/`;
  frame.loading = 'lazy';
  frame.allow = 'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share';
  frame.setAttribute('scrolling', 'no');
  modalReelWrap.replaceChildren(frame);
  modalReelWrap.classList.remove('hidden');
  if (modalShell) modalShell.classList.add('is-reel');
  modalExternalLink.href = item.url;
  modalExternalLink.textContent = 'Open on Instagram ↗';
  modalExternalLink.classList.remove('hidden');
  presentModalFromTrigger(triggerEl);
}

function hideReelSlot() {
  const w = document.getElementById('modalReelWrap');
  if (w) { w.replaceChildren(); w.classList.add('hidden'); }
  if (modalShell) modalShell.classList.remove('is-reel');
}

function closeProjectModal() {
  if (modal.classList.contains('hidden')) return;
  modalVideoFrame.removeAttribute('src');
  modalReelWrap.replaceChildren();
  modal.classList.remove('is-open');
  modal.classList.add('is-closing');
  document.body.style.overflow = '';

  const finishClose = () => {
    modal.classList.add('hidden');
    modal.classList.remove('is-closing');
    modalVideoWrap.classList.add('hidden');
    modalReelWrap.classList.add('hidden');
    if (modalShell) modalShell.classList.remove('is-reel');
    modalExternalLink.textContent = 'Watch on YouTube ↗';
    if (modalShell) modalShell.style.transform = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  if (modalReducedMotionMq.matches || !modalShell) {
    finishClose();
    return;
  }

  const { dx, dy } = getTriggerDelta(lastFocusedEl);
  modalShell.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(0.9)`;
  modalCloseTimer = setTimeout(finishClose, 240);
}

modalCloseBtn.addEventListener('click', closeProjectModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeProjectModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
    closeProjectModal();
  }
});
