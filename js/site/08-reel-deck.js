// 08-reel-deck — classic script: shares top-level names with the other js/site files, so keep the load order in index.html
// Instagram Reels: curved 3D fan deck (side card → bring forward, front card → play in the modal)
(function initReelDeck() {
  const deck = document.getElementById('reelDeck');
  const stage = document.getElementById('reelDeckStage');
  if (!deck || !stage || !reelWorks.length) return;
  const badgeEl = document.getElementById('reelBadge');
  const titleEl = document.getElementById('reelTitle');
  const descEl = document.getElementById('reelDesc');
  const extEl = document.getElementById('reelExternal');
  const countEl = document.getElementById('reelsCount');
  if (countEl) countEl.textContent = `${String(reelWorks.length).padStart(2, '0')} Reels`;
  const tints = [
    ['rgba(55, 129, 252, 0.6)', 'rgba(232, 71, 43, 0.32)', '28%'],
    ['rgba(108, 184, 255, 0.5)', 'rgba(25, 81, 252, 0.45)', '70%'],
    ['rgba(232, 71, 43, 0.45)', 'rgba(55, 129, 252, 0.4)', '40%'],
    ['rgba(25, 81, 252, 0.65)', 'rgba(108, 184, 255, 0.3)', '62%'],
  ];
  let active = 0;
  let suppressClick = false;

  const cards = reelWorks.map((item, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'reel-fan-card';
    const [a, b, x] = tints[idx % tints.length];
    const cover = item.cover
      ? `<img src="${item.cover}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" draggable="false" loading="lazy" decoding="async">`
      : `<span class="reel-cover-art" style="--rc-a:${a};--rc-b:${b};--rc-x:${x}"></span><span class="reel-cover-num">${String(idx + 1).padStart(2, '0')}</span>`;
    card.innerHTML = `
      ${cover}
      <span class="reel-card-shade"></span>
      <span class="reel-card-frame"></span>
      <span class="reel-play-cue"><span class="material-symbols-outlined" aria-hidden="true">play_arrow</span></span>
      <span class="reel-card-label">
        <span class="reel-card-name">${item.title}</span>
        <span class="reel-card-tag">${item.badge || 'REEL'}</span>
      </span>`;
    card.addEventListener('click', () => {
      if (suppressClick) return;
      if (idx === active) openReelModal(item, card);
      else setActive(idx);
    });
    stage.appendChild(card);
    return card;
  });

  function setActive(idx) {
    const n = reelWorks.length;
    active = ((idx % n) + n) % n;
    const r = reelWorks[active];
    badgeEl.textContent = r.badge || 'REEL';
    titleEl.textContent = r.title;
    descEl.textContent = r.desc || r.tag;
    extEl.href = r.url;
    // spread scales with the card size, so the fan fits phones too
    const step = cards[0].offsetWidth * 0.8;
    cards.forEach((el, i) => {
      let off = i - active;
      if (off > n / 2) off -= n;
      if (off < -n / 2) off += n;
      const abs = Math.abs(off);
      const tx = off * step;
      const ty = abs * abs * 10;
      const tz = -abs * abs * 36;
      const ry = off * -22;
      const rot = off * 5;
      const scale = abs === 0 ? 1.04 : abs === 1 ? 0.9 : 0.78;
      el.style.transform = `translateX(${tx}px) translateY(${ty}px) translateZ(${tz}px) rotateY(${ry}deg) rotate(${rot}deg) scale(${scale})`;
      el.style.opacity = abs === 0 ? '1' : abs === 1 ? '0.8' : abs === 2 ? '0.45' : '0';
      el.style.visibility = abs > 2 ? 'hidden' : '';
      el.style.filter = abs === 0 ? 'none' : abs === 1 ? 'brightness(0.88)' : 'brightness(0.68)';
      el.style.zIndex = String(20 - abs);
      el.classList.toggle('is-active', abs === 0);
      el.setAttribute('aria-label', abs === 0 ? `Play ${reelWorks[i].title}` : `Show ${reelWorks[i].title}`);
    });
  }

  document.getElementById('reelPrevBtn').addEventListener('click', () => setActive(active - 1));
  document.getElementById('reelNextBtn').addEventListener('click', () => setActive(active + 1));
  deck.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setActive(active - 1); cards[active].focus({ preventScroll: true }); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setActive(active + 1); cards[active].focus({ preventScroll: true }); }
  });
  // Swipe / drag sideways to move through the deck
  let startX = null;
  let startY = null;
  stage.addEventListener('pointerdown', (e) => { startX = e.clientX; startY = e.clientY; suppressClick = false; });
  stage.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      suppressClick = true;
      setActive(active + (dx < 0 ? 1 : -1));
      setTimeout(() => { suppressClick = false; }, 0);
    }
  });
  stage.addEventListener('pointercancel', () => { startX = null; });
  let resizeTimer = null;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => setActive(active), 120); });
  setActive(0);
})();
