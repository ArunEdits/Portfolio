// 15-hero-typing — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// "I'm Arun" types in once the sunrise has finished (the globe's sunrise takes 3.4 s), one letter at a
// time with a slightly human rhythm, then a thin cursor blinks after the last letter.
(function initHeroTyping() {
  const title = document.querySelector('#heroContent .hero-hello');
  const type = title && title.querySelector('.hero-type');
  const caret = title && title.querySelector('.hero-caret');
  if (!title || !type || !caret) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const text = type.textContent;
  type.textContent = '';
  const chars = Array.from(text).map((ch) => {
    const span = document.createElement('span');
    span.className = 'ht-c';
    span.textContent = ch;
    type.appendChild(span);
    return span;
  });
  let shown = 0;

  // the cursor sits just after the last visible letter, as tall as the letters
  function placeCaret() {
    const last = chars[Math.max(0, shown - 1)];
    if (!last) return;
    const t = title.getBoundingClientRect();
    const r = last.getBoundingClientRect();
    const x = shown === 0 ? r.left - t.left : r.right - t.left;
    const fs = parseFloat(getComputedStyle(title).fontSize) || 60;
    caret.style.transform = `translate(${(x + fs * 0.08).toFixed(1)}px, ${(r.top - t.top + r.height * 0.1).toFixed(1)}px)`;
    caret.style.height = `${(r.height * 0.78).toFixed(1)}px`;
  }

  if (reduceMotion) {
    chars.forEach((c) => c.classList.add('is-on'));
    return;
  }

  const START = 3400; // same as the sunrise in initHeroGlobe
  const t0 = performance.now();
  let blinkTimer = 0;

  // the name types itself: one letter at a time, a beat at the space
  let typing = false;
  function typeNext() {
    chars[shown].classList.add('is-on');
    shown += 1;
    placeCaret();
    if (shown < chars.length) {
      const ch = chars[shown - 1].textContent;
      const pause = ch === ' ' ? 170 : 95 + Math.random() * 60;
      setTimeout(typeNext, pause);
    } else {
      caret.classList.add('is-blinking');
    }
  }
  function startTyping(delay) {
    if (typing) return;
    typing = true;
    clearTimeout(blinkTimer);
    placeCaret();
    caret.classList.add('is-on');
    caret.classList.remove('is-blinking');
    setTimeout(typeNext, delay);
  }

  const film = window.FilmScenes;
  if (film && film.active && film.statementPhase && film.statementPhase()) {
    // Film scroll: only the blinking cursor waits after the sunrise; the visitor's first scroll
    // (wheel, swipe, keys or scrollbar) sets the name typing on its own
    blinkTimer = setTimeout(() => {
      if (typing) return;
      placeCaret();
      caret.classList.add('is-on', 'is-blinking');
    }, Math.max(0, START - (performance.now() - t0)));
    const kick = () => {
      startTyping(60);
      ['wheel', 'touchmove', 'keydown', 'scroll'].forEach((ev) => window.removeEventListener(ev, kick));
    };
    ['wheel', 'touchmove', 'keydown', 'scroll'].forEach((ev) => window.addEventListener(ev, kick, { passive: true }));
    if (window.scrollY > 0) kick();
  } else {
    // no film scroll: the name types itself after the sunrise
    setTimeout(() => startTyping(140), Math.max(0, START - (performance.now() - t0)));
  }

  window.addEventListener('resize', placeCaret, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeCaret);
})();
