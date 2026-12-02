// 20-rolling-wall — Thumbnails & Posters opens as a tilted wall (css/site/17-rolling-wall.css): 4 rows on
// desktop and phones, each grouped by shape and rolling in the opposite direction to its neighbour.
// Scrolling the page speeds the rows up for a moment; hovering a piece pauses its row; the button pauses
// everything. "View all" or any filter switches to the poster wall (19-poster-wall.js). Reduced motion:
// the tilted wall stands still.
(function initRollingWall() {
  const section = document.getElementById('workTabGallery');
  if (!section || typeof galleryItems === 'undefined') return;
  const head = section.querySelector('.max-w-6xl');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phoneMq = window.matchMedia('(max-width: 639px)');

  const yt = galleryItems.filter((i) => i.category === 'YouTube-Thumbnails');
  const po = galleryItems.filter((i) => i.category.startsWith('OTT-Posters'));
  const ba = galleryItems.filter((i) => i.category === 'Channel-Banners');
  const half = Math.ceil(yt.length / 2);
  const weave = (a, b, every) => { const out = []; let j = 0; a.forEach((x, i) => { out.push(x); if ((i + 1) % every === 0 && j < b.length) out.push(b[j++]); }); return out.concat(b.slice(j)); };

  const rw = document.createElement('div');
  rw.className = 'rw';
  rw.innerHTML = `
    <div class="rw-stage" aria-label="Thumbnails and posters, rolling">
      <div class="rw-tilt"></div>
      <button type="button" class="rw-pause" aria-pressed="false" aria-label="Pause the rolling wall">
        <svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.6" height="9" rx=".6" fill="currentColor"/><rect x="7.4" y="1.5" width="2.6" height="9" rx=".6" fill="currentColor"/></svg>
      </button>
    </div>
    <div class="rw-actions"><button type="button" class="rw-all">View all <span>${galleryItems.length}</span></button></div>`;
  head.after(rw);
  const tilt = rw.querySelector('.rw-tilt');
  const pauseBtn = rw.querySelector('.rw-pause');
  section.classList.add('rw-mode');

  const aspects = new Map();
  const aspectOf = (it) => aspects.get(it.src) || getItemAspect(it);
  let rows = [];

  // Every row mixes all shapes, and the 42 pieces are dealt across the rows (each title once on the
  // wall). One Viduthalai thumbnail leads each row, so they are seen first.
  const isVid = (i) => /viduthalai/i.test(i.title);
  function rowSets() {
    const n = 4;
    const vid = galleryItems.filter(isVid);
    const rest = galleryItems.filter((i) => !isVid(i));
    const cats = [
      rest.filter((i) => i.category === 'YouTube-Thumbnails'),
      rest.filter((i) => i.category.startsWith('OTT-Posters')),
      rest.filter((i) => i.category === 'Channel-Banners'),
    ];
    const deal = Array.from({ length: n }, () => ({ yt: [], po: [], ba: [] }));
    cats[0].forEach((it, k) => deal[k % n].yt.push(it));
    cats[1].forEach((it, k) => deal[(k + 1) % n].po.push(it));
    cats[2].forEach((it, k) => deal[(n - 1 - k) % n].ba.push(it));   // banners go to the rows with fewer thumbnails
    return deal.map((d, ri) => {
      const out = [];
      // rhythm: two thumbnails, a poster, two thumbnails, a banner …
      let turn = 0;
      while (d.yt.length || d.po.length || d.ba.length) {
        out.push(...d.yt.splice(0, 2));
        if (turn % 2 === 0 ? d.po.length : !d.ba.length && d.po.length) out.push(d.po.shift());
        else if (d.ba.length) out.push(d.ba.shift());
        turn++;
      }
      if (vid[ri]) out.splice(Math.min(2, out.length), 0, vid[ri]);
      return out;
    });
  }

  function makeItem(it, h) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rw-item';
    b.style.width = `${(aspectOf(it) * h).toFixed(1)}px`;
    b.setAttribute('aria-label', `Open ${it.title}`);
    const img = document.createElement('img');
    img.src = it.src; img.alt = it.title; img.loading = 'lazy'; img.decoding = 'async'; img.draggable = false;
    img.addEventListener('load', () => {
      const a = img.naturalWidth / img.naturalHeight;
      if (a && Math.abs(a - aspectOf(it)) > 0.02) { aspects.set(it.src, a); scheduleBuild(); }
    }, { once: true });
    b.append(img);
    b.addEventListener('click', () => openProjectModal(it.title, it.label || '', it.src, b));
    return b;
  }

  function build() {
    const phone = phoneMq.matches;
    const h = phone ? 104 : Math.max(150, Math.min(230, window.innerWidth * 0.145));
    const gap = phone ? 6 : 10;
    tilt.style.setProperty('--rw-h', `${h}px`);
    tilt.style.setProperty('--rw-gap', `${gap}px`);
    const span = tilt.offsetWidth || window.innerWidth * 1.5;
    const keep = rows.map((r) => r.x);
    rows = rowSets().map((set, ri) => {
      const row = document.createElement('div');
      row.className = 'rw-row';
      const track = document.createElement('div');
      track.className = 'rw-track';
      row.append(track);
      // one "set" is the row's pieces, repeated until wider than the tilted wall; the track holds two sets
      const setW = () => set.reduce((w, it) => w + aspectOf(it) * h + gap, 0);
      let reps = Math.max(1, Math.ceil(span / Math.max(1, setW())));
      const seq = [];
      for (let k = 0; k < reps; k++) seq.push(...set);
      const width = seq.reduce((w, it) => w + aspectOf(it) * h + gap, 0);
      seq.concat(seq).forEach((it) => track.append(makeItem(it, h)));
      const dir = ri % 2 === 0 ? -1 : 1;                   // right-to-left, left-to-right, …
      const speed = (phone ? 18 : 26) * [1, 0.82, 1.12, 0.9][ri % 4];
      // start with the row's Viduthalai piece near the middle of the stage (a little staggered per row)
      let x0 = -width * (0.15 + 0.2 * ri);
      const vi = set.findIndex(isVid);
      if (vi >= 0) {
        const left = set.slice(0, vi).reduce((w, it) => w + aspectOf(it) * h + gap, 0) + width;   // in the second copy
        x0 = span / 2 - (left + aspectOf(set[vi]) * h / 2) + [-0.12, 0.1, -0.04, 0.14][ri % 4] * window.innerWidth;
      }
      const r = { row, track, width, dir, speed, x: keep[ri] != null ? keep[ri] : x0, paused: false };
      row.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && e.target.closest('.rw-item')) r.paused = true; });
      row.addEventListener('pointerout', (e) => { if (!row.contains(e.relatedTarget) || !e.relatedTarget.closest('.rw-item')) r.paused = false; });
      return r;
    });
    tilt.replaceChildren(...rows.map((r) => r.row));
    paint();
  }
  let pend = 0;
  const scheduleBuild = () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(build); };

  function paint() {
    rows.forEach((r) => {
      // keep x within one set width so the loop is seamless in both directions
      if (r.x <= -r.width) r.x += r.width;
      if (r.x > 0) r.x -= r.width;
      r.track.style.transform = `translate3d(${r.x.toFixed(2)}px, 0, 0)`;
    });
  }

  // motion: a slow drift, sped up briefly by page scrolling
  let userPaused = false;
  let inView = false;
  let boost = 0;
  let lastY = window.scrollY;
  let lastT = performance.now();
  let raf = 0;
  let prev = 0;
  function tick(t) {
    raf = 0;
    const dt = prev ? Math.min(0.05, (t - prev) / 1000) : 0.016;
    prev = t;
    boost *= Math.pow(0.08, dt);                            // eases back to the drift within about a second
    rows.forEach((r) => { if (!r.paused) r.x += r.dir * r.speed * (1 + boost) * dt; });
    paint();
    if (!userPaused && inView && !document.hidden) raf = requestAnimationFrame(tick);
    else prev = 0;
  }
  const start = () => { if (!raf && !reduce && !userPaused && inView && section.classList.contains('rw-mode')) raf = requestAnimationFrame(tick); };
  window.addEventListener('scroll', () => {
    const now = performance.now();
    const v = Math.abs(window.scrollY - lastY) / Math.max(1, now - lastT);   // px per ms
    lastY = window.scrollY; lastT = now;
    boost = Math.min(5, Math.max(boost, v * 3));
  }, { passive: true });
  new IntersectionObserver((en) => { inView = en[0].isIntersecting; start(); }).observe(rw);
  document.addEventListener('visibilitychange', start);

  pauseBtn.addEventListener('click', () => {
    userPaused = !userPaused;
    pauseBtn.setAttribute('aria-pressed', String(userPaused));
    pauseBtn.setAttribute('aria-label', userPaused ? 'Play the rolling wall' : 'Pause the rolling wall');
    pauseBtn.innerHTML = userPaused
      ? '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8L10.4 6z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.6" height="9" rx=".6" fill="currentColor"/><rect x="7.4" y="1.5" width="2.6" height="9" rx=".6" fill="currentColor"/></svg>';
    start();
  });

  // switching views: "View all" and the filters open the poster wall; "Rolling view" comes back
  const count = section.querySelector('.pw-count');
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'rw-back';
  back.textContent = 'Rolling view';
  if (count) count.after(back);
  function setMode(rolling) {
    section.classList.toggle('rw-mode', rolling);
    if (rolling) start();
  }
  rw.querySelector('.rw-all').addEventListener('click', () => {
    document.querySelector('[data-gallery-filter="all"]')?.click();
    setMode(false);
    const y = section.getBoundingClientRect().top + window.scrollY + 40;
    if (window.lenis) window.lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: 'smooth' });
  });
  document.querySelectorAll('.gallery-filter-btn').forEach((b) => b.addEventListener('click', () => setMode(false)));
  back.addEventListener('click', () => setMode(true));

  let lw = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== lw) { lw = window.innerWidth; scheduleBuild(); } });
  build();
  start();
})();
