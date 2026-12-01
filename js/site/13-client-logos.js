// 13-client-logos — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Paparazzi flashes on the client logos, alternating the left and right half of the strip.
// The tempo changes in a loop: a fast burst, slow, medium, fast again. Busier phases get more
// double flickers and more moments where both sides fire at once.
(function initLogoFlashes() {
  const wrap = document.querySelector('.client-logos-wrap');
  if (!wrap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const logos = Array.from(wrap.querySelectorAll('.client-logo'));
  const phone = window.matchMedia('(max-width: 767px)');
  let inView = false;
  let timer = 0;
  let side = 0;           // 0 = left half, 1 = right half
  let last = null;
  const rand = (a, b) => a + Math.random() * (b - a);
  // gap: ms between flashes; n: how many flashes the phase lasts; dbl / pair: chances
  const TEMPOS = [
    { name: 'fast',   gap: [110, 260],   n: [5, 8], dbl: 0.3,  pair: 0.35 },
    { name: 'slow',   gap: [1100, 1800], n: [2, 3], dbl: 0.1,  pair: 0 },
    { name: 'medium', gap: [450, 750],   n: [3, 5], dbl: 0.2,  pair: 0.2 },
    { name: 'fast',   gap: [90, 220],    n: [6, 9], dbl: 0.35, pair: 0.4 },
  ];
  let phase = 0;
  let left = 0;                      // flashes left in the current phase
  const tempo = () => TEMPOS[phase];
  function nextFlashGap() {
    if (left <= 0) {
      phase = (phase + 1) % TEMPOS.length;
      const t = tempo();
      left = Math.round(rand(t.n[0], t.n[1]));
      if (t.name === 'slow') return rand(900, 1400);   // a short breath before slowing down
    }
    left -= 1;
    const t = tempo();
    return rand(t.gap[0], t.gap[1]) * (phone.matches ? 1.6 : 1);
  }

  function visibleOn(sideIdx, wr) {
    const inset = wr.width * 0.1;           // skip the faded edges
    const mid = wr.left + wr.width / 2;
    return logos.filter((img) => {
      if (img === last || img.classList.contains('is-flash') || img.classList.contains('is-flash-double')) return false;
      const r = img.getBoundingClientRect();
      if (r.left < wr.left + inset || r.right > wr.right - inset) return false;
      const c = r.left + r.width / 2;
      return sideIdx === 0 ? c < mid : c >= mid;
    });
  }
  function pop(img, double) {
    const cls = double ? 'is-flash-double' : 'is-flash';
    img.classList.remove('is-flash', 'is-flash-double');
    void img.offsetWidth;                    // restart the animation
    img.classList.add(cls);
    img.addEventListener('animationend', () => img.classList.remove(cls), { once: true });
  }
  function flash() {
    const wr = wrap.getBoundingClientRect();
    const pick = (sideIdx) => {
      const pool = visibleOn(sideIdx, wr);
      return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
    };
    const a = pick(side);
    const t = tempo();
    if (a) { pop(a, Math.random() < t.dbl); last = a; }
    // now and then the other side fires at the same moment
    if (Math.random() < t.pair * (phone.matches ? 0.5 : 1)) {
      const b = pick(1 - side);
      if (b) pop(b, false);
    }
    side = 1 - side;
  }
  function schedule() {
    clearTimeout(timer);
    if (!inView || document.hidden) return;
    timer = setTimeout(() => { flash(); schedule(); }, nextFlashGap());
  }
  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    schedule();
  }).observe(wrap);
  document.addEventListener('visibilitychange', schedule);
})();
