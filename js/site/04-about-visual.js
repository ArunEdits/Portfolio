// 04-about-visual — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// About Edit Bay card visual toggle:
// Flip USE_KEYCAP_CLUSTER false <-> true anytime (or override in URL with ?about=keycap / ?about=photo).
const USE_KEYCAP_CLUSTER = false;
const aboutModeParam = new URLSearchParams(window.location.search).get('about');
let isKeycapActive = aboutModeParam === 'keycap'
  ? true
  : (aboutModeParam === 'photo' ? false : USE_KEYCAP_CLUSTER);

const aboutAstronautImg = document.getElementById('aboutAstronautImg');
const aboutKeycapFrame = document.getElementById('aboutKeycapFrame');
const aboutVisualToggle = document.getElementById('aboutVisualToggle');
const aboutVisualToggleLabel = document.getElementById('aboutVisualToggleLabel');

function syncAboutVisual(showKeycap) {
  isKeycapActive = Boolean(showKeycap);
  if (aboutAstronautImg) aboutAstronautImg.classList.toggle('hidden', isKeycapActive);
  if (aboutKeycapFrame) {
    aboutKeycapFrame.classList.toggle('hidden', !isKeycapActive);
    if (isKeycapActive && !aboutKeycapFrame.getAttribute('src')) {
      aboutKeycapFrame.src = aboutKeycapFrame.dataset.src || 'images/edit_keycap_cluster_3d.html';
    }
  }
  if (aboutVisualToggle) {
    aboutVisualToggle.setAttribute('aria-checked', String(isKeycapActive));
    aboutVisualToggle.classList.toggle('is-keycap', isKeycapActive);
  }
  if (aboutVisualToggleLabel) {
    aboutVisualToggleLabel.textContent = isKeycapActive ? 'Photo ⇄' : 'Keycap ⇄';
  }
}

syncAboutVisual(isKeycapActive);
if (aboutVisualToggle) {
  aboutVisualToggle.addEventListener('click', () => syncAboutVisual(!isKeycapActive));
}
