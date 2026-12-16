// 01-film-scenes — the page plays as held scenes (window.FilmScenes); loaded before the other site scripts
/* Film scroll — the page plays as scenes.
 * Each [data-film-scene][data-film-hold] wraps a .film-frame. The wrapper is made taller by
 * hold × viewport height, and the frame sticks while that extra scroll passes (pure CSS sticky,
 * so it stays in lock-step with scrolling).
 *   data-film-out="fade"  content fades to black over the last part of the hold
 *   data-film-in="fade"   content fades up from black as the scene arrives
 * API for other scripts: window.FilmScenes.{ active, progress(id), heldOffset(el), holdLength(el) }
 * Reduced motion: nothing is held. */
(function initFilmScenes() {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes = Array.from(document.querySelectorAll('[data-film-scene]')).map((el) => {
    const frame = el.querySelector(':scope > [data-film-frame]');
    return {
      el,
      id: el.dataset.filmScene,
      title: el.dataset.filmTitle || '',
      hold: frame ? parseFloat(el.dataset.filmHold || '0') : 0,
      frame,
      content: frame ? frame.firstElementChild : null, // the section itself (not layers added later)
      fadeIn: el.dataset.filmIn === 'fade',
      fadeOut: el.dataset.filmOut === 'fade',
      holdPx: 0,
    };
  });
  const held = scenes.filter((s) => s.hold > 0);
  const active = !reduceMotion && held.length > 0;

  // Statement scene (the hero): fade the mask in, hold it, then zoom through the dot into the scene
  // marked data-film-under, which is already stuck in place underneath when the zoom starts.
  const statement = scenes.find((s) => s.el.hasAttribute('data-film-statement') && s.hold > 0) || null;
  const under = scenes.find((s) => s.el.hasAttribute('data-film-under') && s.hold > 0) || null;
  const mask = document.getElementById('statementMask');
  const maskText = mask && mask.querySelector('.statement-mask-text');
  let pivotShift = { x: 0, y: 0 }; // zoom pivot relative to the screen centre (untransformed)
  // Phases (fractions of the statement hold, set in layout()): black closes in around the words over
  // the first half screen, the words are read, then the zoom
  const PH = { darkEnd: 0.23, zoom: 0.67 };
  let textBox = { top: 0, bottom: 0 }; // untransformed position of the words (for framing the Earth)
  let zoomMax = 60;
  let vh = window.innerHeight;
  let lastW = window.innerWidth;

  function layout() {
    if (!active) return;
    const mobile = window.innerWidth < 768;
    held.forEach((s) => {
      s.el.style.height = '';
      const fh = s.frame.offsetHeight;
      // phones get shorter holds, except the statement (its rise must match one screen of scroll)
      s.holdPx = Math.round(s.hold * vh * (mobile && !s.el.hasAttribute('data-film-statement') ? 0.6 : 1));
      // Taller than the screen: it scrolls until its bottom is in view, then holds
      s.frame.style.top = `${Math.min(0, vh - fh)}px`;
      s.el.style.height = `${fh + s.holdPx}px`;
    });
    if (statement && statement.holdPx) {
      // the zoom still starts where it did; the words arrive sooner and the dark comes after they lock
      PH.zoom = Math.min(0.8, (vh * 1.45) / stHold());
    }
    if (statement && under && mask) {
      // About starts sticking exactly when the zoom starts, under the statement's frame,
      // and its own hold is lengthened by the zoom so it still holds as long afterwards.
      const zoomPx = Math.round(stHold() * (1 - PH.zoom));
      const fh = under.frame.offsetHeight;
      under.zoomPx = zoomPx;
      // Taller than the screen (About on phones): pinned on its top only while the zoom plays, then it
      // scrolls on natively (no script moves it, so it never lags the finger)
      under.panPx = 0;
      if (fh > vh * 1.05) {
        under.frame.style.top = '0px';
        under.holdPx = 0;
      }
      under.holdPx += zoomPx;
      under.el.style.marginTop = `${-(statement.frame.offsetHeight + zoomPx)}px`;
      under.el.style.height = `${fh + under.holdPx}px`;
      measureMask();
    }
  }

  // Zoom pivot: the solid letter stem (an I, or the stem of a T) nearest the screen centre,
  // so the camera pushes straight in through a letter. Measured untransformed.
  function measureMask() {
    if (!maskText) return;
    const prevT = maskText.style.transform;
    const prevM = '';
    const prevD = mask.style.display;
    maskText.style.transform = 'none';
    mask.style.transform = 'none';
    mask.style.display = 'flex';
    const t = maskText.getBoundingClientRect();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    let best = null;
    maskText.querySelectorAll('.sm-pv').forEach((el) => {
      const r = el.getBoundingClientRect();
      const isT = el.dataset.stem === 't';
      const x = r.left + r.width / 2;
      const y = r.top + r.height * (isT ? 0.62 : 0.55); // a T's stem hangs below its bar
      const d = Math.hypot(x - cx, y - cy);
      if (!best || d < best.d) best = { d, x, y, w: r.width * (isT ? 0.3 : 0.55) };
    });
    if (statement && statement.holdPx) PH.darkEnd = (vh * 0.5) / stHold();
    textBox = { top: t.top, bottom: t.bottom };
    if (best) {
      maskText.style.transformOrigin = `${(best.x - t.left).toFixed(1)}px ${(best.y - t.top).toFixed(1)}px`;
      pivotShift = { x: best.x - cx, y: best.y - cy };
      // big enough for the stem to cover the whole screen
      zoomMax = (Math.hypot(window.innerWidth, window.innerHeight) * 1.2) / Math.max(4, best.w * 0.8);
    }
    maskText.style.transform = prevT;
    mask.style.transform = prevM;
    mask.style.display = prevD;
  }

  const smooth = (x) => x * x * (3 - 2 * x);
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  function updateStatement() {
    if (!statement || !mask || !statement.holdPx) return;
    const off = stOff();
    const p = stProgress();
    const on = off > 0.5 && p < 1;
    // the words are windows onto the sun and Earth from the start; the black closes in around them
    const dark = smooth(clamp01(off / (vh * 0.5)));
    const disp = on ? 'flex' : 'none';
    if (mask.style.display !== disp) mask.style.display = disp;
    if (on) {
      // once the push-in starts, the black melts away quickly (the broken-up letter phase stays brief)
      // the black stays until the stem fills the screen: you fly through the letter into About
      const melt = p > PH.zoom ? smooth(clamp01(((p - PH.zoom) / (1 - PH.zoom) - 0.82) / 0.18)) : 0;
      // the Earth around the words fades away quickly while the words fade in
      const fade = 1 - (1 - dark) * (1 - dark);
      mask.style.opacity = (fade * (1 - melt)).toFixed(3);
      let s = 1 + 0.05 * clamp01((p - PH.darkEnd) / (PH.zoom - PH.darkEnd)); // slow push-in while reading
      const z = smooth(clamp01((p - PH.zoom) / (1 - PH.zoom)));
      if (p > PH.zoom) s *= Math.pow(zoomMax / s, z);
      // the camera centres the stem it pushes through (a small nudge: the stem is near the middle)
      const aim = smooth(clamp01((p - PH.zoom) / ((1 - PH.zoom) * 0.45)));
      maskText.style.transform = `translate(${(-pivotShift.x * aim).toFixed(1)}px, ${(-pivotShift.y * aim).toFixed(1)}px) scale(${s.toFixed(4)})`;
    }
    // About waits hidden until the zoom opens onto it; the hero frame stops catching clicks
    if (under) {
      const vis = p >= PH.zoom ? '' : 'hidden';
      if (under.frame.style.visibility !== vis) under.frame.style.visibility = vis;
    }
    const pe = p > PH.darkEnd * 0.6 ? 'none' : '';
    if (statement.frame.style.pointerEvents !== pe) statement.frame.style.pointerEvents = pe;
  }

  // Where to land: the start of a scene that sits under the statement is the end of the zoom
  function sceneStartY(id) {
    const s = scenes.find((x) => x.id === id);
    if (!s) return null;
    if (active && statement && s === under) {
      return Math.round(statement.el.getBoundingClientRect().top + window.scrollY + statement.holdPx + 2);
    }
    return Math.round(s.el.getBoundingClientRect().top + window.scrollY);
  }

  const heldOffset = (s) => (s && s.frame
    ? Math.max(0, s.frame.getBoundingClientRect().top - s.el.getBoundingClientRect().top)
    : 0);
  // the statement's own offset and length, after the typing lead-in
  const stOff = () => Math.max(0, heldOffset(statement) - (statement.prePx || 0));
  const stHold = () => statement.holdPx - (statement.prePx || 0);
  const stProgress = () => {
    if (!statement || !statement.holdPx) return 0;
    const hold = stHold();
    if (hold <= 0) return 1;
    const off = stOff();
    // Clamp subpixel sticky rounding at high-DPI scales so p reaches 1 once the frame scrolls off.
    if (hold - off <= 2 || statement.el.getBoundingClientRect().bottom <= vh + 2) return 1;
    return Math.min(1, off / hold);
  };
  const sceneOf = (node) => scenes.find((s) => s.el.contains(node));
  const progress = (id) => {
    const s = scenes.find((x) => x.id === id);
    if (!s || !active || !s.holdPx) return null;
    return Math.min(1, heldOffset(s) / s.holdPx);
  };

  let ticking = false;
  function update() {
    ticking = false;
    if (!active) return;
    updateStatement();
    if (under && under.frame) {
      const pan = under.panPx ? Math.min(under.panPx, Math.max(0, heldOffset(under) - (under.zoomPx || 0))) : 0;
      under.pan = pan;
      const tf = pan ? `translate3d(0, ${(-pan).toFixed(1)}px, 0)` : '';
      if (under.frame.style.transform !== tf) under.frame.style.transform = tf;
    }
    held.forEach((s) => {
      if (!s.content) return;
      let o = 1;
      // phones: a frame taller than the screen just scrolls on (a fade there dims text still being read)
      const tall = s.frame.offsetHeight > vh * 1.05;
      if (s.fadeOut && s.holdPx && !tall) {
        // fade only as the frame scrolls away after its hold, so the next scene is already
        // coming in underneath (fading during the hold left a blank screen in between)
        const past = (parseFloat(s.frame.style.top) || 0) - s.frame.getBoundingClientRect().top - (s.pan || 0); // the pan is not leaving
        o = Math.min(o, 1 - smooth(clamp01(past / (vh * 0.6))));
      }
      if (s.fadeIn && !(window.innerWidth < 768)) {
        const top = s.el.getBoundingClientRect().top;
        o = Math.min(o, Math.min(1, Math.max(0, (vh - top) / (vh * 0.7))));
      }
      const v = o > 0.995 ? '' : o.toFixed(3);
      if (s.content.style.opacity !== v) s.content.style.opacity = v;
    });
  }
  const requestUpdate = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  if (active) {
    root.classList.add('film-on');
    layout();
    // Phones resize the viewport as the URL bar moves: only re-measure when the width changes
    window.addEventListener('resize', () => {
      if (window.innerWidth === lastW && Math.abs(window.innerHeight - vh) < 160) return;
      lastW = window.innerWidth;
      vh = window.innerHeight;
      layout();
      requestUpdate();
    });
    if ('ResizeObserver' in window) {
      let pending = 0;
      const ro = new ResizeObserver(() => { cancelAnimationFrame(pending); pending = requestAnimationFrame(() => { layout(); requestUpdate(); }); });
      held.forEach((s) => ro.observe(s.content || s.frame));
    }
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  if (active && document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureMask(); requestUpdate(); });
  update();

  // Menu links into the scene under the statement land after the zoom (smooth scroll plays it)
  if (active && under && under.content && under.content.id) {
    document.querySelectorAll(`a[href="#${under.content.id}"]`).forEach((a) => {
      a.addEventListener('click', (e) => {
        const y = sceneStartY(under.id);
        if (y == null) return;
        e.preventDefault();
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });
  }

  window.FilmScenes = {
    active,
    progress,
    // progress of the scene under the statement counted from the end of the zoom (0–1); it starts a
    // little early (lead, a fraction of the zoom) so it begins as the last words leave the frame
    afterZoom: (lead = 0.15) => {
      if (!active || !under || !under.holdPx) return null;
      const start = (under.zoomPx || 0) * (1 - lead);
      return clamp01((heldOffset(under) - start) / Math.max(1, under.holdPx - start));
    },
    sceneStartY,
    // statement phases for the hero script: offset (px held), rise (0–1), zoom start/progress
    statementPhase: () => {
      if (!active || !statement || !statement.holdPx) return null;
      const off = stOff();
      const p = stProgress();
      return { off, vh, p, frame: smooth(clamp01(off / (vh * 0.5))), textTop: textBox.top, textBottom: textBox.bottom, zoomAt: PH.zoom, zoom: clamp01((p - PH.zoom) / (1 - PH.zoom)) };
    },
    // y where the statement can be read (for the hero's scroll cue)
    statementReadY: () => (active && statement
      ? Math.round(statement.el.getBoundingClientRect().top + window.scrollY + (statement.prePx || 0) + stHold() * (PH.darkEnd + PH.zoom) / 2)
      : null),
    heldOffset: (node) => heldOffset(sceneOf(node)),
    holdLength: (node) => { const s = sceneOf(node); return s && active ? s.holdPx : 0; },
  };
})();
