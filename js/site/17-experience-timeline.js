// 17-experience-timeline — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Experience: Galactic Odyssey timeline — a comet travels down the axis on scroll,
// lighting Moon → Earth → Sun, and comes to rest at the monolith.
(function initOdysseyTimeline() {
  const section = document.getElementById('experience');
  const timeline = document.getElementById('odysseyTimeline');
  if (!section || !timeline) return;

  const axis = timeline.querySelector('.odyssey-axis');
  const stops = Array.from(timeline.querySelectorAll('.odyssey-stop'));
  const bodies = stops.map((stop) => stop.querySelector('.odyssey-body'));
  if (!axis || !stops.length || bodies.some((b) => !b)) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  timeline.classList.add('odyssey-ready');

  // Body centres are unaffected by their scale transform, so this stays accurate while animating.
  function centerY(el) {
    const r = el.getBoundingClientRect();
    return r.top + r.height / 2;
  }

  // Axis runs exactly from the first body (Moon) to the last (Monolith).
  function layoutAxis() {
    const top = timeline.getBoundingClientRect().top;
    const start = centerY(bodies[0]) - top;
    const end = centerY(bodies[bodies.length - 1]) - top;
    axis.style.top = start + 'px';
    axis.style.bottom = 'auto';
    axis.style.height = Math.max(0, end - start) + 'px';
  }

  if (reduceMotion) {
    layoutAxis();
    section.style.setProperty('--odyssey-p', '1');
    stops.forEach((stop) => stop.classList.add('is-lit'));
    window.addEventListener('resize', layoutAxis);
    return;
  }

  let ticking = false;
  function update() {
    ticking = false;
    const a = axis.getBoundingClientRect();
    // Comet follows a scan line at 60% of the viewport height. When the film scroll holds the
    // section on screen, the hold's extra scroll is added to the run so the comet keeps travelling.
    const film = window.FilmScenes;
    const held = film ? film.heldOffset(section) : 0;
    const holdLen = film ? film.holdLength(section) : 0;
    const p = a.height > 0
      ? Math.min(1, Math.max(0, (window.innerHeight * 0.6 - (a.top - held)) / (a.height + holdLen)))
      : 0;
    section.style.setProperty('--odyssey-p', p.toFixed(4));
    // Comet fades out once it reaches the monolith.
    section.style.setProperty('--comet-o', p > 0 && p < 1 ? '1' : '0');

    const cometY = a.top + p * a.height;
    bodies.forEach((body, i) => {
      stops[i].classList.toggle('is-lit', centerY(body) <= cometY + 2);
    });
  }
  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }
  function relayout() {
    layoutAxis();
    requestUpdate();
  }

  relayout();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();
