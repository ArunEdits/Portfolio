// 18-scroll-effects — film strip, skill list, horizon edges, OTT film gate, watermark, Lenis smooth scroll
/* Inspired pass (SweetTape + worksruthi): film strip, blur list, orbit marquee, horizon edges,
   tilted OTT collage, footer watermark, smooth scroll. Uses the gallery globals defined above
   (galleryItems, filteredGallery, activeGalleryFilter, setGalleryViewMode, openProjectModal).
   Reduced motion: nothing pins, blurs or drifts. */
(function initInspiredPass() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const smooth = (x) => x * x * (3 - 2 * x);
  const tickers = [];
  let ticking = false;
  const requestTick = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; tickers.forEach((fn) => fn()); });
  };
  const pad2 = (n) => String(n).padStart(2, '0');

  /* ---------- 1. Thumbnails & Posters: horizontal film strip ---------- */
  const scene = document.getElementById('workTabGallery');
  const view = document.getElementById('panoramicView');
  if (scene && view && typeof galleryItems !== 'undefined') {
    const header = scene.querySelector(':scope > .max-w-6xl');
    const sticky = document.createElement('div');
    sticky.className = 'fs-sticky';
    header.before(sticky);
    sticky.append(header, view);
    view.classList.add('fs-mode');

    const strip = document.createElement('div');
    strip.className = 'fs-strip';
    strip.setAttribute('role', 'region');
    strip.setAttribute('aria-label', 'Thumbnails and posters film strip');
    strip.innerHTML = '<div class="fs-ghost" aria-hidden="true">Thumbnails &amp; Posters</div>'
      + '<div class="fs-band"><div class="fs-track"></div></div>'
      + '<div class="fs-meta" aria-hidden="true"><span class="fs-count">01 / 01</span><span class="fs-bar"><i></i></span></div>';
    view.append(strip);
    const ghost = strip.querySelector('.fs-ghost');
    const band = strip.querySelector('.fs-band');
    const track = strip.querySelector('.fs-track');
    const count = strip.querySelector('.fs-count');
    const MAX = 10;
    const K = 1.5; // horizontal pixels per pixel of page scroll
    let dist = 0;
    let frames = [];
    let on = false;

    const aspectOf = (item) => (item.aspect === 'aspect-square' ? 1 : item.aspect === 'aspect-[9/16]' ? 9 / 16 : 16 / 9);
    function pick() {
      const list = filteredGallery || galleryItems;
      if (activeGalleryFilter !== 'all') return list.slice(0, MAX);
      // a mix: take from each kind in turn
      const groups = ['YouTube-Thumbnails', 'OTT-Posters-Square', 'OTT-Posters-Vertical', 'Channel-Banners']
        .map((c) => list.filter((i) => i.category === c));
      const out = [];
      for (let round = 0; out.length < MAX && round < 40; round++) {
        groups.forEach((g, gi) => { const n = gi === 0 ? 2 : 1; for (let k = 0; k < n && out.length < MAX; k++) { const it = g.shift(); if (it) out.push(it); } });
      }
      return out;
    }

    function build() {
      const items = pick();
      const total = (filteredGallery || galleryItems).length;
      frames = items.map((item, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fs-frame';
        b.style.setProperty('--ar', aspectOf(item).toFixed(4));
        b.setAttribute('aria-label', `${item.title} — ${item.label}`);
        b.innerHTML = `<span class="fs-num" aria-hidden="true">▸ ${pad2(i + 1)}</span><span class="fs-clip"><img alt="" decoding="async" draggable="false"></span><span class="fs-cap"><b></b><em></em></span>`;
        const img = b.querySelector('img');
        img.src = item.src;
        if (i > 3) img.loading = 'lazy';
        b.querySelector('b').textContent = item.title;
        b.querySelector('em').textContent = item.label;
        b.addEventListener('click', () => openProjectModal(item.title, item.label, item.src, b));
        b.addEventListener('focus', () => revealFrame(b));
        return b;
      });
      if (total > items.length) {
        const end = document.createElement('button');
        end.type = 'button';
        end.className = 'fs-frame fs-end';
        end.innerHTML = `<span>View all</span><strong>${total}</strong><svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true"><rect x="1.5" y="1" width="8" height="5" rx="0.8" stroke="currentColor" stroke-width="1.2"/><rect x="12.5" y="1" width="8" height="5" rx="0.8" stroke="currentColor" stroke-width="1.2"/><rect x="1.5" y="8" width="8" height="5" rx="0.8" stroke="currentColor" stroke-width="1.2"/><rect x="12.5" y="8" width="8" height="5" rx="0.8" stroke="currentColor" stroke-width="1.2"/></svg>`;
        end.setAttribute('aria-label', `View all ${total} in the grid`);
        end.addEventListener('click', () => {
          setGalleryViewMode('grid');
          syncMode();
          const g = document.getElementById('gridViewContainer');
          const y = g.getBoundingClientRect().top + window.scrollY - 120;
          if (window.lenis) window.lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
        });
        end.addEventListener('focus', () => revealFrame(end));
        frames.push(end);
      }
      track.replaceChildren(...frames);
      layout();
    }

    function syncMode() {
      on = !reduce && galleryViewMode === 'strip';
      scene.classList.toggle('fs-on', on);
      layout();
    }

    let lastH = '';
    function layout() {
      scene.style.height = '';
      if (!on) { dist = 0; update(); notify(); return; }
      dist = Math.max(0, track.scrollWidth - band.clientWidth);
      const padTop = parseFloat(getComputedStyle(scene).paddingTop) || 0;
      scene.style.height = `${Math.round(padTop + sticky.offsetHeight + dist / K)}px`;
      update();
      notify();
    }
    function notify() {
      // other scroll-driven parts (film scenes, astronaut) re-measure when the page length changes
      if (scene.style.height !== lastH) { lastH = scene.style.height; window.dispatchEvent(new Event('resize')); }
    }
    function progress() {
      if (!on || !dist) return 0;
      const padTop = parseFloat(getComputedStyle(scene).paddingTop) || 0;
      const start = scene.getBoundingClientRect().top + padTop;
      return clamp01(-start / (dist / K));
    }
    function update() {
      const p = progress();
      const x = -p * dist;
      track.style.setProperty('--fs-x', `${x.toFixed(1)}px`);
      ghost.style.setProperty('--fs-gx', `${(window.innerWidth * 0.06 - p * dist * 0.35).toFixed(1)}px`);
      strip.style.setProperty('--fs-p', p.toFixed(4));
      if (frames.length) {
        const mid = band.clientWidth / 2 - x;
        let best = 0, bd = Infinity;
        frames.forEach((f, i) => { const d = Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
        const shown = frames[frames.length - 1].classList.contains('fs-end') ? frames.length - 1 : frames.length;
        count.textContent = `${pad2(Math.min(best + 1, shown))} / ${pad2(shown)}`;
      }
    }
    // keyboard: a focused frame that sits off screen scrolls the page so the strip brings it in
    function revealFrame(f) {
      if (!on) return;
      const padTop = parseFloat(getComputedStyle(scene).paddingTop) || 0;
      const sceneTop = scene.getBoundingClientRect().top + window.scrollY + padTop;
      const want = clamp01((f.offsetLeft - (band.clientWidth - f.offsetWidth) / 2) / (dist || 1)) * (dist / K);
      const y = Math.round(sceneTop + want);
      if (window.lenis) window.lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
    }

    tickers.push(update);
    document.querySelectorAll('.gallery-filter-btn').forEach((b) => b.addEventListener('click', () => build()));
    ['viewModeStripBtn', 'viewModeGridBtn'].forEach((id) => document.getElementById(id)?.addEventListener('click', () => syncMode()));
    let rw = window.innerWidth;
    window.addEventListener('resize', () => { if (window.innerWidth !== rw) { rw = window.innerWidth; layout(); } });
    on = !reduce && galleryViewMode === 'strip';
    scene.classList.toggle('fs-on', on);
    build();
  }

  /* ---------- 2. About: the four stat pills become a big list that comes into focus ---------- */
  const pill = document.querySelector('#about [data-component-id="badge-pill"]') || document.querySelector('[data-component-id="badge-pill"]');
  const reel = pill && pill.parentElement;
  if (reel) {
    reel.classList.add('skill-reel');
    // the "+" sign is set light
    reel.querySelectorAll(':scope > span > span:last-child').forEach((t) => {
      if (t.textContent.includes('+')) t.innerHTML = t.textContent.replace(/[<>&]/g, '').replace('+', '<span class="skill-plus">+</span>');
    });
    const lines = Array.from(reel.children);
    const aboutScene = reel.closest('[data-film-scene]');
    const sid = aboutScene && aboutScene.dataset.filmScene;
    const setAll = (s) => lines.forEach((l) => l.style.setProperty('--s', s));
    if (reduce) setAll(1);
    else {
      tickers.push(() => {
        // phones (About taller than the screen, not held): the lines come into focus as they scroll in
        // held About: the list starts coming into focus just as "I DESIGN IMPACT." leaves the frame
        const film = window.FilmScenes;
        let p = film && sid && window.innerWidth >= 768
          ? (film.afterZoom ? film.afterZoom(0.15) : film.progress(sid))
          : null;
        if (p == null) {
          // no film scroll: run on the list's own position (bottom of screen → upper third)
          const r = reel.getBoundingClientRect();
          p = clamp01((window.innerHeight - r.top) / (window.innerHeight * 0.75)) * 0.62;
        }
        const f = (p / 0.6) * lines.length;
        lines.forEach((l, i) => l.style.setProperty('--s', smooth(clamp01(f - i)).toFixed(3)));
      });
    }
  }

  /* ---------- 4. Planet-curve horizon edge above Work ---------- */
  const work = document.getElementById('work');
  if (work) {
    const edge = document.createElement('div');
    edge.className = 'horizon-edge';
    edge.setAttribute('aria-hidden', 'true');
    work.prepend(edge);
  }

  /* ---------- 5. OTT & Commercial: film gate — cards glide in from the sides, pictures open like a shutter ---------- */
  const ottGrid = document.querySelector('#workTabServices .grid');
  if (ottGrid && !reduce) {
    ottGrid.classList.add('ott-b');
    const cards = Array.from(ottGrid.children);
    tickers.push(() => {
      const vh = window.innerHeight;
      cards.forEach((card, i) => {
        const t = (vh - card.getBoundingClientRect().top) / (vh * 0.6) - i * 0.08;
        card.style.setProperty('--p', smooth(clamp01(t)).toFixed(3));
        card.style.setProperty('--q', Math.min(1, smooth(clamp01(t - 0.35)) / 0.65).toFixed(3));
      });
    });
  }

  /* ---------- 6. Giant faint name rising behind the Moon horizon ---------- */
  const ground = document.querySelector('.end-ground');
  if (ground && !ground.querySelector('.end-watermark')) {
    const wm = document.createElement('div');
    wm.className = 'end-watermark';
    wm.setAttribute('aria-hidden', 'true');
    wm.textContent = 'Arun';
    ground.prepend(wm);
    // rises from behind the horizon over the last stretch of the page (stays risen with reduced motion)
    if (!reduce) {
      let wmTick = false;
      const wmSync = () => {
        wmTick = false;
        const r = ground.getBoundingClientRect();
        const t = clamp01((window.innerHeight - r.top) / (r.height * 0.95));
        wm.style.setProperty('--rise', smooth(t).toFixed(3));
      };
      window.addEventListener('scroll', () => { if (!wmTick) { wmTick = true; requestAnimationFrame(wmSync); } }, { passive: true });
      window.addEventListener('resize', wmSync, { passive: true });
      wmSync();
    }
  }

  /* ---------- 7. Smooth scroll (Lenis, MIT — darkroomengineering/lenis) ---------- */
  if (!reduce && typeof window.Lenis === 'function') {
    const lenis = new window.Lenis({
      autoRaf: true,
      lerp: 0.1,
      smoothWheel: true,
      // a wheel turn the sprocket wheel (or any other part) already used is left alone
      virtualScroll: (data) => !(data.event && data.event.defaultPrevented),
      prevent: (node) => Boolean(node && node.closest && node.closest('#projectModal')),
    });
    window.lenis = lenis;
    const modal = document.getElementById('projectModal');
    if (modal) {
      new MutationObserver(() => { if (modal.classList.contains('hidden')) lenis.start(); else lenis.stop(); })
        .observe(modal, { attributes: true, attributeFilter: ['class'] });
    }
    lenis.on('scroll', requestTick);
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  window.addEventListener('load', requestTick);
  requestTick();
})();
