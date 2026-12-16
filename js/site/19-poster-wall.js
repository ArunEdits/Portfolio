// 19-poster-wall — Thumbnails & Posters as a wall: justified rows (each piece keeps its shape; each row fills the width exactly)
(function initPosterWall() {
  const section = document.getElementById('workTabGallery');
  if (!section) return;
  const head = section.querySelector('.max-w-6xl');
  const wall = document.createElement('div');
  wall.className = 'pw-wall';
  head.after(wall);
  const tabs = section.querySelector('[role="tablist"]');
  const count = document.createElement('span');
  count.className = 'pw-count';
  if (tabs) tabs.parentElement.appendChild(count);
  const aspects = new Map();
  const aspectOf = (it) => aspects.get(it.src) || getItemAspect(it);
  let items = [];

  function build() {
    items = (typeof filteredGallery !== 'undefined' && filteredGallery.length) ? filteredGallery.slice() : galleryItems.slice();
    if (typeof activeGalleryFilter === 'undefined' || activeGalleryFilter === 'all') {
      // mix the formats so every row varies: three thumbnails, one poster; a banner every third round
      const yt = items.filter((i) => i.category === 'YouTube-Thumbnails');
      const po = items.filter((i) => i.category.startsWith('OTT-Posters'));
      const ba = items.filter((i) => i.category === 'Channel-Banners');
      const mixed = [];
      for (let round = 0; yt.length || po.length || ba.length; round++) {
        mixed.push(...yt.splice(0, 3));
        if (po.length) mixed.push(po.shift());
        if (round % 3 === 2 && ba.length) mixed.push(ba.shift());
      }
      items = mixed;
    }
    count.textContent = `${String(items.length).padStart(2, '0')} pieces`;
    layout();
  }
  function layout() {
    const W = wall.clientWidth - parseFloat(getComputedStyle(wall).paddingLeft) * 2;
    const phone = window.innerWidth < 640;
    const gap = phone ? 4 : 6;
    wall.style.setProperty('--pw-gap', gap + 'px');
    const target = phone ? 112 : Math.max(170, Math.min(300, window.innerWidth * 0.17));
    const rows = [];
    let row = [], sum = 0;
    items.forEach((it) => {
      row.push(it); sum += aspectOf(it);
      const w = sum * target + gap * (row.length - 1);
      if (w >= W) { rows.push({ row, h: (W - gap * (row.length - 1)) / sum }); row = []; sum = 0; }
    });
    if (row.length) {
      const fillH = (W - gap * (row.length - 1)) / sum;
      rows.push({ row, h: Math.min(target * 1.15, fillH) }); // a short last row stays near the target height
    }
    wall.replaceChildren(...rows.map(({ row, h }) => {
      const r = document.createElement('div');
      r.className = 'pw-row';
      row.forEach((it) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pw-item';
        b.style.width = `${(aspectOf(it) * h).toFixed(2)}px`;
        b.style.height = `${h.toFixed(2)}px`;
        b.setAttribute('aria-label', `Open ${it.title}`);
        const img = document.createElement('img');
        img.src = it.src; img.alt = it.title; img.loading = 'lazy'; img.decoding = 'async'; img.draggable = false;
        img.addEventListener('load', () => {
          const a = img.naturalWidth / img.naturalHeight;
          if (a && Math.abs(a - aspectOf(it)) > 0.02) { aspects.set(it.src, a); scheduleLayout(); }
        }, { once: true });
        b.append(img);
        b.addEventListener('click', () => openProjectModal(it.title, it.label || '', it.src, b));
        r.append(b);
      });
      return r;
    }));
  }
  let pend = 0;
  const scheduleLayout = () => { cancelAnimationFrame(pend); pend = requestAnimationFrame(layout); };
  document.querySelectorAll('.gallery-filter-btn').forEach((btn) => btn.addEventListener('click', () => setTimeout(build, 0)));
  let lw = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== lw) { lw = window.innerWidth; scheduleLayout(); } });
  build();
})();
