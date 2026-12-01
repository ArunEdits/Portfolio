// 16-hero-scroll-cue — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Hero Scroll Cue action
(function initHeroScrollCue() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollCue = document.getElementById('heroScrollCue');
  const nextTarget = document.getElementById('innerFlowContainer');
  if (scrollCue && nextTarget) {
    scrollCue.addEventListener('click', () => {
      const y = window.FilmScenes && window.FilmScenes.statementReadY ? window.FilmScenes.statementReadY() : null;
      if (y != null) window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
      else nextTarget.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
})();
