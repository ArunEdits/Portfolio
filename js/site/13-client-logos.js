// 13-client-logos — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// "I'm Arun" types in once the sunrise has finished (the globe's sunrise takes 3.4 s), one letter at a
// time with a slightly human rhythm, then a thin cursor blinks after the last letter.
// Name roll: the page scroll slides the big studio names left and the logo row right;
// the name nearest the centre of the screen fills solid. Reduced motion: both rows rest.
(function initClientRoll() {
  const namesWrap = document.querySelector('.client-names-wrap');
  const namesTrack = namesWrap && namesWrap.querySelector('.client-names-track');
  const logosTrack = document.querySelector('.client-logos-track');
  if (!namesWrap || !namesTrack || !logosTrack) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const names = Array.from(namesTrack.children);
  const logos = Array.from(logosTrack.children);
  logosTrack.classList.add('is-scroll-driven');
  let inView = false;
  let ticking = false;
  let center = null;
  const mod = (a, n) => ((a % n) + n) % n;

  function update() {
    ticking = false;
    if (!inView) return;
    const r = namesWrap.getBoundingClientRect();
    const lw = logosTrack.parentElement.getBoundingClientRect();
    const halfN = namesTrack.scrollWidth / 2;            // both tracks hold their set twice
    const halfL = logosTrack.scrollWidth / 2;
    const mid = window.innerWidth / 2;
    // 0 when the band sits in the middle of the screen: then the Divo + Prime Video logos are centred
    // (names move left, logos right)
    const t = window.innerHeight / 2 - (r.top + r.height / 2);
    // names: Divo sits at the centre as the band rises into view, then Prime Video, aha and
    // KadhaiShorts pass through the centre as the page scrolls on
    const tEnter = -(window.innerHeight / 2 + r.height / 2);
    const n0 = names[0];
    const nameX = mid - r.left - (n0.offsetLeft + n0.offsetWidth / 2) - (t - tEnter) * 0.9 * Math.min(1, window.innerWidth / 1000);   // slower on narrow screens
    const l0 = logos[0];
    const l1 = logos[1] || l0;
    const logoAnchor = (l0.offsetLeft + l1.offsetLeft + l1.offsetWidth) / 2;
    const logoX = mid - lw.left - logoAnchor + t * 0.55;
    if (halfN > 0) namesTrack.style.transform = `translate3d(${(-mod(-nameX, halfN)).toFixed(1)}px,0,0)`;
    if (halfL > 0) logosTrack.style.transform = `translate3d(${(-mod(-logoX, halfL)).toFixed(1)}px,0,0)`;
    // fill the name closest to the middle of the screen
    let best = null;
    let bestD = Infinity;
    names.forEach((n) => {
      const b = n.getBoundingClientRect();
      // a name that covers the middle wins outright (long names on phones are wider than the screen)
      const d = b.left <= mid && b.right >= mid ? 0 : Math.abs(b.left + b.width / 2 - mid);
      if (d < bestD) { bestD = d; best = n; }
    });
    if (best !== center) {
      if (center) center.classList.remove('is-center');
      if (best) best.classList.add('is-center');
      center = best;
    }
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    request();
  }, { rootMargin: '100px 0px' }).observe(namesWrap);
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(request);
})();
